package handlers

import (
	"fmt"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"
	"time"

	"portal-su-doan/backend/internal/config"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type UploadHandler struct {
	Cfg *config.Config
}

func NewUploadHandler(cfg *config.Config) *UploadHandler {
	return &UploadHandler{Cfg: cfg}
}

var allowedExtensions = map[string]bool{
	".jpg":  true,
	".jpeg": true,
	".png":  true,
	".webp": true,
	".gif":  true,
	".svg":  true,
	".mp4":  true,
	".webm": true,
	".mov":  true,
	".mp3":  true,
	".pdf":  true,
}

// Upload saves uploaded media to disk under:
//   ./uploads/<category>/YYYY/MM/<uuid>.<ext>
// Allowed categories: articles, banners, portraits, logos, history, media, avatars, general.
func (h *UploadHandler) Upload(c *gin.Context) {
	category := strings.ToLower(strings.TrimSpace(c.DefaultQuery("category", c.PostForm("category"))))
	if category == "" {
		category = "general"
	}
	if !config.AllowedUploadCategories[category] {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Loại thư mục lưu ảnh không hợp lệ",
		})
		return
	}

	fileHeader, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng chọn tệp để tải lên (field: file)"})
		return
	}

	maxBytes := h.Cfg.MaxUploadMB * 1024 * 1024
	if fileHeader.Size > maxBytes {
		c.JSON(http.StatusRequestEntityTooLarge, gin.H{
			"error": fmt.Sprintf("Kích thước tệp vượt quá giới hạn %dMB", h.Cfg.MaxUploadMB),
		})
		return
	}

	ext := strings.ToLower(filepath.Ext(fileHeader.Filename))
	if !allowedExtensions[ext] {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Định dạng tệp không được hỗ trợ (chấp nhận jpg, png, webp, gif, svg, mp4, mp3, pdf)",
		})
		return
	}

	now := time.Now()
	year := now.Format("2006")
	month := now.Format("01")
	filename := uuid.New().String() + ext

	targetDir := filepath.Join(h.Cfg.UploadDir, category, year, month)
	if err := os.MkdirAll(targetDir, 0o755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo thư mục lưu tệp trên ổ đĩa"})
		return
	}

	fullPath := filepath.Join(targetDir, filename)
	if err := c.SaveUploadedFile(fileHeader, fullPath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu tệp lên ổ đĩa"})
		return
	}

	servedURL := "/" + path.Join("uploads", category, year, month, filename)
	c.JSON(http.StatusCreated, gin.H{
		"url":      servedURL,
		"category": category,
		"filename": filename,
		"size":     fileHeader.Size,
	})
}
