package handlers

import (
	"archive/zip"
	"encoding/json"
	"fmt"
	"io"
	"mime"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"portal-su-doan/backend/internal/config"
	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

const maxArchiveUploadBytes int64 = 10 << 30 // 10 GB per file

// ArchiveHandler serves the online document archive explorer (/kho-luu-tru).
type ArchiveHandler struct {
	DB  *gorm.DB
	Cfg *config.Config
}

func NewArchiveHandler(db *gorm.DB, cfg *config.Config) *ArchiveHandler {
	return &ArchiveHandler{DB: db, Cfg: cfg}
}

type archiveBreadcrumb struct {
	ID   uint   `json:"id"`
	Name string `json:"name"`
}

func (h *ArchiveHandler) canReadItem(user *models.User, item *models.ArchiveItem) bool {
	if item == nil {
		return false
	}
	if user != nil && user.Role == models.RoleAdmin {
		return true
	}
	if item.IsPrivate {
		if user == nil || user.Role == models.RoleArchiveUploader {
			return false
		}
		return item.OwnerID != nil && *item.OwnerID == user.ID
	}
	if item.ApprovalStatus == "" || item.ApprovalStatus == models.ArchiveApprovalApproved {
		return true
	}
	return user != nil &&
		user.Role == models.RoleArchiveUploader &&
		item.UploadedByID == user.ID
}

func (h *ArchiveHandler) canWriteFolder(user *models.User, folder *models.ArchiveItem) bool {
	if user == nil {
		return false
	}
	if user.Role == models.RoleAdmin {
		return true
	}
	if folder == nil || !folder.IsPrivate {
		// Public shared archive: only Admin & Editor may modify
		return user.Role == models.RoleEditor
	}
	// Private folder: only owner (or Admin above)
	return folder.OwnerID != nil && *folder.OwnerID == user.ID
}

func (h *ArchiveHandler) canUploadToFolder(user *models.User, folder *models.ArchiveItem) bool {
	if user == nil {
		return false
	}
	if user.Role == models.RoleAdmin {
		return true
	}
	if user.Role == models.RoleArchiveUploader {
		return folder == nil || !folder.IsPrivate
	}
	return user.Role == models.RoleArchive &&
		folder != nil &&
		folder.IsPrivate &&
		folder.OwnerID != nil &&
		*folder.OwnerID == user.ID
}

func (h *ArchiveHandler) scopeReadable(q *gorm.DB, user *models.User) *gorm.DB {
	if user == nil {
		return q.Where("is_private = ?", false)
	}
	if user.Role == models.RoleAdmin {
		return q
	}
	if user.Role == models.RoleArchiveUploader {
		return q.Where("is_private = ?", false)
	}
	return q.Where("is_private = ? OR owner_id = ?", false, user.ID)
}

func (h *ArchiveHandler) scopeVisibleItems(q *gorm.DB, user *models.User) *gorm.DB {
	if user != nil && user.Role == models.RoleAdmin {
		return q
	}
	if user != nil && user.Role == models.RoleArchiveUploader {
		return q.Where(
			"is_folder = ? OR approval_status = ? OR approval_status = ? OR (uploaded_by_id = ? AND approval_status IN ?)",
			true,
			models.ArchiveApprovalApproved,
			"",
			user.ID,
			[]string{models.ArchiveApprovalPending, models.ArchiveApprovalRejected},
		)
	}
	return q.Where(
		"is_folder = ? OR approval_status = ? OR approval_status = ?",
		true,
		models.ArchiveApprovalApproved,
		"",
	)
}

func (h *ArchiveHandler) pendingArchiveDir() string {
	return filepath.Clean(filepath.Join(h.Cfg.UploadDir, "..", "archive-pending"))
}

var privateRootMu sync.Mutex

func (h *ArchiveHandler) ensurePrivateRootForUser(u models.User) *models.ArchiveItem {
	var existing []models.ArchiveItem
	h.DB.Where("is_folder = ? AND is_private = ? AND parent_id IS NULL AND owner_id = ?", true, true, u.ID).
		Order("id ASC").
		Find(&existing)
	if len(existing) > 0 {
		primary := existing[0]
		// Clean up any duplicate root folders created by earlier race conditions
		for _, dup := range existing[1:] {
			h.DB.Model(&models.ArchiveItem{}).Where("parent_id = ?", dup.ID).Update("parent_id", primary.ID)
			h.DB.Delete(&models.ArchiveItem{}, dup.ID)
		}
		return &primary
	}
	label := strings.TrimSpace(u.Unit)
	if label == "" {
		label = strings.TrimSpace(u.FullName)
	}
	if label == "" {
		label = u.Username
	}
	ownerID := u.ID
	root := models.ArchiveItem{
		ParentID:       nil,
		Name:           label,
		IsFolder:       true,
		IsPrivate:      true,
		OwnerID:        &ownerID,
		UploadedByID:   u.ID,
		UploadedByName: u.FullName,
	}
	if err := h.DB.Create(&root).Error; err != nil {
		return nil
	}
	return &root
}

func (h *ArchiveHandler) ensurePrivateRoots(user *models.User) {
	if user == nil {
		return
	}
	privateRootMu.Lock()
	defer privateRootMu.Unlock()

	if user.Role == models.RoleAdmin {
		// Remove orphaned private items belonging to deleted accounts
		var orphans []models.ArchiveItem
		h.DB.Where("is_private = ? AND owner_id IS NOT NULL AND owner_id NOT IN (SELECT id FROM users)", true).
			Find(&orphans)
		for _, item := range orphans {
			if !item.IsFolder && item.FilePath != "" {
				_ = os.Remove(item.FilePath)
			}
			h.DB.Delete(&models.ArchiveItem{}, item.ID)
		}

		var archiveUsers []models.User
		h.DB.Where("role = ? AND is_active = ?", models.RoleArchive, true).Find(&archiveUsers)
		for _, u := range archiveUsers {
			h.ensurePrivateRootForUser(u)
		}
		return
	}
	if user.Role == models.RoleArchive {
		h.ensurePrivateRootForUser(*user)
	}
}

// GetTree returns all folders and aggregate storage stats for the sidebar tree.
func (h *ArchiveHandler) GetTree(c *gin.Context) {
	user := middleware.CurrentUser(c)
	h.ensurePrivateRoots(user)

	var folders []models.ArchiveItem
	h.scopeReadable(h.DB.Model(&models.ArchiveItem{}), user).
		Where("is_folder = ?", true).
		Order("is_private ASC, name ASC").
		Find(&folders)

	var totalFolders int64
	var totalFiles int64
	var totalSize int64
	var totalDownloads int64

	statsScope := func() *gorm.DB {
		if user != nil && user.Role == models.RoleArchive {
			return h.DB.Model(&models.ArchiveItem{}).Where("is_private = ? AND owner_id = ?", true, user.ID)
		}
		return h.DB.Model(&models.ArchiveItem{}).Where("is_private = ?", false)
	}

	statsScope().Where("is_folder = ?", true).Count(&totalFolders)
	statsScope().
		Where("is_folder = ?", false).
		Where("approval_status = ? OR approval_status = ?", models.ArchiveApprovalApproved, "").
		Count(&totalFiles)
	statsScope().
		Where("is_folder = ?", false).
		Where("approval_status = ? OR approval_status = ?", models.ArchiveApprovalApproved, "").
		Select("COALESCE(SUM(file_size), 0)").
		Scan(&totalSize)
	statsScope().
		Where("is_folder = ?", false).
		Where("approval_status = ? OR approval_status = ?", models.ArchiveApprovalApproved, "").
		Select("COALESCE(SUM(download_count), 0)").
		Scan(&totalDownloads)

	c.JSON(http.StatusOK, gin.H{
		"folders": folders,
		"stats": gin.H{
			"total_folders":   totalFolders,
			"total_files":     totalFiles,
			"total_size":      totalSize,
			"total_downloads": totalDownloads,
		},
	})
}

// ListItems lists folders and files inside a parent folder, or searches globally when q is non-empty.
func (h *ArchiveHandler) ListItems(c *gin.Context) {
	user := middleware.CurrentUser(c)
	h.ensurePrivateRoots(user)

	q := strings.TrimSpace(c.Query("q"))
	parentStr := strings.TrimSpace(c.Query("parent_id"))
	sortField := strings.TrimSpace(c.DefaultQuery("sort", "name"))
	orderDir := strings.ToUpper(strings.TrimSpace(c.DefaultQuery("order", "ASC")))
	if orderDir != "ASC" && orderDir != "DESC" {
		orderDir = "ASC"
	}

	sortColumn := "name"
	switch sortField {
	case "updated_at":
		sortColumn = "updated_at"
	case "file_size":
		sortColumn = "file_size"
	case "download_count":
		sortColumn = "download_count"
	default:
		sortColumn = "name"
	}

	var parentID *uint
	var currentFolder *models.ArchiveItem
	breadcrumbs := make([]archiveBreadcrumb, 0)

	if parentStr != "" && parentStr != "0" && parentStr != "root" {
		pid, err := strconv.ParseUint(parentStr, 10, 64)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "parent_id không hợp lệ"})
			return
		}
		u := uint(pid)
		parentID = &u

		var folder models.ArchiveItem
		if err := h.DB.First(&folder, u).Error; err != nil || !folder.IsFolder {
			c.JSON(http.StatusNotFound, gin.H{"error": "Thư mục không tồn tại"})
			return
		}
		if !h.canReadItem(user, &folder) {
			c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền truy cập thư mục riêng tư này"})
			return
		}
		currentFolder = &folder
		breadcrumbs = h.buildBreadcrumbs(folder.ID)
	}

	query := h.scopeVisibleItems(
		h.scopeReadable(h.DB.Model(&models.ArchiveItem{}), user),
		user,
	)
	if q != "" {
		like := "%" + q + "%"
		query = query.Where("name ILIKE ?", like)
	} else if parentID == nil {
		// Root view of "Tài liệu dùng chung" shows public root items only (private roots live in their own sidebar section)
		query = query.Where("parent_id IS NULL AND is_private = ?", false)
	} else {
		query = query.Where("parent_id = ?", *parentID)
	}

	var items []models.ArchiveItem
	query.Order("is_folder DESC").Order(fmt.Sprintf("%s %s", sortColumn, orderDir)).Find(&items)

	// Populate recursive folder sizes so every folder displays its real total size
	folderSizes := h.computeFolderSizes()
	for idx := range items {
		if items[idx].IsFolder {
			items[idx].FileSize = folderSizes[items[idx].ID]
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"items":          items,
		"current_folder": currentFolder,
		"breadcrumbs":    breadcrumbs,
	})
}

