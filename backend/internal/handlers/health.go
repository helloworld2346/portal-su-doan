package handlers

import (
	"net/http"
	"time"

	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type HealthHandler struct {
	DB *gorm.DB
}

func NewHealthHandler(db *gorm.DB) *HealthHandler {
	return &HealthHandler{DB: db}
}

// Health returns server status, PostgreSQL connectivity, and seeded table counts.
func (h *HealthHandler) Health(c *gin.Context) {
	sqlDB, err := h.DB.DB()
	if err != nil || sqlDB.Ping() != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"status": "degraded",
			"db":     "disconnected",
			"time":   time.Now().Format(time.RFC3339),
		})
		return
	}

	var userCount, menuCount, catCount, articleCount, mediaCount, linkCount, historyCount, statCount int64
	h.DB.Model(&models.User{}).Count(&userCount)
	h.DB.Model(&models.MenuItem{}).Count(&menuCount)
	h.DB.Model(&models.Category{}).Count(&catCount)
	h.DB.Model(&models.Article{}).Count(&articleCount)
	h.DB.Model(&models.MediaItem{}).Count(&mediaCount)
	h.DB.Model(&models.InternalLink{}).Count(&linkCount)
	h.DB.Model(&models.UnitHistory{}).Count(&historyCount)
	h.DB.Model(&models.VisitorStat{}).Count(&statCount)

	c.JSON(http.StatusOK, gin.H{
		"status":  "ok",
		"service": "portal-su-doan-backend",
		"db":      "connected",
		"time":    time.Now().Format(time.RFC3339),
		"counts": gin.H{
			"users":          userCount,
			"menus":          menuCount,
			"categories":     catCount,
			"articles":       articleCount,
			"media_items":    mediaCount,
			"internal_links": linkCount,
			"unit_histories": historyCount,
			"visitor_stats":  statCount,
		},
	})
}
