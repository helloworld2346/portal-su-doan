package handlers

import (
	"fmt"
	"html"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"

	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type CmsArticleHandler struct {
	DB *gorm.DB
}

func NewCmsArticleHandler(db *gorm.DB) *CmsArticleHandler {
	return &CmsArticleHandler{DB: db}
}

func (h *CmsArticleHandler) List(c *gin.Context) {
	user := middleware.CurrentUser(c)
	query := h.DB.Model(&models.Article{})

	// Strict RBAC: Contributors only see their own articles
	if user.Role == models.RoleContributor {
		query = query.Where("author_id = ?", user.ID)
	}

	if status := strings.TrimSpace(c.Query("status")); status != "" && status != "all" {
		query = query.Where("status = ?", status)
	}
	if isNotice := strings.TrimSpace(c.Query("is_notice")); isNotice == "true" {
		query = query.Where("is_notice = ?", true)
	}

	var articles []models.Article
	query.Order("updated_at DESC, id DESC").Find(&articles)
	c.JSON(http.StatusOK, articles)
}

type articlePayload struct {
	Title        string               `json:"title" binding:"required"`
	Slug         string               `json:"slug"`
	Sapo         string               `json:"sapo"`
	Content      string               `json:"content"`
	ThumbnailURL string               `json:"thumbnail_url"`
	CategoryID   uint                 `json:"category_id"`
	CategoryName string               `json:"category_name"`
	CategorySlug string               `json:"category_slug"`
	Status       models.ArticleStatus `json:"status"`
	IsFeatured   bool                 `json:"is_featured"`
	FeaturedRank int                  `json:"featured_rank"`
	IsNotice     bool                 `json:"is_notice"`
	PublishedAt  string               `json:"published_at"`
}

var htmlTagRe = regexp.MustCompile(`<[^>]+>`)

func autoSapo(sapo, content string) string {
	s := strings.TrimSpace(sapo)
	if s != "" {
		return s
	}
	plain := html.UnescapeString(htmlTagRe.ReplaceAllString(content, " "))
	plain = strings.Join(strings.Fields(plain), " ")
	if plain == "" {
		return ""
	}
	runes := []rune(plain)
	const maxRunes = 180
	if len(runes) <= maxRunes {
		return plain
	}
	cut := string(runes[:maxRunes])
	if lastSpace := strings.LastIndex(cut, " "); lastSpace > 80 {
		cut = cut[:lastSpace]
	}
	return strings.TrimSpace(cut) + "..."
}

func parsePublishedAt(raw string) (time.Time, bool) {
	s := strings.TrimSpace(raw)
	if s == "" {
		return time.Time{}, false
	}
	for _, layout := range []string{time.RFC3339Nano, time.RFC3339} {
		if t, err := time.Parse(layout, s); err == nil {
			return t, true
		}
	}
	for _, layout := range []string{"2006-01-02T15:04:05", "2006-01-02T15:04", "2006-01-02"} {
		if t, err := time.ParseInLocation(layout, s, time.Local); err == nil {
			return t, true
		}
	}
	return time.Time{}, false
}

func (h *CmsArticleHandler) ensureUniqueSlug(base string, excludeID uint) string {
	slug := strings.TrimSpace(base)
	if slug == "" {
		slug = fmt.Sprintf("bai-viet-%d", time.Now().Unix())
	}
	candidate := slug
	for i := 1; i < 100; i++ {
		var count int64
		q := h.DB.Model(&models.Article{}).Where("slug = ?", candidate)
		if excludeID > 0 {
			q = q.Where("id <> ?", excludeID)
		}
		q.Count(&count)
		if count == 0 {
			return candidate
		}
		candidate = fmt.Sprintf("%s-%d", slug, i)
	}
	return fmt.Sprintf("%s-%d", slug, time.Now().Unix())
}

func (h *CmsArticleHandler) resolveCategory(slug string, id uint) (uint, string, string) {
	var cat models.Category
	if slug != "" {
		if err := h.DB.Where("slug = ?", slug).First(&cat).Error; err == nil {
			return cat.ID, cat.Name, cat.Slug
		}
	}
	if id > 0 {
		if err := h.DB.First(&cat, id).Error; err == nil {
			return cat.ID, cat.Name, cat.Slug
		}
	}
	if err := h.DB.Order("id ASC").First(&cat).Error; err == nil {
		return cat.ID, cat.Name, cat.Slug
	}
	return 1, "Tin tức Quân khu & Sư đoàn", "tin-tuc-quan-khu-su-doan"
}

func (h *CmsArticleHandler) Create(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var req articlePayload
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tiêu đề bài viết không được để trống"})
		return
	}

	canModerate := user.Role == models.RoleAdmin || user.Role == models.RoleEditor
	status := req.Status
	if status == "" {
		status = models.StatusDraft
	}
	// Contributors can NEVER directly publish or set featured/notice flags
	if !canModerate {
		if status != models.StatusDraft && status != models.StatusPending {
			status = models.StatusPending
		}
		req.IsFeatured = false
		req.IsNotice = false
	}

	catID, catName, catSlug := h.resolveCategory(req.CategorySlug, req.CategoryID)
	if req.IsNotice && catSlug != "thong-bao-noi-bo" {
		catID, catName, catSlug = h.resolveCategory("thong-bao-noi-bo", 0)
	}

	authorDisplay := strings.TrimSpace(strings.TrimSpace(user.Rank) + " " + strings.TrimSpace(user.FullName))
	publishedAt := time.Now()
	if customPublishedAt, ok := parsePublishedAt(req.PublishedAt); ok {
		publishedAt = customPublishedAt
	}
	article := models.Article{
		Title:        strings.TrimSpace(req.Title),
		Slug:         h.ensureUniqueSlug(req.Slug, 0),
		Sapo:         autoSapo(req.Sapo, req.Content),
		Content:      strings.TrimSpace(req.Content),
		ThumbnailURL: strings.TrimSpace(req.ThumbnailURL),
		CategoryID:   catID,
		CategoryName: catName,
		CategorySlug: catSlug,
		AuthorID:     user.ID,
		AuthorName:   authorDisplay,
		Status:       status,
		IsFeatured:   req.IsFeatured,
		FeaturedRank: req.FeaturedRank,
		IsNotice:     req.IsNotice,
		PublishedAt:  publishedAt,
	}

	if err := h.DB.Create(&article).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo bài viết"})
		return
	}
	RecordAudit(h.DB, c, user, "create", "article", fmt.Sprintf("%d", article.ID), fmt.Sprintf("Tạo bài viết: %s (%s)", article.Title, article.Status))
	c.JSON(http.StatusCreated, article)
}

