package handlers

import (
	"net/http"
	"strings"

	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// RecordAudit writes an immutable audit entry for CMS/auth actions.
func RecordAudit(db *gorm.DB, c *gin.Context, actor *models.User, action, resource, resourceID, detail string) {
	if db == nil {
		return
	}
	if actor == nil && c != nil {
		actor = middleware.CurrentUser(c)
	}
	entry := models.AuditLog{
		Action:     action,
		Resource:   resource,
		ResourceID: resourceID,
		Detail:     detail,
	}
	if c != nil {
		entry.IPAddress = c.ClientIP()
	}
	if actor != nil {
		entry.UserID = actor.ID
		entry.Username = actor.Username
		entry.UserName = strings.TrimSpace(strings.TrimSpace(actor.Rank) + " " + strings.TrimSpace(actor.FullName))
		entry.UserRole = string(actor.Role)
	}
	_ = db.Create(&entry).Error
}

type AuditHandler struct {
	DB *gorm.DB
}

func NewAuditHandler(db *gorm.DB) *AuditHandler {
	return &AuditHandler{DB: db}
}

func (h *AuditHandler) List(c *gin.Context) {
	page, pageSize := parsePagination(c)
	action := strings.TrimSpace(c.Query("action"))
	resource := strings.TrimSpace(c.Query("resource"))
	q := strings.TrimSpace(c.Query("q"))

	query := h.DB.Model(&models.AuditLog{})
	if action != "" && action != "all" {
		query = query.Where("action = ?", action)
	}
	if resource != "" && resource != "all" {
		query = query.Where("resource = ?", resource)
	}
	if q != "" {
		like := "%" + q + "%"
		query = query.Where("username ILIKE ? OR user_name ILIKE ? OR detail ILIKE ?", like, like, like)
	}

	var total int64
	query.Count(&total)

	var items []models.AuditLog
	query.Order("created_at DESC, id DESC").
		Offset((page - 1) * pageSize).
		Limit(pageSize).
		Find(&items)

	c.JSON(http.StatusOK, gin.H{
		"items":     items,
		"total":     total,
		"page":      page,
		"page_size": pageSize,
	})
}
