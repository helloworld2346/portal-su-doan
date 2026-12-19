package database

import (
	"encoding/json"
	"fmt"
	"log"

	"portal-su-doan/backend/internal/models"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/datatypes"
	"gorm.io/gorm"
)

func mustJSON(v any) datatypes.JSON {
	b, err := json.Marshal(v)
	if err != nil {
		panic(fmt.Sprintf("seed json marshal failed: %v", err))
	}
	return datatypes.JSON(b)
}

// SeedAll idempotently populates initial Portal & CMS data when tables are empty.
func SeedAll(db *gorm.DB) error {
	if err := seedUsers(db); err != nil {
		return err
	}
	if err := seedSettings(db); err != nil {
		return err
	}
	if err := seedMenus(db); err != nil {
		return err
	}
	if err := seedCategories(db); err != nil {
		return err
	}
	if err := seedInternalLinks(db); err != nil {
		return err
	}
	if err := seedUnitHistories(db); err != nil {
		return err
	}
	if err := seedArchiveItems(db); err != nil {
		return err
	}
	return nil
}

func seedUsers(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.User{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	hash, err := bcrypt.GenerateFromPassword([]byte("Admin@123"), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	users := []models.User{
		{
			Username:     "admin",
			PasswordHash: string(hash),
			FullName:     "Nguyễn Văn An",
			Rank:         "Thượng tá",
			Position:     "Trưởng ban Công nghệ thông tin",
			Unit:         "Phòng Tham mưu — Sư đoàn 5",
			Phone:        "0982 115 204",
			AvatarURL:    "",
			Role:         models.RoleAdmin,
			IsActive:     true,
		},
		{
			Username:     "bientap",
			PasswordHash: string(hash),
			FullName:     "Lê Minh Tuấn",
			Rank:         "Thiếu tá",
			Position:     "Trợ lý Tuyên huấn — Biên tập viên",
			Unit:         "Phòng Chính trị — Sư đoàn 5",
			Phone:        "0976 340 812",
			AvatarURL:    "",
			Role:         models.RoleEditor,
			IsActive:     true,
		},
		{
			Username:     "congtacvien",
			PasswordHash: string(hash),
			FullName:     "Trần Hoàng Nam",
			Rank:         "Thượng úy",
			Position:     "Trợ lý Chính trị — Cộng tác viên",
			Unit:         "Trung đoàn Bộ binh 4",
			Phone:        "0964 512 908",
			AvatarURL:    "",
			Role:         models.RoleContributor,
			IsActive:     true,
		},
		{
			Username:     "ctv_e271",
			PasswordHash: string(hash),
			FullName:     "Phạm Quốc Khánh",
			Rank:         "Đại úy",
			Position:     "Chính trị viên Tiểu đoàn",
			Unit:         "Trung đoàn Bộ binh 271",
			Phone:        "0918 722 431",
			AvatarURL:    "",
			Role:         models.RoleContributor,
			IsActive:     true,
		},
	}

	if err := db.Create(&users).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded 4 default CMS users (admin, bientap, congtacvien, ctv_e271).")
	return nil
}

func seedSettings(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.SiteSetting{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	commanders := []map[string]any{
		{
			"id":         1,
			"slug":       "su-doan-truong",
			"role_key":   "commander",
			"title":      "Sư đoàn trưởng",
			"full_name":  "Huỳnh Việt Lê Kha",
			"rank":       "Đại tá",
			"birth_year": "1976",
			"hometown":   "Tỉnh Tây Ninh",
			"ethnicity":  "Kinh",
			"positions": []string{
				"Phó Bí thư Đảng ủy Sư đoàn 5",
				"Sư đoàn trưởng Sư đoàn Bộ binh 5, Quân khu 7",
			},
			"awards": []string{
				"Huân chương Chiến sĩ vẻ vang hạng Nhất, hạng Nhì, hạng Ba",
				"Huy chương Quân kỳ Quyết thắng",
				"Nhiều Bằng khen của Bộ Quốc phòng và Bộ Tư lệnh Quân khu 7",
			},
			"avatar_url": "/hvlk.jpg",
		},
		{
			"id":         2,
			"slug":       "chinh-uy-su-doan",
			"role_key":   "commissar",
			"title":      "Chính ủy Sư đoàn",
			"full_name":  "Trần Hoàng Giang",
			"rank":       "Đại tá",
			"birth_year": "1975",
			"hometown":   "Thành phố Hồ Chí Minh",
			"ethnicity":  "Kinh",
			"positions": []string{
				"Bí thư Đảng ủy Sư đoàn 5",
				"Chính ủy Sư đoàn Bộ binh 5, Quân khu 7",
			},
			"awards": []string{
				"Huân chương Chiến sĩ vẻ vang hạng Nhất, hạng Nhì, hạng Ba",
				"Huy chương Quân kỳ Quyết thắng",
				"Nhiều Bằng khen của Tổng cục Chính trị và Quân khu 7",
			},
			"avatar_url": "/thg.jpg",
		},
	}

	orgStructure := map[string]any{
		"command_label": "Đảng ủy & Chỉ huy Sư đoàn 5",
		"deputies": []map[string]any{
			{
				"id":         1,
				"title":      "Phó Sư đoàn trưởng - Tham mưu trưởng",
				"rank":       "Đại tá",
				"full_name":  "Nguyễn Minh Tâm",
				"unit_note":  "Phụ trách công tác Tham mưu, Huấn luyện & SSCĐ",
				"avatar_url": "/hvlk.jpg",
			},
			{
				"id":         2,
				"title":      "Phó Sư đoàn trưởng",
				"rank":       "Thượng tá",
				"full_name":  "Lê Quốc Bảo",
				"unit_note":  "Phụ trách công tác Hậu cần - Kỹ thuật & Doanh trại",
				"avatar_url": "/thg.jpg",
			},
			{
				"id":         3,
				"title":      "Phó Chính ủy Sư đoàn",
				"rank":       "Thượng tá",
				"full_name":  "Phạm Văn Đức",
				"unit_note":  "Phụ trách công tác Đảng, công tác chính trị & Tuyên huấn",
				"avatar_url": "/thg.jpg",
			},
		},
		"agencies": []map[string]any{
			{"id": 1, "name": "Phòng Tham mưu", "role": "Tham mưu tác chiến, huấn luyện, sẵn sàng chiến đấu, xây dựng lực lượng và công nghệ thông tin."},
			{"id": 2, "name": "Phòng Chính trị", "role": "Đảm nhiệm công tác Đảng, công tác chính trị, tuyên huấn, tổ chức, cán bộ, dân vận."},
			{"id": 3, "name": "Phòng Hậu cần - Kỹ thuật", "role": "Bảo đảm quân nhu, quân y, doanh trại, vận tải và quản lý, bảo dưỡng vũ khí trang bị kỹ thuật toàn Sư đoàn."},
		},
		"regiments": []map[string]any{
			{"id": 1, "name": "Trung đoàn Bộ binh 4", "slug": "trung-doan-4", "note": "Đơn vị bộ binh chủ lực đủ quân", "logo_url": "/logo-su-doan-5.png"},
			{"id": 2, "name": "Trung đoàn Bộ binh 5", "slug": "trung-doan-5", "note": "Đơn vị bộ binh chủ lực đủ quân", "logo_url": "/logo-su-doan-5.png"},
			{"id": 3, "name": "Trung đoàn Bộ binh 271", "slug": "trung-doan-271", "note": "Đơn vị bộ binh chủ lực đủ quân", "logo_url": "/logo-su-doan-5.png"},
		},
		"battalions": []map[string]any{
			{"id": 1, "code": "d14", "name": "Tiểu đoàn 14 Cối 100mm", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 2, "code": "d15", "name": "Tiểu đoàn 15 SPG-9", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 3, "code": "d16", "name": "Tiểu đoàn 16 SMPK 12,7mm", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 4, "code": "d17", "name": "Tiểu đoàn 17 Công binh", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 5, "code": "d18", "name": "Tiểu đoàn 18 Thông tin", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 6, "code": "d24", "name": "Tiểu đoàn 24 Quân y", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 7, "code": "d25", "name": "Tiểu đoàn 25 Vận tải", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
		},
		"companies": []map[string]any{
			{"id": 1, "code": "c19", "name": "Đại đội 19 Phòng hóa", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 2, "code": "c20", "name": "Đại đội 20 Trinh sát", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 3, "code": "c23", "name": "Đại đội 23 Vệ binh", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 4, "code": "c26", "name": "Đại đội 26 Sửa chữa", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
			{"id": 5, "code": "c29", "name": "Đại đội 29 Kho", "specialty": "", "logo_url": "/logo-su-doan-5.png"},
		},
	}

	banners := map[string]any{
		"hero_banner_url":      "",
		"anniversary_bg_url":   "/banner-ky-niem-61-nam.jpg",
		"anniversary_logo_url": "/logo-su-doan-5.png",
		"anniversary_dates":    "23/11/1965 – 23/11/2026",
		"anniversary_title":    "Kỷ niệm 61 năm Ngày truyền thống Sư đoàn Bộ binh 5",
		"anniversary_quote":    "Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù",
		"anniversary_link":     "/gioi-thieu/lich-su-su-doan-5",
		"anniversary_position": "after_band_2",
		"horizontal_banners": []map[string]any{
			{
				"id":             1,
				"dates":          "23/11/1965 – 23/11/2026",
				"title":          "Kỷ niệm 61 năm Ngày truyền thống Sư đoàn Bộ binh 5",
				"quote":          "Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù",
				"link":           "/gioi-thieu/lich-su-su-doan-5",
				"image_url":      "",
				"bg_url":         "/banner-ky-niem-61-nam.jpg",
				"logo_url":       "/logo-su-doan-5.png",
				"badge_title":    "61 NĂM",
				"badge_subtitle": "2 lần Anh hùng LLVT nhân dân",
				"cta_label":      "Xem trang truyền thống lịch sử",
				"position":       "after_band_2",
			},
		},
		"event_banners": []map[string]any{
			{
				"id":          1,
				"tag":         "23/11/1965 – 23/11/2026",
				"title":       "Kỷ niệm 61 năm Ngày truyền thống Sư đoàn 5",
				"description": "Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù.",
				"link":        "/gioi-thieu/lich-su-su-doan-5",
				"image_url":   "",
				"theme":       "crimson",
			},
			{
				"id":          2,
				"tag":         "Chuyển đổi số • 2026",
				"title":       `Phong trào "Bình dân học vụ số"`,
				"description": "Phổ cập kỹ năng số, khai thác hiệu quả thư viện điện tử và bảo đảm an toàn mạng LAN quân sự.",
				"link":        "/chuyen-muc/binh-dan-hoc-vu-so",
				"image_url":   "",
				"theme":       "tech",
			},
		},
	}

	setting := models.SiteSetting{
		ID:              1,
		SiteTitle:       "Cổng Thông Tin Điện Tử Sư đoàn 5",
		UnitName:        "Sư đoàn 5",
		UnitSubname:     "QUÂN KHU 7 • BỘ QUỐC PHÒNG",
		Slogan:          "Kỷ niệm 61 năm Ngày truyền thống Sư đoàn 5 (23/11/1965 – 23/11/2026) | Đoàn kết, mẫu mực, kỷ cương, chủ động, sáng tạo, quyết thắng | Đẩy mạnh phong trào Bình dân học vụ số và chuyển đổi số trong toàn Sư đoàn",
		CommanderName:   "Đại tá Huỳnh Việt Lê Kha",
		CommanderTitle:  "Sư đoàn trưởng",
		CommanderAvatar: "/hvlk.jpg",
		Commanders:      mustJSON(commanders),
		OrgStructure:    mustJSON(orgStructure),
		Banners:         mustJSON(banners),
		FooterAddress:   "Tây Ninh — Mạng thông tin quân sự nội bộ Sư đoàn 5",
		FooterPhone:     "Quân sự: 069.665.100 • Trực ban Tác chiến: 069.665.115",
		FooterEditor:    "Ban Biên tập Cổng Thông tin điện tử — Phòng Chính trị Sư đoàn 5",
	}

	if err := db.Create(&setting).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded default SiteSetting (Commanders, OrgStructure, Banners, Slogan).")
	return nil
}

func seedMenus(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.MenuItem{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	parents := []struct {
		Item     models.MenuItem
		Children []models.MenuItem
	}{
		{
			Item: models.MenuItem{Title: "Giới thiệu", TargetType: "page", TargetSlug: "gioi-thieu", URL: "/gioi-thieu", SortOrder: 1, IsActive: true},
			Children: []models.MenuItem{
				{Title: "Lịch sử Sư đoàn 5", TargetType: "page", TargetSlug: "lich-su-su-doan-5", URL: "/gioi-thieu/lich-su-su-doan-5", SortOrder: 1, IsActive: true},
				{Title: "Cơ cấu - Tổ chức", TargetType: "page", TargetSlug: "co-cau-to-chuc", URL: "/gioi-thieu/co-cau-to-chuc", SortOrder: 2, IsActive: true},
				{Title: "Trung đoàn 4", TargetType: "page", TargetSlug: "trung-doan-4", URL: "/gioi-thieu/trung-doan-4", SortOrder: 3, IsActive: true},
				{Title: "Trung đoàn 5", TargetType: "page", TargetSlug: "trung-doan-5", URL: "/gioi-thieu/trung-doan-5", SortOrder: 4, IsActive: true},
				{Title: "Trung đoàn 271", TargetType: "page", TargetSlug: "trung-doan-271", URL: "/gioi-thieu/trung-doan-271", SortOrder: 5, IsActive: true},
			},
		},
		{
			Item: models.MenuItem{Title: "Tin tức - Sự kiện", TargetType: "category", TargetSlug: "tin-tuc-su-kien", URL: "/tin-tuc-su-kien", SortOrder: 2, IsActive: true},
			Children: []models.MenuItem{
				{Title: "Tin tức Quân khu & Sư đoàn", TargetType: "category", TargetSlug: "tin-tuc-quan-khu-su-doan", URL: "/chuyen-muc/tin-tuc-quan-khu-su-doan", SortOrder: 1, IsActive: true},
				{Title: "Tin tức Quân đội", TargetType: "category", TargetSlug: "tin-tuc-quan-doi", URL: "/chuyen-muc/tin-tuc-quan-doi", SortOrder: 2, IsActive: true},
				{Title: "Tin thế giới", TargetType: "category", TargetSlug: "tin-the-gioi", URL: "/chuyen-muc/tin-the-gioi", SortOrder: 3, IsActive: true},
				{Title: "Tin tức trong nước", TargetType: "category", TargetSlug: "tin-tuc-trong-nuoc", URL: "/chuyen-muc/tin-tuc-trong-nuoc", SortOrder: 4, IsActive: true},
			},
		},
		{
			Item: models.MenuItem{Title: "Huấn luyện chiến đấu", TargetType: "category", TargetSlug: "huan-luyen-chien-dau", URL: "/huan-luyen-chien-dau", SortOrder: 3, IsActive: true},
			Children: []models.MenuItem{
				{Title: "Kế hoạch huấn luyện", TargetType: "category", TargetSlug: "ke-hoach-huan-luyen", URL: "/chuyen-muc/ke-hoach-huan-luyen", SortOrder: 1, IsActive: true},
				{Title: "Chương trình huấn luyện", TargetType: "category", TargetSlug: "chuong-trinh-huan-luyen", URL: "/chuyen-muc/chuong-trinh-huan-luyen", SortOrder: 2, IsActive: true},
				{Title: "Mẫu biểu báo cáo huấn luyện", TargetType: "category", TargetSlug: "mau-bieu-bao-cao-huan-luyen", URL: "/chuyen-muc/mau-bieu-bao-cao-huan-luyen", SortOrder: 3, IsActive: true},
				{Title: "Tài liệu huấn luyện", TargetType: "category", TargetSlug: "tai-lieu-huan-luyen", URL: "/chuyen-muc/tai-lieu-huan-luyen", SortOrder: 4, IsActive: true},
			},
		},
		{
			Item: models.MenuItem{Title: "Chuyển đổi số", TargetType: "category", TargetSlug: "chuyen-doi-so", URL: "/chuyen-doi-so", SortOrder: 4, IsActive: true},
			Children: []models.MenuItem{
				{Title: "Bình dân học vụ số", TargetType: "category", TargetSlug: "binh-dan-hoc-vu-so", URL: "/chuyen-muc/binh-dan-hoc-vu-so", SortOrder: 1, IsActive: true},
				{Title: "Phát triển khoa học, công nghệ, đổi mới sáng tạo chuyển đổi số", TargetType: "category", TargetSlug: "phat-trien-khoa-hoc-cong-nghe", URL: "/chuyen-muc/phat-trien-khoa-hoc-cong-nghe", SortOrder: 2, IsActive: true},
			},
		},
	}

	for _, group := range parents {
		parent := group.Item
		if err := db.Create(&parent).Error; err != nil {
			return err
		}
		for _, child := range group.Children {
			pid := parent.ID
			child.ParentID = &pid
			if err := db.Create(&child).Error; err != nil {
				return err
			}
		}
	}

	log.Println("[SEED] Seeded 2-level Navbar menus (4 parents, 15 children).")
	return nil
}

func seedCategories(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Category{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	categories := []models.Category{
		{Name: "Tin tức Quân khu & Sư đoàn", Slug: "tin-tuc-quan-khu-su-doan", Description: "Hoạt động lãnh đạo, chỉ huy, huấn luyện và công tác Đảng, công tác chính trị trong Sư đoàn 5 và Quân khu 7.", SortOrder: 1, ShowOnHome: true},
		{Name: "Tin tức Quân đội", Slug: "tin-tuc-quan-doi", Description: "Tin tức nổi bật toàn quân và Bộ Quốc phòng.", SortOrder: 2, ShowOnHome: true},
		{Name: "Tin thế giới", Slug: "tin-the-gioi", Description: "Tình hình quân sự, quốc phòng và đối ngoại quốc tế.", SortOrder: 3, ShowOnHome: true},
		{Name: "Tin tức trong nước", Slug: "tin-tuc-trong-nuoc", Description: "Thời sự chính trị, kinh tế, xã hội nổi bật trong nước.", SortOrder: 4, ShowOnHome: true},
		{Name: "Chuyển đổi số", Slug: "chuyen-doi-so", Description: "Phong trào Bình dân học vụ số và ứng dụng khoa học công nghệ.", SortOrder: 5, ShowOnHome: true},
		{Name: "Kế hoạch huấn luyện", Slug: "ke-hoach-huan-luyen", Description: "Kế hoạch huấn luyện chiến đấu các cấp.", SortOrder: 6, ShowOnHome: false},
		{Name: "Chương trình huấn luyện", Slug: "chuong-trinh-huan-luyen", Description: "Chương trình, nội dung huấn luyện từng đối tượng.", SortOrder: 7, ShowOnHome: false},
		{Name: "Mẫu biểu báo cáo huấn luyện", Slug: "mau-bieu-bao-cao-huan-luyen", Description: "Hệ thống mẫu biểu, sổ sách, báo cáo huấn luyện chuẩn hóa.", SortOrder: 8, ShowOnHome: false},
		{Name: "Tài liệu huấn luyện", Slug: "tai-lieu-huan-luyen", Description: "Giáo trình, tài liệu tham khảo và sáng kiến cải tiến kỹ thuật.", SortOrder: 9, ShowOnHome: false},
		{Name: "Bình dân học vụ số", Slug: "binh-dan-hoc-vu-so", Description: "Phổ cập kỹ năng số và an toàn thông tin mạng LAN quân sự.", SortOrder: 10, ShowOnHome: false},
		{Name: "Phát triển khoa học, công nghệ, đổi mới sáng tạo chuyển đổi số", Slug: "phat-trien-khoa-hoc-cong-nghe", Description: "Nghiên cứu, sáng kiến chuyển đổi số trong đơn vị.", SortOrder: 11, ShowOnHome: false},
		{Name: "Thông báo nội bộ", Slug: "thong-bao-noi-bo", Description: "Thông báo hành chính, lịch công tác và kế hoạch hội nghị nội bộ Sư đoàn.", SortOrder: 12, ShowOnHome: false},
	}

	if err := db.Create(&categories).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded 12 default categories.")
	return nil
}

func seedInternalLinks(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.InternalLink{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	links := []models.InternalLink{
		{Title: "Quản lý văn bản", IPAddress: "quanlyvanban.bqp", URL: "https://quanlyvanban.bqp", UnitGroup: "Phần mềm điều hành", SortOrder: 1, IsActive: true},
		{Title: "Chỉ đạo - điều hành", IPAddress: "htt.qk7.bqp", URL: "http://htt.qk7.bqp", UnitGroup: "Phần mềm điều hành", SortOrder: 2, IsActive: true},
		{Title: "Báo ban ngày", IPAddress: "10.10.1.10", URL: "http://10.10.1.10", UnitGroup: "Hệ thống nội bộ", SortOrder: 3, IsActive: true},
		{Title: "Thư viện số", IPAddress: "10.10.1.20", URL: "http://10.10.1.20", UnitGroup: "Tài nguyên & Học liệu", SortOrder: 4, IsActive: true},
		{Title: "Mã QR", IPAddress: "10.10.1.30", URL: "http://10.10.1.30", UnitGroup: "Hệ thống nội bộ", SortOrder: 5, IsActive: true},
		{Title: "Kho lưu trữ", IPAddress: "Nội bộ", URL: "/kho-luu-tru", UnitGroup: "Tài nguyên & Học liệu", SortOrder: 6, IsActive: true},
		{Title: "Thi trắc nghiệm", IPAddress: "10.10.1.50", URL: "http://10.10.1.50", UnitGroup: "Tài nguyên & Học liệu", SortOrder: 7, IsActive: true},
	}

	if err := db.Create(&links).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded 7 internal LAN directory links.")
	return nil
}

// Note: Sample articles & media items are intentionally not seeded so editors can add real content directly in CMS.
func seedUnitHistories(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.UnitHistory{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	histories := []models.UnitHistory{
		{
			Slug:        "lich-su-su-doan-5",
			ShortLabel:  "Lịch sử Sư đoàn 5",
			Name:        "Lịch sử truyền thống Sư đoàn Bộ binh 5",
			FoundedDate: "23/11/1965",
			HonorBadge:  "2 lần Anh hùng Lực lượng vũ trang nhân dân",
			Tradition:   "Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù",
			Summary:     "Ra đời ngày 23/11/1965 giữa khói lửa chiến tranh tại chiến khu miền Đông Nam Bộ, Sư đoàn Bộ binh 5 là một trong những sư đoàn chủ lực đầu tiên của Bộ đội chủ lực Miền, lập nên nhiều chiến công vang dội qua 61 năm xây dựng, chiến đấu và trưởng thành.",
			HeroImage:   "/hvlk.jpg",
			Stats: mustJSON([]map[string]string{
				{"value": "61 năm", "label": "Xây dựng & chiến đấu (1965–2026)"},
				{"value": "02 lần", "label": "Anh hùng Lực lượng vũ trang nhân dân"},
				{"value": "Quân khu 7", "label": "Sư đoàn chủ lực đủ quân trọng điểm"},
			}),
			Timeline: mustJSON([]map[string]string{
				{"period": "1965", "title": "Thành lập Sư đoàn Bộ binh 5 tại miền Đông Nam Bộ", "description": "Ngày 23/11/1965, thực hiện quyết định của Trung ương Cục và Quân ủy Miền, Sư đoàn Bộ binh 5 chính thức thành lập với nòng cốt là Trung đoàn 4 và Trung đoàn 5.", "image_url": "/hvlk.jpg", "caption": "Mốc son thành lập Sư đoàn Bộ binh 5 (23/11/1965)"},
				{"period": "1975", "title": "Tham gia Chiến dịch Hồ Chí Minh lịch sử, giải phóng miền Nam", "description": "Sư đoàn 5 đảm nhiệm hướng tiến công quan trọng, góp phần đập tan hệ thống phòng thủ cuối cùng của địch, giải phóng hoàn toàn miền Nam.", "image_url": "/thg.jpg", "caption": "Chiến thắng lịch sử mùa Xuân 1975"},
				{"period": "Nay", "title": "Xây dựng Sư đoàn cách mạng, chính quy, tinh nhuệ, hiện đại", "description": "Đẩy mạnh huấn luyện sát thực tế chiến đấu, xây dựng đơn vị vững mạnh toàn diện Mẫu mực, tiêu biểu và tiên phong chuyển đổi số.", "image_url": "/hvlk.jpg", "caption": "Sư đoàn 5 trong thời kỳ mới"},
			}),
			Gallery: mustJSON([]map[string]string{
				{"image_url": "/hvlk.jpg", "caption": "Cán bộ, chiến sĩ Sư đoàn 5 nâng cao chất lượng huấn luyện"},
				{"image_url": "/thg.jpg", "caption": "Phát huy truyền thống anh hùng trong giai đoạn mới"},
			}),
			Highlights: mustJSON([]string{
				"2 lần được Đảng, Nhà nước phong tặng danh hiệu Anh hùng Lực lượng vũ trang nhân dân",
				"Nhiều Huân chương Quân công, Huân chương Chiến công và Huân chương Bảo vệ Tổ quốc",
				"Đơn vị lá cờ đầu trong phong trào Thi đua Quyết thắng của LLVT Quân khu 7",
			}),
			SortOrder: 1,
		},
		{
			Slug:        "trung-doan-4",
			ShortLabel:  "Trung đoàn 4",
			Name:        "Truyền thống Trung đoàn Bộ binh 4",
			FoundedDate: "23/11/1965",
			HonorBadge:  "Đơn vị Anh hùng Lực lượng vũ trang nhân dân",
			Tradition:   "Trung thành vô hạn - Chủ động sáng tạo - Đoàn kết quyết thắng",
			Summary:     "Trung đoàn Bộ binh 4 là một trong những trung đoàn chủ lực nòng cốt đầu tiên của Sư đoàn 5, luôn hoàn thành xuất sắc nhiệm vụ huấn luyện, diễn tập và sẵn sàng chiến đấu.",
			HeroImage:   "/hvlk.jpg",
			Stats:       mustJSON([]map[string]string{{"value": "Chủ lực", "label": "Đơn vị bộ binh đủ quân"}, {"value": "Anh hùng", "label": "Lực lượng vũ trang nhân dân"}, {"value": "Sư đoàn 5", "label": "Trực thuộc Quân khu 7"}}),
			Timeline:    mustJSON([]map[string]string{{"period": "1965 – 1975", "title": "Lập nhiều chiến công trên chiến trường miền Đông Nam Bộ", "description": "Tham gia nhiều chiến dịch lớn, hoàn thành xuất sắc nhiệm vụ được giao.", "image_url": "/hvlk.jpg", "caption": "Truyền thống Trung đoàn 4"}}),
			Gallery:     mustJSON([]map[string]string{}),
			Highlights:  mustJSON([]string{"Danh hiệu Anh hùng Lực lượng vũ trang nhân dân", "Nhiều năm liền đạt danh hiệu Đơn vị Quyết thắng"}),
			SortOrder:   2,
		},
		{
			Slug:        "trung-doan-5",
			ShortLabel:  "Trung đoàn 5",
			Name:        "Truyền thống Trung đoàn Bộ binh 5",
			FoundedDate: "23/11/1965",
			HonorBadge:  "Đơn vị Anh hùng Lực lượng vũ trang nhân dân",
			Tradition:   "Đoàn kết, anh dũng, cơ động, đánh thắng",
			Summary:     "Trung đoàn Bộ binh 5 có bề dày truyền thống chiến đấu kiên cường, là điểm sáng về xây dựng chính quy, rèn luyện kỷ luật và sáng kiến mô hình học cụ.",
			HeroImage:   "/thg.jpg",
			Stats:       mustJSON([]map[string]string{{"value": "Chủ lực", "label": "Đơn vị bộ binh đủ quân"}, {"value": "Anh hùng", "label": "Lực lượng vũ trang nhân dân"}, {"value": "Sư đoàn 5", "label": "Trực thuộc Quân khu 7"}}),
			Timeline:    mustJSON([]map[string]string{{"period": "1965 – Nay", "title": "Xây dựng, chiến đấu và trưởng thành cùng Sư đoàn 5", "description": "Luôn giữ vững thành tích huấn luyện giỏi, kỷ luật nghiêm.", "image_url": "/thg.jpg", "caption": "Truyền thống Trung đoàn 5"}}),
			Gallery:     mustJSON([]map[string]string{}),
			Highlights:  mustJSON([]string{"Danh hiệu Anh hùng Lực lượng vũ trang nhân dân", "Điểm sáng về công tác Đảng, công tác chính trị"}),
			SortOrder:   3,
		},
		{
			Slug:        "trung-doan-271",
			ShortLabel:  "Trung đoàn 271",
			Name:        "Truyền thống Trung đoàn Bộ binh 271",
			FoundedDate: "1971",
			HonorBadge:  "Đơn vị Anh hùng Lực lượng vũ trang nhân dân",
			Tradition:   "Trung dũng kiên cường - Vượt mọi khó khăn - Hoàn thành xuất sắc nhiệm vụ",
			Summary:     "Trung đoàn Bộ binh 271 là đơn vị chủ lực có truyền thống chiến đấu dũng cảm, nhiều năm liền hoàn thành xuất sắc diễn tập chiến thuật vòng tổng hợp có bắn đạn thật.",
			HeroImage:   "/hvlk.jpg",
			Stats:       mustJSON([]map[string]string{{"value": "Chủ lực", "label": "Đơn vị bộ binh đủ quân"}, {"value": "Anh hùng", "label": "Lực lượng vũ trang nhân dân"}, {"value": "Sư đoàn 5", "label": "Trực thuộc Quân khu 7"}}),
			Timeline:    mustJSON([]map[string]string{{"period": "1971 – Nay", "title": "Vững bước trưởng thành trong đội hình Sư đoàn 5", "description": "Luôn sẵn sàng cơ động xử lý thắng lợi mọi tình huống.", "image_url": "/hvlk.jpg", "caption": "Truyền thống Trung đoàn 271"}}),
			Gallery:     mustJSON([]map[string]string{}),
			Highlights:  mustJSON([]string{"Danh hiệu Anh hùng Lực lượng vũ trang nhân dân", "Hoàn thành xuất sắc diễn tập bắn đạn thật"}),
			SortOrder:   4,
		},
	}

	if err := db.Create(&histories).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded 4 UnitHistory profiles.")
	return nil
}

func seedArchiveItems(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.ArchiveItem{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	roots := []models.ArchiveItem{
		{Name: "Giáo án huấn luyện", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
		{Name: "I. Văn bản chỉ đạo - Điều hành", IsFolder: true, UploadedByName: "Ban Biên tập"},
		{Name: "II. Đơn vị trực thuộc", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
		{Name: "III. Tài liệu Chuyển đổi số", IsFolder: true, UploadedByName: "Ban CNTT"},
		{Name: "Tư liệu & Phim truyền thống", IsFolder: true, UploadedByName: "Phòng Chính trị"},
		{Name: "Hồ sơ & Scan", IsFolder: true, UploadedByName: "Văn phòng Sư đoàn"},
	}
	if err := db.Create(&roots).Error; err != nil {
		return err
	}

	// Add sub-folders under "II. Đơn vị trực thuộc" and "Giáo án huấn luyện"
	unitsRootID := roots[2].ID
	trainingRootID := roots[0].ID
	children := []models.ArchiveItem{
		{ParentID: &trainingRootID, Name: "Huấn luyện chiến sĩ mới", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
		{ParentID: &trainingRootID, Name: "Diễn tập & Bắn đạn thật", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
		{ParentID: &unitsRootID, Name: "Trung đoàn Bộ binh 4", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
		{ParentID: &unitsRootID, Name: "Trung đoàn Bộ binh 5", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
		{ParentID: &unitsRootID, Name: "Trung đoàn Bộ binh 271", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
		{ParentID: &unitsRootID, Name: "Khối Cơ quan Sư đoàn", IsFolder: true, UploadedByName: "Phòng Tham mưu"},
	}
	if err := db.Create(&children).Error; err != nil {
		return err
	}

	log.Println("[SEED] Seeded initial Online Archive folder structure.")
	return nil
}
