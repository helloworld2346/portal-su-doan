package handlers

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type PublicHandler struct {
	DB *gorm.DB
}

func NewPublicHandler(db *gorm.DB) *PublicHandler {
	return &PublicHandler{DB: db}
}

func buildMenuTree(flat []models.MenuItem) []models.MenuItem {
	childrenMap := make(map[uint][]models.MenuItem)
	var roots []models.MenuItem

	for _, item := range flat {
		if item.ParentID == nil {
			roots = append(roots, item)
		} else {
			pid := *item.ParentID
			childrenMap[pid] = append(childrenMap[pid], item)
		}
	}

	for i := range roots {
		if kids, ok := childrenMap[roots[i].ID]; ok {
			roots[i].Children = kids
		} else {
			roots[i].Children = []models.MenuItem{}
		}
	}
	return roots
}

func parsePagination(c *gin.Context) (int, int) {
	page, err := strconv.Atoi(c.DefaultQuery("page", "1"))
	if err != nil || page < 1 {
		page = 1
	}
	pageSize, err := strconv.Atoi(c.DefaultQuery("page_size", "10"))
	if err != nil || pageSize < 1 {
		pageSize = 10
	}
	if pageSize > 50 {
		pageSize = 50
	}
	return page, pageSize
}

// GetHome returns the complete HomeData payload for the public Portal.
func (h *PublicHandler) GetHome(c *gin.Context) {
	var setting models.SiteSetting
	h.DB.First(&setting, 1)

	var flatMenus []models.MenuItem
	h.DB.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&flatMenus)
	menus := buildMenuTree(flatMenus)

	var links []models.InternalLink
	h.DB.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&links)

	var featured []models.Article
	h.DB.Where("status = ? AND is_featured = ?", models.StatusPublished, true).
		Order("featured_rank ASC, published_at DESC").
		Limit(6).
		Find(&featured)

	usedIDs := make(map[uint]bool)
	for _, a := range featured {
		if len(usedIDs) < 3 {
			usedIDs[a.ID] = true
		}
	}

	var commanderArticles []models.Article
	h.DB.Where("status = ? AND is_commander = ?", models.StatusPublished, true).
		Order("published_at DESC").
		Limit(5).
		Find(&commanderArticles)

	var latestPool []models.Article
	h.DB.Where("status = ? AND is_notice = ? AND is_commander = ?", models.StatusPublished, false, false).
		Order("published_at DESC").
		Limit(16).
		Find(&latestPool)

	latest := make([]models.Article, 0, 6)
	latestUsedFallback := make([]models.Article, 0, 6)
	for _, a := range latestPool {
		if usedIDs[a.ID] {
			latestUsedFallback = append(latestUsedFallback, a)
			continue
		}
		latest = append(latest, a)
		usedIDs[a.ID] = true
		if len(latest) >= 6 {
			break
		}
	}
	for _, a := range latestUsedFallback {
		if len(latest) >= 6 {
			break
		}
		latest = append(latest, a)
	}

	var mediaItems []models.MediaItem
	h.DB.Where("is_active = ?", true).Order("sort_order ASC, id DESC").Find(&mediaItems)

	var homeCats []models.Category
	h.DB.Where("show_on_home = ?", true).Order("sort_order ASC, id ASC").Find(&homeCats)

	type homeCategoryGroup struct {
		Category models.Category  `json:"category"`
		Articles []models.Article `json:"articles"`
	}
	categoryGroups := make([]homeCategoryGroup, 0, len(homeCats))
	for _, cat := range homeCats {
		var catPool []models.Article
		h.DB.Where("status = ? AND category_slug = ? AND is_notice = ?", models.StatusPublished, cat.Slug, false).
			Order("published_at DESC").
			Limit(15).
			Find(&catPool)

		catArticles := make([]models.Article, 0, 6)
		catUsedFallback := make([]models.Article, 0, 6)
		for _, a := range catPool {
			if usedIDs[a.ID] {
				catUsedFallback = append(catUsedFallback, a)
				continue
			}
			catArticles = append(catArticles, a)
			usedIDs[a.ID] = true
			if len(catArticles) >= 6 {
				break
			}
		}
		// Push already-shown articles to the back so every block stays full
		for _, a := range catUsedFallback {
			if len(catArticles) >= 6 {
				break
			}
			catArticles = append(catArticles, a)
		}

		categoryGroups = append(categoryGroups, homeCategoryGroup{
			Category: cat,
			Articles: catArticles,
		})
	}

	var notices []models.Article
	h.DB.Where("status = ? AND is_notice = ?", models.StatusPublished, true).
		Order("published_at DESC").
		Limit(5).
		Find(&notices)

	var mostViewed []models.Article
	h.DB.Where("status = ? AND is_notice = ?", models.StatusPublished, false).
		Order("view_count DESC, published_at DESC").
		Limit(5).
		Find(&mostViewed)

	c.JSON(http.StatusOK, gin.H{
		"settings":           setting,
		"menus":              menus,
		"internal_links":     links,
		"featured_articles":  featured,
		"commander_articles": commanderArticles,
		"latest_articles":    latest,
		"media_items":        mediaItems,
		"home_categories":    categoryGroups,
		"notices":            notices,
		"most_viewed":        mostViewed,
	})
}

