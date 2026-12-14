package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/datatypes"
	"gorm.io/gorm"
)

type CmsResourceHandler struct {
	DB *gorm.DB
}

func NewCmsResourceHandler(db *gorm.DB) *CmsResourceHandler {
	return &CmsResourceHandler{DB: db}
}

// --- MEDIA ITEMS (Admin + Editor) ---

func (h *CmsResourceHandler) ListMedia(c *gin.Context) {
	var items []models.MediaItem
	h.DB.Order("sort_order ASC, id DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *CmsResourceHandler) CreateMedia(c *gin.Context) {
	var item models.MediaItem
	if err := c.ShouldBindJSON(&item); err != nil || strings.TrimSpace(item.Title) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tiêu đề đa phương tiện không được để trống"})
		return
	}
	item.ID = 0
	if item.MediaType == "" {
		item.MediaType = "video"
	}
	if err := h.DB.Create(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo mục đa phương tiện"})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *CmsResourceHandler) UpdateMedia(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}
	var existing models.MediaItem
	if err := h.DB.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy mục đa phương tiện"})
		return
	}
	var payload models.MediaItem
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}
	existing.Title = strings.TrimSpace(payload.Title)
	existing.MediaType = payload.MediaType
	existing.ThumbnailURL = payload.ThumbnailURL
	existing.MediaURL = payload.MediaURL
	existing.Description = payload.Description
	existing.Duration = payload.Duration
	existing.SortOrder = payload.SortOrder
	existing.IsActive = payload.IsActive
	h.DB.Save(&existing)
	c.JSON(http.StatusOK, existing)
}

func (h *CmsResourceHandler) DeleteMedia(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}
	h.DB.Delete(&models.MediaItem{}, id)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// --- MENUS 2-LEVEL (Admin only) ---

func (h *CmsResourceHandler) ListMenus(c *gin.Context) {
	var flat []models.MenuItem
	h.DB.Order("sort_order ASC, id ASC").Find(&flat)
	c.JSON(http.StatusOK, buildMenuTree(flat))
}

func (h *CmsResourceHandler) CreateMenu(c *gin.Context) {
	var item models.MenuItem
	if err := c.ShouldBindJSON(&item); err != nil || strings.TrimSpace(item.Title) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên menu không được để trống"})
		return
	}
	item.ID = 0
	if err := h.DB.Create(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo menu"})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *CmsResourceHandler) UpdateMenu(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID menu không hợp lệ"})
		return
	}
	var existing models.MenuItem
	if err := h.DB.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy menu"})
		return
	}
	var payload models.MenuItem
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}
	if strings.TrimSpace(payload.Title) != "" {
		existing.Title = strings.TrimSpace(payload.Title)
	}
	if strings.TrimSpace(payload.URL) != "" {
		existing.URL = strings.TrimSpace(payload.URL)
	}
	if payload.TargetType != "" {
		existing.TargetType = payload.TargetType
	}
	existing.TargetSlug = payload.TargetSlug
	existing.SortOrder = payload.SortOrder
	existing.IsActive = payload.IsActive
	h.DB.Save(&existing)
	c.JSON(http.StatusOK, existing)
}

func (h *CmsResourceHandler) DeleteMenu(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID menu không hợp lệ"})
		return
	}
	h.DB.Where("parent_id = ?", id).Delete(&models.MenuItem{})
	h.DB.Delete(&models.MenuItem{}, id)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// --- INTERNAL LINKS (Admin only) ---

func (h *CmsResourceHandler) ListLinks(c *gin.Context) {
	var links []models.InternalLink
	h.DB.Order("sort_order ASC, id ASC").Find(&links)
	c.JSON(http.StatusOK, links)
}

func (h *CmsResourceHandler) CreateLink(c *gin.Context) {
	var item models.InternalLink
	if err := c.ShouldBindJSON(&item); err != nil || strings.TrimSpace(item.Title) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên trang liên kết không được để trống"})
		return
	}
	item.ID = 0
	if err := h.DB.Create(&item).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo trang liên kết"})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *CmsResourceHandler) UpdateLink(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}
	var existing models.InternalLink
	if err := h.DB.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy trang liên kết"})
		return
	}
	var payload models.InternalLink
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}
	existing.Title = strings.TrimSpace(payload.Title)
	existing.URL = strings.TrimSpace(payload.URL)
	existing.IPAddress = strings.TrimSpace(payload.IPAddress)
	existing.UnitGroup = strings.TrimSpace(payload.UnitGroup)
	existing.SortOrder = payload.SortOrder
	existing.IsActive = payload.IsActive
	h.DB.Save(&existing)
	c.JSON(http.StatusOK, existing)
}

func (h *CmsResourceHandler) DeleteLink(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}
	h.DB.Delete(&models.InternalLink{}, id)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// --- CATEGORIES (Admin only) ---

func (h *CmsResourceHandler) ListCategories(c *gin.Context) {
	var cats []models.Category
	h.DB.Order("sort_order ASC, id ASC").Find(&cats)
	c.JSON(http.StatusOK, cats)
}

