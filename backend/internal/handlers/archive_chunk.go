package handlers

import (
	"fmt"
	"io"
	"mime"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

const (
	maxChunkedFileBytes int64 = 10 << 30 // 10 GB max per file
	maxSingleChunkBytes int64 = 64 << 20 // 64 MB max per chunk
)

type chunkUploadSession struct {
	ID             string
	ParentID       *uint
	Name           string
	FileSize       int64
	MimeType       string
	TempPath       string
	UploadedByID   uint
	UploadedByName string
	IsPrivate      bool
	OwnerID        *uint
	ApprovalStatus string
	CreatedAt      time.Time
}

var (
	chunkSessionsMu sync.RWMutex
	chunkSessions   = make(map[string]*chunkUploadSession)
)

type initChunkUploadRequest struct {
	ParentID *uint  `json:"parent_id"`
	Name     string `json:"name"`
	FileSize int64  `json:"file_size"`
	MimeType string `json:"mime_type"`
}

// InitChunkUpload creates a temp .part file for concurrent random-access chunk writes up to 10 GB.
func (h *ArchiveHandler) InitChunkUpload(c *gin.Context) {
	var req initChunkUploadRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu khởi tạo tải lên không hợp lệ"})
		return
	}

	origName := filepath.Base(strings.TrimSpace(req.Name))
	if origName == "" || origName == "." {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên tệp không hợp lệ"})
		return
	}
	if req.FileSize < 0 || req.FileSize > maxChunkedFileBytes {
		c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "Tệp vượt quá giới hạn tối đa 10 GB"})
		return
	}

	user := middleware.CurrentUser(c)
	var parentFolder *models.ArchiveItem
	if req.ParentID != nil && *req.ParentID > 0 {
		var parent models.ArchiveItem
		if err := h.DB.First(&parent, *req.ParentID).Error; err != nil || !parent.IsFolder {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Thư mục đích không tồn tại"})
			return
		}
		parentFolder = &parent
	} else {
		req.ParentID = nil
	}
	if !h.canUploadToFolder(user, parentFolder) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền tải tệp lên thư mục này"})
		return
	}

	tmpDir := filepath.Join(h.pendingArchiveDir(), ".tmp")
	if err := os.MkdirAll(tmpDir, 0o700); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo thư mục tạm trên máy chủ"})
		return
	}

	uploadID := uuid.New().String()
	tmpPath := filepath.Join(tmpDir, uploadID+".part")
	f, err := os.Create(tmpPath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo tệp tạm trên đĩa"})
		return
	}
	_ = f.Close()

	uploaderID := uint(0)
	uploaderName := "Quản trị viên"
	if user != nil {
		uploaderID = user.ID
		uploaderName = user.FullName
	}
	approvalStatus := models.ArchiveApprovalApproved
	if user.Role == models.RoleArchiveUploader {
		approvalStatus = models.ArchiveApprovalPending
	}

	isPrivate := parentFolder != nil && parentFolder.IsPrivate
	var ownerID *uint
	if isPrivate {
		ownerID = parentFolder.OwnerID
	}

	ext := strings.ToLower(filepath.Ext(origName))
	mimeType := strings.TrimSpace(req.MimeType)
	if mimeType == "" || mimeType == "application/octet-stream" {
		if detected := mime.TypeByExtension(ext); detected != "" {
			mimeType = detected
		}
	}

	sess := &chunkUploadSession{
		ID:             uploadID,
		ParentID:       req.ParentID,
		Name:           origName,
		FileSize:       req.FileSize,
		MimeType:       mimeType,
		TempPath:       tmpPath,
		UploadedByID:   uploaderID,
		UploadedByName: uploaderName,
		IsPrivate:      isPrivate,
		OwnerID:        ownerID,
		ApprovalStatus: approvalStatus,
		CreatedAt:      time.Now(),
	}

	chunkSessionsMu.Lock()
	chunkSessions[uploadID] = sess
	chunkSessionsMu.Unlock()

	c.JSON(http.StatusCreated, gin.H{"upload_id": uploadID})
}

// UploadChunk writes a raw binary chunk directly at byte offset using WriteAt (safe for parallel chunks).
func (h *ArchiveHandler) UploadChunk(c *gin.Context) {
	uploadID := strings.TrimSpace(c.Query("upload_id"))
	offsetStr := strings.TrimSpace(c.Query("offset"))

	chunkSessionsMu.RLock()
	sess, ok := chunkSessions[uploadID]
	chunkSessionsMu.RUnlock()
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"error": "Phiên tải lên không tồn tại hoặc đã bị hủy"})
		return
	}
	user := middleware.CurrentUser(c)
	if user == nil || (user.Role != models.RoleAdmin && user.ID != sess.UploadedByID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền tải lên phiên này"})
		return
	}

	offset, err := strconv.ParseInt(offsetStr, 10, 64)
	if err != nil || offset < 0 || offset > maxChunkedFileBytes {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Offset mảnh dữ liệu không hợp lệ"})
		return
	}

	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxSingleChunkBytes)
	data, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Lỗi đọc dữ liệu mảnh tải lên"})
		return
	}
	if offset > sess.FileSize || int64(len(data)) > sess.FileSize-offset {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mảnh dữ liệu nằm ngoài kích thước tệp đã khai báo"})
		return
	}

	f, err := os.OpenFile(sess.TempPath, os.O_WRONLY, 0o644)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể mở tệp tạm để ghi"})
		return
	}
	n, writeErr := f.WriteAt(data, offset)
	_ = f.Close()
	if writeErr != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Lỗi ghi dữ liệu xuống đĩa (kiểm tra dung lượng trống)"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"written": n, "offset": offset})
}