func (h *PublicHandler) GetMenus(c *gin.Context) {
	var flat []models.MenuItem
	h.DB.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&flat)
	c.JSON(http.StatusOK, buildMenuTree(flat))
}

func (h *PublicHandler) GetSettings(c *gin.Context) {
	var setting models.SiteSetting
	if err := h.DB.First(&setting, 1).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Site settings not found"})
		return
	}
	c.JSON(http.StatusOK, setting)
}

func (h *PublicHandler) GetInternalLinks(c *gin.Context) {
	var links []models.InternalLink
	h.DB.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&links)
	c.JSON(http.StatusOK, links)
}

func (h *PublicHandler) GetCategories(c *gin.Context) {
	var cats []models.Category
	h.DB.Order("sort_order ASC, id ASC").Find(&cats)
	c.JSON(http.StatusOK, cats)
}

// GetArticleBySlug returns a published article and increments its view count atomically.
func (h *PublicHandler) GetArticleBySlug(c *gin.Context) {
	slug := strings.TrimSpace(c.Param("slug"))
	var article models.Article
	if err := h.DB.Where("slug = ? AND status = ?", slug, models.StatusPublished).First(&article).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	h.DB.Model(&article).UpdateColumn("view_count", gorm.Expr("view_count + 1"))
	article.ViewCount++

	c.JSON(http.StatusOK, article)
}