func (h *CmsResourceHandler) CreateCategory(c *gin.Context) {
	var item models.Category
	if err := c.ShouldBindJSON(&item); err != nil || strings.TrimSpace(item.Name) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên chuyên mục không được để trống"})
		return
	}
	item.ID = 0
	if item.HomeLayout != "featured_split" {
		item.HomeLayout = "column"
	}
	if err := h.DB.Create(&item).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Slug chuyên mục đã tồn tại hoặc dữ liệu không hợp lệ"})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *CmsResourceHandler) UpdateCategory(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}
	var existing models.Category
	if err := h.DB.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy chuyên mục"})
		return
	}
	var payload models.Category
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu không hợp lệ"})
		return
	}
	existing.Name = strings.TrimSpace(payload.Name)
	existing.Slug = strings.TrimSpace(payload.Slug)
	existing.Description = strings.TrimSpace(payload.Description)
	existing.ShowOnHome = payload.ShowOnHome
	existing.SortOrder = payload.SortOrder
	if payload.HomeLayout == "featured_split" {
		existing.HomeLayout = "featured_split"
	} else if payload.HomeLayout == "column" || existing.HomeLayout == "" {
		existing.HomeLayout = "column"
	}
	h.DB.Save(&existing)
	c.JSON(http.StatusOK, existing)
}

func (h *CmsResourceHandler) DeleteCategory(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID không hợp lệ"})
		return
	}
	h.DB.Delete(&models.Category{}, id)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// --- SITE SETTINGS: Slogan, Commanders, OrgStructure, Banners, Unit Info (Admin + Editor) ---

type updateSettingsPayload struct {
	SiteTitle     *string         `json:"site_title"`
	UnitName      *string         `json:"unit_name"`
	UnitSubname   *string         `json:"unit_subname"`
	Slogan        *string         `json:"slogan"`
	Commanders    *datatypes.JSON `json:"commanders"`
	OrgStructure  *datatypes.JSON `json:"org_structure"`
	Banners       *datatypes.JSON `json:"banners"`
	FooterAddress *string         `json:"footer_address"`
	FooterPhone   *string         `json:"footer_phone"`
	FooterEditor  *string         `json:"footer_editor"`
}

func (h *CmsResourceHandler) GetSettings(c *gin.Context) {
	var setting models.SiteSetting
	if err := h.DB.First(&setting, 1).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy cấu hình hệ thống"})
		return
	}
	c.JSON(http.StatusOK, setting)
}

func (h *CmsResourceHandler) UpdateSettings(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var setting models.SiteSetting
	if err := h.DB.First(&setting, 1).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy cấu hình hệ thống"})
		return
	}

	var req updateSettingsPayload
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu cấu hình không hợp lệ"})
		return
	}

	// Both Admin and Editor can update slogan, commanders, org_structure, banners
	if req.Slogan != nil {
		setting.Slogan = strings.TrimSpace(*req.Slogan)
	}
	if req.Commanders != nil {
		setting.Commanders = *req.Commanders
	}
	if req.OrgStructure != nil {
		setting.OrgStructure = *req.OrgStructure
	}
	if req.Banners != nil {
		setting.Banners = *req.Banners
	}

	// Only Admin can modify core unit identity & footer fields
	if user.Role == models.RoleAdmin {
		if req.SiteTitle != nil {
			setting.SiteTitle = strings.TrimSpace(*req.SiteTitle)
		}
		if req.UnitName != nil {
			setting.UnitName = strings.TrimSpace(*req.UnitName)
		}
		if req.UnitSubname != nil {
			setting.UnitSubname = strings.TrimSpace(*req.UnitSubname)
		}
		if req.FooterAddress != nil {
			setting.FooterAddress = strings.TrimSpace(*req.FooterAddress)
		}
		if req.FooterPhone != nil {
			setting.FooterPhone = strings.TrimSpace(*req.FooterPhone)
		}
		if req.FooterEditor != nil {
			setting.FooterEditor = strings.TrimSpace(*req.FooterEditor)
		}
	}

	if err := h.DB.Save(&setting).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu cấu hình hệ thống"})
		return
	}
	RecordAudit(h.DB, c, user, "update", "settings", "1", "Cập nhật cấu hình hệ thống / Banner / Thủ trưởng / Khẩu hiệu")
	c.JSON(http.StatusOK, setting)
}

// --- UNIT HISTORIES (Admin + Editor) ---

func (h *CmsResourceHandler) ListUnitHistories(c *gin.Context) {
	var histories []models.UnitHistory
	h.DB.Order("sort_order ASC, id ASC").Find(&histories)
	c.JSON(http.StatusOK, histories)
}

func (h *CmsResourceHandler) UpdateUnitHistory(c *gin.Context) {
	slug := strings.TrimSpace(c.Param("slug"))
	var existing models.UnitHistory
	if err := h.DB.Where("slug = ?", slug).First(&existing).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy hồ sơ lịch sử đơn vị"})
		return
	}

	var payload models.UnitHistory
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu lịch sử đơn vị không hợp lệ"})
		return
	}

	if strings.TrimSpace(payload.Name) != "" {
		existing.Name = strings.TrimSpace(payload.Name)
	}
	existing.FoundedDate = strings.TrimSpace(payload.FoundedDate)
	existing.HonorBadge = strings.TrimSpace(payload.HonorBadge)
	existing.Tradition = strings.TrimSpace(payload.Tradition)
	existing.Summary = strings.TrimSpace(payload.Summary)
	existing.HeroImage = strings.TrimSpace(payload.HeroImage)
	if len(payload.Stats) > 0 {
		existing.Stats = payload.Stats
	}
	if len(payload.Timeline) > 0 {
		existing.Timeline = payload.Timeline
	}
	if len(payload.Gallery) > 0 {
		existing.Gallery = payload.Gallery
	}
	if len(payload.Highlights) > 0 {
		existing.Highlights = payload.Highlights
	}

	if err := h.DB.Save(&existing).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu lịch sử đơn vị"})
		return
	}
	RecordAudit(h.DB, c, nil, "update", "history", existing.Slug, "Cập nhật lịch sử đơn vị: "+existing.ShortLabel)
	c.JSON(http.StatusOK, existing)
}