func (h *CmsArticleHandler) Update(c *gin.Context) {
	user := middleware.CurrentUser(c)
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID bài viết không hợp lệ"})
		return
	}

	var article models.Article
	if err := h.DB.First(&article, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	canModerate := user.Role == models.RoleAdmin || user.Role == models.RoleEditor
	if !canModerate {
		if article.AuthorID != user.ID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền sửa bài viết của người khác"})
			return
		}
		if article.Status != models.StatusDraft && article.Status != models.StatusRejected {
			c.JSON(http.StatusForbidden, gin.H{"error": "Chỉ được sửa bài viết đang ở trạng thái Nháp hoặc Bị trả lại"})
			return
		}
	}

	var req articlePayload
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tiêu đề bài viết không được để trống"})
		return
	}

	catID, catName, catSlug := h.resolveCategory(req.CategorySlug, req.CategoryID)
	article.Title = strings.TrimSpace(req.Title)
	if strings.TrimSpace(req.Slug) != "" && strings.TrimSpace(req.Slug) != article.Slug {
		article.Slug = h.ensureUniqueSlug(req.Slug, article.ID)
	}
	article.Sapo = autoSapo(req.Sapo, req.Content)
	article.Content = strings.TrimSpace(req.Content)
	article.ThumbnailURL = strings.TrimSpace(req.ThumbnailURL)
	article.CategoryID = catID
	article.CategoryName = catName
	article.CategorySlug = catSlug

	if customPublishedAt, ok := parsePublishedAt(req.PublishedAt); ok {
		article.PublishedAt = customPublishedAt
	}

	if canModerate {
		article.IsFeatured = req.IsFeatured
		article.FeaturedRank = req.FeaturedRank
		article.IsNotice = req.IsNotice
		if req.Status != "" {
			article.Status = req.Status
			if req.Status == models.StatusPublished {
				article.RejectReason = ""
				if article.PublishedAt.IsZero() {
					article.PublishedAt = time.Now()
				}
			}
		}
	} else {
		if req.Status == models.StatusDraft || req.Status == models.StatusPending {
			article.Status = req.Status
			if req.Status == models.StatusPending {
				article.RejectReason = ""
			}
		}
	}

	if err := h.DB.Save(&article).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật bài viết"})
		return
	}
	RecordAudit(h.DB, c, user, "update", "article", fmt.Sprintf("%d", article.ID), fmt.Sprintf("Cập nhật bài viết: %s (%s)", article.Title, article.Status))
	c.JSON(http.StatusOK, article)
}