// GetCategoryArticles returns paginated published articles for a category slug.
func (h *PublicHandler) GetCategoryArticles(c *gin.Context) {
	slug := strings.TrimSpace(c.Param("slug"))
	page, pageSize := parsePagination(c)

	query := h.DB.Model(&models.Article{}).Where("status = ?", models.StatusPublished)

	switch slug {
	case "tin-tuc-su-kien":
		query = query.Where("category_slug IN ?", []string{
			"tin-tuc-quan-khu-su-doan",
			"tin-tuc-quan-doi",
			"tin-the-gioi",
			"tin-tuc-trong-nuoc",
		})
	case "huan-luyen-chien-dau":
		query = query.Where("category_slug IN ?", []string{
			"ke-hoach-huan-luyen",
			"chuong-trinh-huan-luyen",
			"mau-bieu-bao-cao-huan-luyen",
			"tai-lieu-huan-luyen",
		})
	case "chuyen-doi-so":
		query = query.Where("category_slug IN ?", []string{
			"chuyen-doi-so",
			"binh-dan-hoc-vu-so",
			"phat-trien-khoa-hoc-cong-nghe",
		})
	default:
		query = query.Where("category_slug = ?", slug)
	}

	var total int64
	query.Count(&total)

	var items []models.Article
	query.Order("published_at DESC").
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

// SearchArticles searches published articles by keyword, category, and date range.
func (h *PublicHandler) SearchArticles(c *gin.Context) {
	q := strings.TrimSpace(c.Query("q"))
	category := strings.TrimSpace(c.Query("category"))
	fromDate := strings.TrimSpace(c.Query("from"))
	toDate := strings.TrimSpace(c.Query("to"))
	page, pageSize := parsePagination(c)

	query := h.DB.Model(&models.Article{}).Where("status = ?", models.StatusPublished)

	if q != "" {
		like := "%" + q + "%"
		query = query.Where("(title ILIKE ? OR sapo ILIKE ? OR content ILIKE ?)", like, like, like)
	}
	if category != "" && category != "all" {
		query = query.Where("category_slug = ?", category)
	}
	if fromDate != "" {
		if t, err := time.Parse("2006-01-02", fromDate); err == nil {
			query = query.Where("published_at >= ?", t)
		}
	}
	if toDate != "" {
		if t, err := time.Parse("2006-01-02", toDate); err == nil {
			query = query.Where("published_at < ?", t.AddDate(0, 0, 1))
		}
	}

	var total int64
	query.Count(&total)

	var items []models.Article
	query.Order("published_at DESC").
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

// GetUnitHistories returns all unit history profiles ordered by sort_order.
func (h *PublicHandler) GetUnitHistories(c *gin.Context) {
	var histories []models.UnitHistory
	h.DB.Order("sort_order ASC, id ASC").Find(&histories)
	c.JSON(http.StatusOK, histories)
}

func (h *PublicHandler) GetUnitHistoryBySlug(c *gin.Context) {
	slug := strings.TrimSpace(c.Param("slug"))
	var history models.UnitHistory
	if err := h.DB.Where("slug = ?", slug).First(&history).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy trang lịch sử đơn vị"})
		return
	}
	c.JSON(http.StatusOK, history)
}

// RecordVisitHit atomically increments today's visit & page_view counter.
func (h *PublicHandler) RecordVisitHit(c *gin.Context) {
	today := time.Now().Format("2006-01-02")
	stat := models.VisitorStat{
		StatDate:  today,
		Visits:    1,
		PageViews: 1,
	}

	err := h.DB.Clauses(clause.OnConflict{
		Columns: []clause.Column{{Name: "stat_date"}},
		DoUpdates: clause.Assignments(map[string]any{
			"visits":     gorm.Expr("visitor_stats.visits + 1"),
			"page_views": gorm.Expr("visitor_stats.page_views + 1"),
			"updated_at": time.Now(),
		}),
	}).Create(&stat).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể ghi nhận lượt truy cập"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "date": today})
}

// GetStatsSummary returns aggregate visitor stats (total, 30d, 7d, today) and 14-day series.
func (h *PublicHandler) GetStatsSummary(c *gin.Context) {
	now := time.Now()
	todayStr := now.Format("2006-01-02")
	day7Str := now.AddDate(0, 0, -6).Format("2006-01-02")
	day30Str := now.AddDate(0, 0, -29).Format("2006-01-02")
	day14Str := now.AddDate(0, 0, -13).Format("2006-01-02")

	var total, last30, last7, today int64
	h.DB.Model(&models.VisitorStat{}).Select("COALESCE(SUM(visits), 0)").Scan(&total)
	h.DB.Model(&models.VisitorStat{}).Where("stat_date >= ?", day30Str).Select("COALESCE(SUM(visits), 0)").Scan(&last30)
	h.DB.Model(&models.VisitorStat{}).Where("stat_date >= ?", day7Str).Select("COALESCE(SUM(visits), 0)").Scan(&last7)
	h.DB.Model(&models.VisitorStat{}).Where("stat_date = ?", todayStr).Select("COALESCE(SUM(visits), 0)").Scan(&today)

	var daily []models.VisitorStat
	h.DB.Where("stat_date >= ?", day14Str).Order("stat_date ASC").Find(&daily)

	c.JSON(http.StatusOK, gin.H{
		"total":      total,
		"last30Days": last30,
		"last7Days":  last7,
		"today":      today,
		"daily":      daily,
	})
}