type completeChunkRequest struct {
	UploadID string `json:"upload_id"`
}

// CompleteChunkUpload instantly renames the assembled .part file into ./uploads/archive/YYYY/MM/ and saves DB metadata.
func (h *ArchiveHandler) CompleteChunkUpload(c *gin.Context) {
	var req completeChunkRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}

	chunkSessionsMu.Lock()
	sess, ok := chunkSessions[req.UploadID]
	if !ok {
		chunkSessionsMu.Unlock()
		c.JSON(http.StatusNotFound, gin.H{"error": "Phiên tải lên không tồn tại"})
		return
	}
	user := middleware.CurrentUser(c)
	if user == nil || (user.Role != models.RoleAdmin && user.ID != sess.UploadedByID) {
		chunkSessionsMu.Unlock()
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền hoàn tất phiên này"})
		return
	}
	delete(chunkSessions, req.UploadID)
	chunkSessionsMu.Unlock()

	info, err := os.Stat(sess.TempPath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không tìm thấy tệp tạm sau khi tải"})
		return
	}

	now := time.Now()
	relDir := filepath.Join("archive", now.Format("2006"), now.Format("01"))
	absDir := filepath.Join(h.Cfg.UploadDir, relDir)
	publicURL := ""
	if sess.ApprovalStatus == models.ArchiveApprovalPending {
		absDir = h.pendingArchiveDir()
	}
	dirPerm := os.FileMode(0o755)
	if sess.ApprovalStatus == models.ArchiveApprovalPending {
		dirPerm = 0o700
	}
	if err := os.MkdirAll(absDir, dirPerm); err != nil {
		_ = os.Remove(sess.TempPath)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo thư mục đích"})
		return
	}

	ext := strings.ToLower(filepath.Ext(sess.Name))
	diskName := fmt.Sprintf("%s%s", uuid.New().String(), ext)
	finalPath := filepath.Join(absDir, diskName)
	if sess.ApprovalStatus != models.ArchiveApprovalPending {
		publicURL = "/uploads/" + filepath.ToSlash(filepath.Join(relDir, diskName))
	}

	if err := os.Rename(sess.TempPath, finalPath); err != nil {
		_ = os.Remove(sess.TempPath)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể hoàn tất lưu tệp"})
		return
	}

	finalSize := info.Size()
	if sess.FileSize > 0 {
		finalSize = sess.FileSize
	}

	item := models.ArchiveItem{
		ParentID:       sess.ParentID,
		Name:           sess.Name,
		IsFolder:       false,
		FileURL:        publicURL,
		FilePath:       finalPath,
		MimeType:       sess.MimeType,
		FileSize:       finalSize,
		DownloadCount:  0,
		UploadedByID:   sess.UploadedByID,
		UploadedByName: sess.UploadedByName,
		ApprovalStatus: sess.ApprovalStatus,
		IsPrivate:      sess.IsPrivate,
		OwnerID:        sess.OwnerID,
	}
	if err := h.DB.Create(&item).Error; err != nil {
		_ = os.Remove(finalPath)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu thông tin tệp vào cơ sở dữ liệu"})
		return
	}

	RecordAudit(h.DB, c, nil, "upload", "archive", fmt.Sprint(item.ID), fmt.Sprintf("Tải tệp lớn lên kho lưu trữ (chunked): %s (%d bytes)", item.Name, item.FileSize))
	c.JSON(http.StatusCreated, item)
}

// CancelChunkUpload aborts an in-progress chunked upload and deletes its .part temp file immediately.
func (h *ArchiveHandler) CancelChunkUpload(c *gin.Context) {
	uploadID := strings.TrimSpace(c.Param("upload_id"))
	chunkSessionsMu.Lock()
	sess, ok := chunkSessions[uploadID]
	user := middleware.CurrentUser(c)
	if ok && user != nil && (user.Role == models.RoleAdmin || user.ID == sess.UploadedByID) {
		delete(chunkSessions, uploadID)
	} else if ok {
		chunkSessionsMu.Unlock()
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền hủy phiên này"})
		return
	}
	chunkSessionsMu.Unlock()

	if ok && sess.TempPath != "" {
		_ = os.Remove(sess.TempPath)
	}
	c.JSON(http.StatusOK, gin.H{"cancelled": true})
}