// computeFolderSizes computes recursive total byte size for every folder in a single DB query.
func (h *ArchiveHandler) computeFolderSizes() map[uint]int64 {
	type liteRow struct {
		ID       uint
		ParentID *uint
		IsFolder bool
		FileSize int64
	}
	var all []liteRow
	h.DB.Model(&models.ArchiveItem{}).
		Select("id, parent_id, is_folder, file_size").
		Where("is_folder = ? OR approval_status = ? OR approval_status = ?", true, models.ArchiveApprovalApproved, "").
		Find(&all)

	parentOf := make(map[uint]*uint, len(all))
	for _, r := range all {
		parentOf[r.ID] = r.ParentID
	}

	sizes := make(map[uint]int64)
	for _, r := range all {
		if r.IsFolder || r.FileSize <= 0 {
			continue
		}
		curr := r.ParentID
		visited := make(map[uint]bool)
		for curr != nil && !visited[*curr] {
			visited[*curr] = true
			sizes[*curr] += r.FileSize
			curr = parentOf[*curr]
		}
	}
	return sizes
}

func (h *ArchiveHandler) buildBreadcrumbs(folderID uint) []archiveBreadcrumb {
	chain := make([]archiveBreadcrumb, 0)
	visited := make(map[uint]bool)
	currID := &folderID
	for currID != nil && !visited[*currID] {
		visited[*currID] = true
		var item models.ArchiveItem
		if err := h.DB.First(&item, *currID).Error; err != nil {
			break
		}
		chain = append(chain, archiveBreadcrumb{ID: item.ID, Name: item.Name})
		currID = item.ParentID
	}
	// Reverse to root -> leaf
	for i, j := 0, len(chain)-1; i < j; i, j = i+1, j-1 {
		chain[i], chain[j] = chain[j], chain[i]
	}
	return chain
}