func (h *CmsArticleHandler) Delete(c *gin.Context) {
	user := middleware.CurrentUser(c)
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID bài viết không hợp lệ"})
		return
	}

	var article models.Article
	if err := h.DB.First(&article, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	canModerate := user.Role == models.RoleAdmin || user.Role == models.RoleEditor
	if !canModerate {
		if article.AuthorID != user.ID || (article.Status != models.StatusDraft && article.Status != models.StatusRejected) {
			c.JSON(http.StatusForbidden, gin.H{"error": "Bạn chỉ có thể xóa bài nháp hoặc bài bị trả lại của chính mình"})
			return
		}
	}

	if err := h.DB.Delete(&article).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể xóa bài viết"})
		return
	}
	RecordAudit(h.DB, c, user, "delete", "article", fmt.Sprintf("%d", article.ID), fmt.Sprintf("Xóa bài viết: %s", article.Title))
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *CmsArticleHandler) Submit(c *gin.Context) {
	user := middleware.CurrentUser(c)
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID bài viết không hợp lệ"})
		return
	}

	var article models.Article
	if err := h.DB.First(&article, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	if user.Role == models.RoleContributor && article.AuthorID != user.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Bạn không có quyền gửi duyệt bài viết này"})
		return
	}

	article.Status = models.StatusPending
	article.RejectReason = ""
	h.DB.Save(&article)
	RecordAudit(h.DB, c, user, "submit", "article", fmt.Sprintf("%d", article.ID), fmt.Sprintf("Gửi duyệt bài viết: %s", article.Title))
	c.JSON(http.StatusOK, article)
}

func (h *CmsArticleHandler) Publish(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID bài viết không hợp lệ"})
		return
	}

	var article models.Article
	if err := h.DB.First(&article, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	article.Status = models.StatusPublished
	article.RejectReason = ""
	article.PublishedAt = time.Now()
	h.DB.Save(&article)
	RecordAudit(h.DB, c, nil, "publish", "article", fmt.Sprintf("%d", article.ID), fmt.Sprintf("Xuất bản bài viết: %s", article.Title))
	c.JSON(http.StatusOK, article)
}

type rejectPayload struct {
	Reason string `json:"reject_reason" binding:"required"`
}

func (h *CmsArticleHandler) Reject(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID bài viết không hợp lệ"})
		return
	}

	var req rejectPayload
	if err := c.ShouldBindJSON(&req); err != nil || strings.TrimSpace(req.Reason) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng nhập lý do trả lại bài viết"})
		return
	}

	var article models.Article
	if err := h.DB.First(&article, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	article.Status = models.StatusRejected
	article.RejectReason = strings.TrimSpace(req.Reason)
	h.DB.Save(&article)
	RecordAudit(h.DB, c, nil, "reject", "article", fmt.Sprintf("%d", article.ID), fmt.Sprintf("Trả lại bài viết: %s", article.Title))
	c.JSON(http.StatusOK, article)
}

func (h *CmsArticleHandler) Hide(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID bài viết không hợp lệ"})
		return
	}

	var article models.Article
	if err := h.DB.First(&article, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	article.Status = models.StatusHidden
	h.DB.Save(&article)
	RecordAudit(h.DB, c, nil, "hide", "article", fmt.Sprintf("%d", article.ID), fmt.Sprintf("Ẩn bài viết khỏi Cổng thông tin: %s", article.Title))
	c.JSON(http.StatusOK, article)
}