// DownloadItem streams the requested file as attachment and increments download_count.
func (h *ArchiveHandler) DownloadItem(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}

	var item models.ArchiveItem
	if err := h.DB.First(&item, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tệp tin"})
		return
	}
	user := middleware.CurrentUser(c)
	if !h.canReadItem(user, &item) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền tải tài liệu riêng tư này"})
		return
	}
	if item.IsFolder {
		h.streamFolderZip(c, item, user)
		return
	}
	if item.FilePath == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mục này không phải tệp tin có thể tải xuống"})
		return
	}

	if _, err := os.Stat(item.FilePath); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Tệp tin không tồn tại trên máy chủ"})
		return
	}

	h.DB.Model(&models.ArchiveItem{}).
		Where("id = ?", item.ID).
		UpdateColumn("download_count", gorm.Expr("download_count + 1"))

	encodedName := url.PathEscape(item.Name)
	c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"; filename*=UTF-8''%s`, item.Name, encodedName))
	if item.MimeType != "" {
		c.Header("Content-Type", item.MimeType)
	}
	c.File(item.FilePath)
}

// streamFolderZip streams a folder and all its descendants as an uncompressed .zip archive for maximum LAN speed.
func (h *ArchiveHandler) streamFolderZip(c *gin.Context, folder models.ArchiveItem, user *models.User) {
	zipName := folder.Name + ".zip"
	encodedName := url.PathEscape(zipName)
	c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"; filename*=UTF-8''%s`, zipName, encodedName))
	c.Header("Content-Type", "application/zip")

	zw := zip.NewWriter(c.Writer)
	defer zw.Close()

	buf := make([]byte, 4<<20)
	var addFolderToZip func(parentID uint, relPrefix string)
	addFolderToZip = func(parentID uint, relPrefix string) {
		var children []models.ArchiveItem
		h.scopeVisibleItems(
			h.scopeReadable(h.DB.Model(&models.ArchiveItem{}), user),
			user,
		).Where("parent_id = ?", parentID).Order("is_folder DESC, name ASC").Find(&children)
		for _, child := range children {
			entryPath := filepath.ToSlash(filepath.Join(relPrefix, child.Name))
			if child.IsFolder {
				_, _ = zw.Create(entryPath + "/")
				addFolderToZip(child.ID, entryPath)
			} else if child.FilePath != "" {
				f, err := os.Open(child.FilePath)
				if err != nil {
					continue
				}
				hdr := &zip.FileHeader{
					Name:   entryPath,
					Method: zip.Store, // No CPU compression overhead -> full LAN/disk speed
				}
				hdr.Modified = child.UpdatedAt
				w, err := zw.CreateHeader(hdr)
				if err == nil {
					_, _ = io.CopyBuffer(w, f, buf)
				}
				_ = f.Close()
			}
		}
	}

	addFolderToZip(folder.ID, folder.Name)
}

// PreviewItem serves an uploaded file inline for PDF/image quick preview.
func (h *ArchiveHandler) PreviewItem(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}

	var item models.ArchiveItem
	if err := h.DB.First(&item, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tệp tin"})
		return
	}
	if !h.canReadItem(middleware.CurrentUser(c), &item) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền xem tài liệu riêng tư này"})
		return
	}
	if item.IsFolder || item.FilePath == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mục này không hỗ trợ xem trước"})
		return
	}

	if _, err := os.Stat(item.FilePath); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Tệp tin không tồn tại trên máy chủ"})
		return
	}

	encodedName := url.PathEscape(item.Name)
	c.Header("Content-Disposition", fmt.Sprintf(`inline; filename="%s"; filename*=UTF-8''%s`, item.Name, encodedName))
	if item.MimeType != "" {
		c.Header("Content-Type", item.MimeType)
	}
	c.File(item.FilePath)
}

type createFolderRequest struct {
	ParentID *uint  `json:"parent_id"`
	Name     string `json:"name"`
}

// CreateFolder creates a new folder inside parent_id (Admin/Editor).
func (h *ArchiveHandler) CreateFolder(c *gin.Context) {
	var req createFolderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}
	name := strings.TrimSpace(req.Name)
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên thư mục không được để trống"})
		return
	}
	if strings.ContainsAny(name, `/\`) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên thư mục không được chứa ký tự / hoặc \\"})
		return
	}

	user := middleware.CurrentUser(c)
	var parentFolder *models.ArchiveItem
	if req.ParentID != nil && *req.ParentID > 0 {
		var parent models.ArchiveItem
		if err := h.DB.First(&parent, *req.ParentID).Error; err != nil || !parent.IsFolder {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Thư mục cha không tồn tại"})
			return
		}
		parentFolder = &parent
	} else {
		req.ParentID = nil
	}

	if !h.canWriteFolder(user, parentFolder) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền tạo thư mục tại vị trí này"})
		return
	}

	uploaderID := uint(0)
	uploaderName := "Quản trị viên"
	if user != nil {
		uploaderID = user.ID
		uploaderName = user.FullName
	}

	isPrivate := false
	var ownerID *uint
	if parentFolder != nil && parentFolder.IsPrivate {
		isPrivate = true
		ownerID = parentFolder.OwnerID
	}

	folder := models.ArchiveItem{
		ParentID:       req.ParentID,
		Name:           name,
		IsFolder:       true,
		IsPrivate:      isPrivate,
		OwnerID:        ownerID,
		UploadedByID:   uploaderID,
		UploadedByName: uploaderName,
	}
	if err := h.DB.Create(&folder).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo thư mục"})
		return
	}

	RecordAudit(h.DB, c, nil, "create", "archive", fmt.Sprint(folder.ID), fmt.Sprintf("Tạo thư mục lưu trữ: %s", folder.Name))
	c.JSON(http.StatusCreated, folder)
}

// ListPendingUploads returns archive submissions that still need an admin decision.
func (h *ArchiveHandler) ListPendingUploads(c *gin.Context) {
	var items []models.ArchiveItem
	if err := h.DB.
		Where("is_folder = ? AND approval_status IN ?", false, []string{
			models.ArchiveApprovalPending,
			models.ArchiveApprovalRejected,
		}).
		Order("created_at ASC").
		Find(&items).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tải danh sách tài liệu chờ duyệt"})
		return
	}
	c.JSON(http.StatusOK, items)
}

type reviewArchiveUploadRequest struct {
	Approved *bool `json:"approved"`
}

// ReviewUpload approves a staged upload or keeps it hidden as rejected.
func (h *ArchiveHandler) ReviewUpload(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}
	var req reviewArchiveUploadRequest
	if err := c.ShouldBindJSON(&req); err != nil || req.Approved == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Lựa chọn duyệt tài liệu không hợp lệ"})
		return
	}

	var item models.ArchiveItem
	if err := h.DB.First(&item, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tài liệu"})
		return
	}
	if item.IsFolder ||
		(item.ApprovalStatus != models.ArchiveApprovalPending &&
			item.ApprovalStatus != models.ArchiveApprovalRejected) {
		c.JSON(http.StatusConflict, gin.H{"error": "Tài liệu không còn ở trạng thái chờ duyệt"})
		return
	}

	action := "reject"
	if *req.Approved {
		previousStatus := item.ApprovalStatus
		if _, err := os.Stat(item.FilePath); err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tệp chờ duyệt trên máy chủ"})
			return
		}
		now := time.Now()
		relDir := filepath.Join("archive", now.Format("2006"), now.Format("01"))
		publicDir := filepath.Join(h.Cfg.UploadDir, relDir)
		if err := os.MkdirAll(publicDir, 0o755); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo thư mục lưu trữ công khai"})
			return
		}
		publishedPath := filepath.Join(
			publicDir,
			fmt.Sprintf("%s%s", uuid.New().String(), strings.ToLower(filepath.Ext(item.Name))),
		)
		stagedPath := item.FilePath
		if err := os.Rename(stagedPath, publishedPath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể công bố tệp đã duyệt"})
			return
		}
		item.FilePath = publishedPath
		item.FileURL = "/uploads/" + filepath.ToSlash(filepath.Join(relDir, filepath.Base(publishedPath)))
		item.ApprovalStatus = models.ArchiveApprovalApproved
		if err := h.DB.Save(&item).Error; err != nil {
			item.FilePath = stagedPath
			item.FileURL = ""
			item.ApprovalStatus = previousStatus
			_ = os.Rename(publishedPath, stagedPath)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật trạng thái tài liệu đã duyệt"})
			return
		}
		action = "approve"
	} else {
		item.ApprovalStatus = models.ArchiveApprovalRejected
		item.FileURL = ""
		if err := h.DB.Save(&item).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật trạng thái từ chối"})
			return
		}
	}

	RecordAudit(
		h.DB,
		c,
		nil,
		action,
		"archive",
		fmt.Sprint(item.ID),
		fmt.Sprintf("%s tài liệu lưu trữ: %s", action, item.Name),
	)
	c.JSON(http.StatusOK, item)
}

// UploadFiles streams one or more files (up to 2 GB each) directly to ./uploads/archive/YYYY/MM/.
func (h *ArchiveHandler) UploadFiles(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxArchiveUploadBytes+10<<20)

	reader, err := c.Request.MultipartReader()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Yêu cầu multipart/form-data không hợp lệ"})
		return
	}

	var parentID *uint
	var parentFolder *models.ArchiveItem
	if pidStr := strings.TrimSpace(c.Query("parent_id")); pidStr != "" && pidStr != "0" && pidStr != "root" {
		pid, err := strconv.ParseUint(pidStr, 10, 64)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "parent_id không hợp lệ"})
			return
		}
		u := uint(pid)
		var parent models.ArchiveItem
		if err := h.DB.First(&parent, u).Error; err != nil || !parent.IsFolder {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Thư mục đích không tồn tại"})
			return
		}
		parentID = &u
		parentFolder = &parent
	}

	user := middleware.CurrentUser(c)
	if !h.canUploadToFolder(user, parentFolder) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền tải tệp lên thư mục này"})
		return
	}

	isPrivate := false
	var ownerID *uint
	if parentFolder != nil && parentFolder.IsPrivate {
		isPrivate = true
		ownerID = parentFolder.OwnerID
	}

	uploaderID := uint(0)
	uploaderName := "Quản trị viên"
	if user != nil {
		uploaderID = user.ID
		uploaderName = user.FullName
	}

	isPending := user.Role == models.RoleArchiveUploader
	now := time.Now()
	relDir := filepath.Join("archive", now.Format("2006"), now.Format("01"))
	absDir := filepath.Join(h.Cfg.UploadDir, relDir)
	if isPending {
		absDir = h.pendingArchiveDir()
	}
	dirPerm := os.FileMode(0o755)
	if isPending {
		dirPerm = 0o700
	}
	if err := os.MkdirAll(absDir, dirPerm); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo thư mục lưu trữ trên máy chủ"})
		return
	}

	createdItems := make([]models.ArchiveItem, 0)
	var clientFileNames []string
	fileIndex := 0

	for {
		part, err := reader.NextPart()
		if err == io.EOF {
			break
		}
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Lỗi khi đọc dữ liệu tải lên: " + err.Error()})
			return
		}

		if part.FormName() == "parent_id" && part.FileName() == "" {
			b, _ := io.ReadAll(io.LimitReader(part, 64))
			_ = part.Close()
			pidStr := strings.TrimSpace(string(b))
			if pidStr != "" && pidStr != "0" && pidStr != "root" {
				pid, err := strconv.ParseUint(pidStr, 10, 64)
				if err != nil || parentID == nil || uint(pid) != *parentID {
					c.JSON(http.StatusBadRequest, gin.H{"error": "Thư mục đích trong dữ liệu tải lên không khớp"})
					return
				}
			} else if parentID != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Thư mục đích trong dữ liệu tải lên không khớp"})
				return
			}
			continue
		}

		if part.FormName() == "file_names" && part.FileName() == "" {
			b, _ := io.ReadAll(io.LimitReader(part, 1<<20))
			_ = part.Close()
			_ = json.Unmarshal(b, &clientFileNames)
			continue
		}

		origName := filepath.Base(strings.TrimSpace(part.FileName()))
		if fileIndex < len(clientFileNames) && strings.TrimSpace(clientFileNames[fileIndex]) != "" {
			origName = filepath.Base(strings.TrimSpace(clientFileNames[fileIndex]))
		}
		fileIndex++
		if origName == "" || origName == "." {
			_ = part.Close()
			continue
		}

		ext := strings.ToLower(filepath.Ext(origName))
		diskName := fmt.Sprintf("%s%s", uuid.New().String(), ext)
		diskPath := filepath.Join(absDir, diskName)
		publicURL := ""
		if !isPending {
			publicURL = "/uploads/" + filepath.ToSlash(filepath.Join(relDir, diskName))
		}

		dst, err := os.Create(diskPath)
		if err != nil {
			_ = part.Close()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo tệp trên đĩa"})
			return
		}

		// Use 4 MB buffer for high-speed LAN streaming (128x fewer syscalls than default 32 KB)
		buf := make([]byte, 4<<20)
		written, copyErr := io.CopyBuffer(dst, io.LimitReader(part, maxArchiveUploadBytes+1), buf)
		_ = dst.Close()
		_ = part.Close()

		if copyErr != nil || written > maxArchiveUploadBytes {
			_ = os.Remove(diskPath)
			c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": fmt.Sprintf("Tệp %s vượt quá giới hạn 2 GB hoặc bị gián đoạn", origName)})
			return
		}

		mimeType := part.Header.Get("Content-Type")
		if mimeType == "" || mimeType == "application/octet-stream" {
			if detected := mime.TypeByExtension(ext); detected != "" {
				mimeType = detected
			}
		}

		item := models.ArchiveItem{
			ParentID:       parentID,
			Name:           origName,
			IsFolder:       false,
			FileURL:        publicURL,
			FilePath:       diskPath,
			MimeType:       mimeType,
			FileSize:       written,
			DownloadCount:  0,
			UploadedByID:   uploaderID,
			UploadedByName: uploaderName,
			ApprovalStatus: models.ArchiveApprovalApproved,
			IsPrivate:      isPrivate,
			OwnerID:        ownerID,
		}
		if isPending {
			item.ApprovalStatus = models.ArchiveApprovalPending
		}
		if err := h.DB.Create(&item).Error; err != nil {
			_ = os.Remove(diskPath)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu thông tin tệp vào cơ sở dữ liệu"})
			return
		}

		RecordAudit(h.DB, c, nil, "upload", "archive", fmt.Sprint(item.ID), fmt.Sprintf("Tải tệp lên kho lưu trữ: %s (%d bytes)", item.Name, item.FileSize))
		createdItems = append(createdItems, item)
	}

	if len(createdItems) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Không có tệp hợp lệ nào được tải lên"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"items": createdItems})
}

type renameArchiveRequest struct {
	Name     string `json:"name"`
	ParentID *uint  `json:"parent_id"`
}

// RenameItem renames a folder or file (Admin/Editor).
func (h *ArchiveHandler) RenameItem(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}

	var item models.ArchiveItem
	if err := h.DB.First(&item, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy mục cần đổi tên"})
		return
	}
	user := middleware.CurrentUser(c)
	if !h.canWriteFolder(user, &item) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền đổi tên mục này"})
		return
	}
	if item.IsPrivate && item.ParentID == nil && user.Role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Không thể đổi tên thư mục gốc riêng tư của đơn vị"})
		return
	}

	var req renameArchiveRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}
	newName := strings.TrimSpace(req.Name)
	if newName == "" || strings.ContainsAny(newName, `/\`) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên mới không hợp lệ"})
		return
	}

	oldName := item.Name
	item.Name = newName
	if err := h.DB.Save(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật tên"})
		return
	}

	RecordAudit(h.DB, c, nil, "update", "archive", fmt.Sprint(item.ID), fmt.Sprintf("Đổi tên mục lưu trữ: %s → %s", oldName, newName))
	c.JSON(http.StatusOK, item)
}

// DeleteItem recursively deletes a folder (and all descendants + files on disk) or a single file.
func (h *ArchiveHandler) DeleteItem(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}

	var item models.ArchiveItem
	if err := h.DB.First(&item, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy mục cần xóa"})
		return
	}
	user := middleware.CurrentUser(c)
	if !h.canWriteFolder(user, &item) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền xóa mục này"})
		return
	}
	if item.IsPrivate && item.ParentID == nil && user.Role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Không thể xóa thư mục gốc riêng tư của đơn vị"})
		return
	}

	h.deleteRecursive(item)
	RecordAudit(h.DB, c, nil, "delete", "archive", fmt.Sprint(item.ID), fmt.Sprintf("Xóa mục lưu trữ: %s", item.Name))
	c.JSON(http.StatusOK, gin.H{"deleted": true, "id": item.ID})
}

func (h *ArchiveHandler) deleteRecursive(item models.ArchiveItem) {
	if item.IsFolder {
		var children []models.ArchiveItem
		h.DB.Where("parent_id = ?", item.ID).Find(&children)
		for _, child := range children {
			h.deleteRecursive(child)
		}
	} else if item.FilePath != "" {
		_ = os.Remove(item.FilePath)
	}
	h.DB.Delete(&models.ArchiveItem{}, item.ID)
}

type targetFolderRequest struct {
	TargetParentID *uint `json:"target_parent_id"`
}

// MoveItem moves (Cut -> Paste) a file or folder into target_parent_id (Admin/Editor).
func (h *ArchiveHandler) MoveItem(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}

	var item models.ArchiveItem
	if err := h.DB.First(&item, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy mục cần di chuyển"})
		return
	}
	user := middleware.CurrentUser(c)
	if !h.canWriteFolder(user, &item) || (item.IsPrivate && item.ParentID == nil && user.Role != models.RoleAdmin) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền di chuyển mục này"})
		return
	}

	var req targetFolderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}

	var targetFolder *models.ArchiveItem
	if req.TargetParentID != nil && *req.TargetParentID > 0 {
		var target models.ArchiveItem
		if err := h.DB.First(&target, *req.TargetParentID).Error; err != nil || !target.IsFolder {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Thư mục đích không tồn tại"})
			return
		}
		targetFolder = &target
		// Prevent moving a folder into itself or one of its descendants
		if item.IsFolder {
			if target.ID == item.ID || h.isDescendant(item.ID, target.ID) {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Không thể di chuyển thư mục vào chính nó hoặc thư mục con"})
				return
			}
		}
	} else {
		req.TargetParentID = nil
	}
	if !h.canWriteFolder(user, targetFolder) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền di chuyển vào thư mục đích này"})
		return
	}

	item.ParentID = req.TargetParentID
	if err := h.DB.Save(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể di chuyển mục"})
		return
	}

	RecordAudit(h.DB, c, nil, "move", "archive", fmt.Sprint(item.ID), fmt.Sprintf("Di chuyển mục lưu trữ: %s", item.Name))
	c.JSON(http.StatusOK, item)
}

func (h *ArchiveHandler) isDescendant(ancestorID, candidateID uint) bool {
	curr := &candidateID
	visited := make(map[uint]bool)
	for curr != nil && !visited[*curr] {
		visited[*curr] = true
		var node models.ArchiveItem
		if err := h.DB.Select("id, parent_id").First(&node, *curr).Error; err != nil {
			return false
		}
		if node.ParentID != nil && *node.ParentID == ancestorID {
			return true
		}
		curr = node.ParentID
	}
	return false
}

// CopyItem copies a file or folder recursively into target_parent_id (Admin/Editor).
func (h *ArchiveHandler) CopyItem(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}

	var item models.ArchiveItem
	if err := h.DB.First(&item, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy mục cần sao chép"})
		return
	}
	user := middleware.CurrentUser(c)
	if !h.canReadItem(user, &item) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền sao chép mục này"})
		return
	}

	var req targetFolderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}

	var targetFolder *models.ArchiveItem
	if req.TargetParentID != nil && *req.TargetParentID > 0 {
		var target models.ArchiveItem
		if err := h.DB.First(&target, *req.TargetParentID).Error; err != nil || !target.IsFolder {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Thư mục đích không tồn tại"})
			return
		}
		targetFolder = &target
		if item.IsFolder && (target.ID == item.ID || h.isDescendant(item.ID, target.ID)) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Không thể sao chép thư mục vào chính nó hoặc thư mục con"})
			return
		}
	} else {
		req.TargetParentID = nil
	}
	if !h.canWriteFolder(user, targetFolder) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền dán vào thư mục đích này"})
		return
	}

	uploaderID := item.UploadedByID
	uploaderName := item.UploadedByName
	if user != nil {
		uploaderID = user.ID
		uploaderName = user.FullName
	}

	targetIsPrivate := targetFolder != nil && targetFolder.IsPrivate
	var targetOwnerID *uint
	if targetIsPrivate {
		targetOwnerID = targetFolder.OwnerID
	}

	copied, err := h.copyRecursive(item, req.TargetParentID, uploaderID, uploaderName, targetIsPrivate, targetOwnerID, true)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể sao chép mục: " + err.Error()})
		return
	}

	RecordAudit(h.DB, c, nil, "copy", "archive", fmt.Sprint(copied.ID), fmt.Sprintf("Sao chép mục lưu trữ: %s", copied.Name))
	c.JSON(http.StatusCreated, copied)
}

func (h *ArchiveHandler) copyRecursive(src models.ArchiveItem, targetParentID *uint, uploaderID uint, uploaderName string, isPrivate bool, ownerID *uint, isRoot bool) (models.ArchiveItem, error) {
	newName := src.Name
	sameParent := (src.ParentID == nil && targetParentID == nil) ||
		(src.ParentID != nil && targetParentID != nil && *src.ParentID == *targetParentID)
	if isRoot && sameParent {
		ext := filepath.Ext(src.Name)
		base := strings.TrimSuffix(src.Name, ext)
		if src.IsFolder {
			newName = src.Name + " (Bản sao)"
		} else {
			newName = base + " (Bản sao)" + ext
		}
	}

	cloned := models.ArchiveItem{
		ParentID:       targetParentID,
		Name:           newName,
		IsFolder:       src.IsFolder,
		MimeType:       src.MimeType,
		FileSize:       src.FileSize,
		DownloadCount:  0,
		UploadedByID:   uploaderID,
		UploadedByName: uploaderName,
		IsPrivate:      isPrivate,
		OwnerID:        ownerID,
	}

	if !src.IsFolder && src.FilePath != "" {
		now := time.Now()
		relDir := filepath.Join("archive", now.Format("2006"), now.Format("01"))
		absDir := filepath.Join(h.Cfg.UploadDir, relDir)
		if err := os.MkdirAll(absDir, 0o755); err != nil {
			return cloned, err
		}
		ext := strings.ToLower(filepath.Ext(src.Name))
		diskName := fmt.Sprintf("%s%s", uuid.New().String(), ext)
		dstPath := filepath.Join(absDir, diskName)

		inFile, err := os.Open(src.FilePath)
		if err != nil {
			return cloned, err
		}
		outFile, err := os.Create(dstPath)
		if err != nil {
			_ = inFile.Close()
			return cloned, err
		}
		_, copyErr := io.Copy(outFile, inFile)
		_ = inFile.Close()
		_ = outFile.Close()
		if copyErr != nil {
			_ = os.Remove(dstPath)
			return cloned, copyErr
		}
		cloned.FilePath = dstPath
		cloned.FileURL = "/uploads/" + filepath.ToSlash(filepath.Join(relDir, diskName))
	}

	if err := h.DB.Create(&cloned).Error; err != nil {
		if cloned.FilePath != "" {
			_ = os.Remove(cloned.FilePath)
		}
		return cloned, err
	}

	if src.IsFolder {
		var children []models.ArchiveItem
		h.DB.Where("parent_id = ?", src.ID).Find(&children)
		for _, child := range children {
			_, _ = h.copyRecursive(child, &cloned.ID, uploaderID, uploaderName, isPrivate, ownerID, false)
		}
	}

	return cloned, nil
}
