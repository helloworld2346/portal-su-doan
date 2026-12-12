package database

import (
	"encoding/json"
	"fmt"
	"log"
	"time"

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
	if err := seedArticles(db); err != nil {
		return err
	}
	if err := seedMediaItems(db); err != nil {
		return err
	}
	if err := seedUnitHistories(db); err != nil {
		return err
	}
	if err := seedVisitorStats(db); err != nil {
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
			{"id": 2, "name": "Phòng Chính trị", "role": "Đảm nhiệm công tác Đảng, công tác chính trị, tuyên huấn, tổ chức, cán bộ, dân vận và Cổng thông tin điện tử."},
			{"id": 3, "name": "Phòng Hậu cần - Kỹ thuật", "role": "Bảo đảm quân nhu, quân y, doanh trại, vận tải và quản lý, bảo dưỡng vũ khí trang bị kỹ thuật toàn Sư đoàn."},
		},
		"regiments": []map[string]any{
			{"id": 1, "name": "Trung đoàn Bộ binh 4", "slug": "trung-doan-4", "note": "Đơn vị bộ binh chủ lực đủ quân", "logo_url": "/logo-su-doan-5.png"},
			{"id": 2, "name": "Trung đoàn Bộ binh 5", "slug": "trung-doan-5", "note": "Đơn vị bộ binh chủ lực đủ quân", "logo_url": "/logo-su-doan-5.png"},
			{"id": 3, "name": "Trung đoàn Bộ binh 271", "slug": "trung-doan-271", "note": "Đơn vị bộ binh chủ lực đủ quân", "logo_url": "/logo-su-doan-5.png"},
		},
		"battalions": []map[string]any{
			{"id": 1, "code": "d14", "name": "Tiểu đoàn 14 Phòng không", "specialty": "Binh chủng Phòng không", "logo_url": "/logo-su-doan-5.png"},
			{"id": 2, "code": "d15", "name": "Tiểu đoàn 15 Pháo binh", "specialty": "Hỏa lực Pháo binh", "logo_url": "/logo-su-doan-5.png"},
			{"id": 3, "code": "d16", "name": "Tiểu đoàn 16 Pháo binh", "specialty": "Hỏa lực Pháo binh", "logo_url": "/logo-su-doan-5.png"},
			{"id": 4, "code": "d17", "name": "Tiểu đoàn 17 Công binh", "specialty": "Công binh chiến đấu & cứu hộ", "logo_url": "/logo-su-doan-5.png"},
			{"id": 5, "code": "d18", "name": "Tiểu đoàn 18 Thông tin", "specialty": "Bảo đảm thông tin liên lạc & LAN", "logo_url": "/logo-su-doan-5.png"},
			{"id": 6, "code": "d24", "name": "Tiểu đoàn 24 Quân y", "specialty": "Chăm sóc sức khỏe & quân y", "logo_url": "/logo-su-doan-5.png"},
			{"id": 7, "code": "d25", "name": "Tiểu đoàn 25 Vận tải", "specialty": "Vận tải cơ động & bảo đảm kỹ thuật", "logo_url": "/logo-su-doan-5.png"},
		},
		"companies": []map[string]any{
			{"id": 1, "code": "c20", "name": "Đại đội 20 Trinh sát", "specialty": "Trinh sát đặc nhiệm", "logo_url": "/logo-su-doan-5.png"},
			{"id": 2, "code": "c21", "name": "Đại đội 21 Phòng hóa", "specialty": "Phòng chống vũ khí hủy diệt", "logo_url": "/logo-su-doan-5.png"},
			{"id": 3, "code": "c22", "name": "Đại đội 22 Sửa chữa", "specialty": "Bảo dưỡng, sửa chữa vũ khí", "logo_url": "/logo-su-doan-5.png"},
			{"id": 4, "code": "c23", "name": "Đại đội 23 Vệ binh", "specialty": "Kiểm soát quân sự & canh gác", "logo_url": "/logo-su-doan-5.png"},
			{"id": 5, "code": "c26", "name": "Đại đội 26 Kho kỹ thuật", "specialty": "Quản lý kho tàng, khí tài", "logo_url": "/logo-su-doan-5.png"},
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
		{Title: "Hệ thông tin chỉ đạo - điều hành", IPAddress: "htt.qk7.bqp", URL: "http://htt.qk7.bqp", UnitGroup: "Phần mềm điều hành", SortOrder: 2, IsActive: true},
		{Title: "Báo ban ngày", IPAddress: "10.10.1.10", URL: "http://10.10.1.10", UnitGroup: "Hệ thống nội bộ", SortOrder: 3, IsActive: true},
		{Title: "Thư viện số", IPAddress: "10.10.1.20", URL: "http://10.10.1.20", UnitGroup: "Tài nguyên & Học liệu", SortOrder: 4, IsActive: true},
		{Title: "Mã QR", IPAddress: "10.10.1.30", URL: "http://10.10.1.30", UnitGroup: "Hệ thống nội bộ", SortOrder: 5, IsActive: true},
		{Title: "Kho lưu trữ", IPAddress: "10.10.1.40", URL: "http://10.10.1.40", UnitGroup: "Tài nguyên & Học liệu", SortOrder: 6, IsActive: true},
		{Title: "Thi trắc nghiệm", IPAddress: "10.10.1.50", URL: "http://10.10.1.50", UnitGroup: "Tài nguyên & Học liệu", SortOrder: 7, IsActive: true},
	}

	if err := db.Create(&links).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded 7 internal LAN directory links.")
	return nil
}

func seedArticles(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Article{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	now := time.Now()
	articles := []models.Article{
		{
			Title:        "Sư đoàn 5 quán triệt mệnh lệnh huấn luyện chiến đấu, nâng cao trình độ sẵn sàng chiến đấu năm 2026",
			Slug:         "su-doan-5-quan-triet-menh-lenh-huan-luyen-chien-dau-2026",
			Sapo:         "Đảng ủy, Chỉ huy Sư đoàn 5 tập trung đổi mới phương pháp huấn luyện sát thực tế chiến đấu, gắn với làm chủ vũ khí trang bị và đẩy mạnh chuyển đổi số nội bộ.",
			Content:      "<p><strong>Đảng ủy, Chỉ huy Sư đoàn 5 tổ chức hội nghị quán triệt nhiệm vụ huấn luyện chiến đấu, xây dựng chính quy và quản lý kỷ luật năm 2026.</strong></p><p>Các cơ quan, đơn vị duy trì nghiêm chế độ trực sẵn sàng chiến đấu, chuẩn bị đầy đủ thao trường, bãi tập, mô hình học cụ và tăng cường huấn luyện đêm, huấn luyện cơ động đường dài.</p>",
			ThumbnailURL: "/hvlk.jpg",
			CategoryID:   1,
			CategoryName: "Tin tức Quân khu & Sư đoàn",
			CategorySlug: "tin-tuc-quan-khu-su-doan",
			AuthorID:     2,
			AuthorName:   "Thiếu tá Lê Minh Tuấn",
			Status:       models.StatusPublished,
			IsFeatured:   true,
			FeaturedRank: 1,
			ViewCount:    1284,
			PublishedAt:  now.Add(-2 * time.Hour),
		},
		{
			Title:        "Trung đoàn 271 hoàn thành xuất sắc diễn tập chiến thuật vòng tổng hợp có bắn đạn thật",
			Slug:         "trung-doan-271-dien-tap-chien-thuat-ban-dan-that",
			Sapo:         "Cán bộ, chiến sĩ Trung đoàn 271 vận dụng linh hoạt kỹ chiến thuật, hiệp đồng chặt chẽ giữa các phân đội, tiêu diệt mục tiêu ngay từ loạt đạn đầu, bảo đảm an toàn tuyệt đối.",
			Content:      "<p><strong>Cuộc diễn tập diễn ra đúng ý định chiến thuật, sát thực tế chiến trường miền Đông Nam Bộ.</strong></p><p>Đoàn kiểm tra đánh giá cao tinh thần kỷ luật, khả năng cơ động và trình độ chỉ huy của cán bộ các cấp trong toàn Trung đoàn.</p>",
			ThumbnailURL: "/thg.jpg",
			CategoryID:   1,
			CategoryName: "Tin tức Quân khu & Sư đoàn",
			CategorySlug: "tin-tuc-quan-khu-su-doan",
			AuthorID:     2,
			AuthorName:   "Thiếu tá Lê Minh Tuấn",
			Status:       models.StatusPublished,
			IsFeatured:   true,
			FeaturedRank: 2,
			ViewCount:    962,
			PublishedAt:  now.Add(-5 * time.Hour),
		},
		{
			Title:        `Phát động phong trào "Bình dân học vụ số" gắn với bảo đảm an toàn thông tin mạng LAN quân sự`,
			Slug:         "phat-dong-phong-trao-binh-dan-hoc-vu-so-mang-lan",
			Sapo:         "Toàn Sư đoàn đẩy mạnh phổ cập kỹ năng số, khai thác hiệu quả thư viện số, phần mềm quản lý văn bản và thực hành nghiêm quy định bảo mật thông tin.",
			Content:      "<p><strong>Phong trào Bình dân học vụ số được triển khai sâu rộng tới 100% cơ quan, đơn vị trực thuộc.</strong></p><p>Mỗi cán bộ, nhân viên chuyên môn chủ động ứng dụng công nghệ thông tin vào công tác tham mưu, chỉ huy, quản lý hồ sơ điện tử và học tập trực tuyến trên mạng nội bộ.</p>",
			ThumbnailURL: "/hvlk.jpg",
			CategoryID:   5,
			CategoryName: "Chuyển đổi số",
			CategorySlug: "chuyen-doi-so",
			AuthorID:     1,
			AuthorName:   "Thượng tá Nguyễn Văn An",
			Status:       models.StatusPublished,
			IsFeatured:   true,
			FeaturedRank: 3,
			ViewCount:    845,
			PublishedAt:  now.Add(-9 * time.Hour),
		},
		{
			Title:        "Toàn quân đẩy mạnh xây dựng đơn vị vững mạnh toàn diện 'Mẫu mực, tiêu biểu'",
			Slug:         "toan-quan-xay-dung-don-vi-vung-manh-toan-dien",
			Sapo:         "Các đơn vị trong toàn quân tập trung nâng cao chất lượng huấn luyện, xây dựng nền nếp chính quy, rèn luyện kỷ luật và bảo đảm đời sống bộ đội.",
			Content:      "<p>Xây dựng đơn vị vững mạnh toàn diện là nhiệm vụ xuyên suốt, tạo nền tảng nâng cao sức mạnh tổng hợp và khả năng sẵn sàng chiến đấu của Quân đội nhân dân Việt Nam.</p>",
			ThumbnailURL: "/thg.jpg",
			CategoryID:   2,
			CategoryName: "Tin tức Quân đội",
			CategorySlug: "tin-tuc-quan-doi",
			AuthorID:     2,
			AuthorName:   "Thiếu tá Lê Minh Tuấn",
			Status:       models.StatusPublished,
			ViewCount:    612,
			PublishedAt:  now.Add(-14 * time.Hour),
		},
		{
			Title:        "Thông báo: Lịch giao ban tuần và kiểm tra nền nếp trực sẵn sàng chiến đấu khối cơ quan Sư đoàn",
			Slug:         "thong-bao-lich-giao-ban-tuan-kiem-tra-sscd",
			Sapo:         "Phòng Tham mưu thông báo thời gian, thành phần và nội dung giao ban tuần tới tại Hội trường Bộ Chỉ huy Sư đoàn.",
			Content:      "<p>Đề nghị chỉ huy các cơ quan, đơn vị chuẩn bị đầy đủ báo cáo kết quả tuần và dự kiến kế hoạch công tác trọng tâm tuần tiếp theo.</p>",
			ThumbnailURL: "",
			CategoryID:   12,
			CategoryName: "Thông báo nội bộ",
			CategorySlug: "thong-bao-noi-bo",
			AuthorID:     1,
			AuthorName:   "Thượng tá Nguyễn Văn An",
			Status:       models.StatusPublished,
			IsNotice:     true,
			ViewCount:    410,
			PublishedAt:  now.Add(-3 * time.Hour),
		},
		{
			Title:        "Thông báo: Kế hoạch tổ chức Hội thi sáng kiến, cải tiến mô hình học cụ huấn luyện năm 2027",
			Slug:         "thong-bao-ke-hoach-hoi-thi-sang-kien-hoc-cu-2027",
			Sapo:         "Các Trung đoàn, Tiểu đoàn đăng ký danh mục sáng kiến, mô hình học cụ gửi về Phòng Tham mưu trước ngày 25 hằng tháng.",
			Content:      "<p>Hội thi nhằm khuyến khích tinh thần sáng tạo của cán bộ, chiến sĩ trong nghiên cứu, cải tiến trang thiết bị phục vụ huấn luyện và sẵn sàng chiến đấu.</p>",
			ThumbnailURL: "",
			CategoryID:   12,
			CategoryName: "Thông báo nội bộ",
			CategorySlug: "thong-bao-noi-bo",
			AuthorID:     2,
			AuthorName:   "Thiếu tá Lê Minh Tuấn",
			Status:       models.StatusPublished,
			IsNotice:     true,
			ViewCount:    325,
			PublishedAt:  now.Add(-20 * time.Hour),
		},
		{
			Title:        "Trung đoàn 4 tổ chức Hội thao sáng kiến cải tiến mô hình học cụ huấn luyện (Bài chờ duyệt)",
			Slug:         "trung-doan-4-hoi-thao-sang-kien-mo-hinh-hoc-cu-pending",
			Sapo:         "Hội thao quy tụ 24 sáng kiến kỹ thuật có tính ứng dụng cao trên thao trường.",
			Content:      "<p>Các mô hình học cụ đều được chế tạo từ vật liệu sẵn có tại đơn vị, dễ thao tác và bảo đảm an toàn tuyệt đối.</p>",
			ThumbnailURL: "/hvlk.jpg",
			CategoryID:   1,
			CategoryName: "Tin tức Quân khu & Sư đoàn",
			CategorySlug: "tin-tuc-quan-khu-su-doan",
			AuthorID:     3,
			AuthorName:   "Thượng úy Trần Hoàng Nam",
			Status:       models.StatusPending,
			ViewCount:    0,
			PublishedAt:  now,
		},
		{
			Title:        "Bản nháp: Kế hoạch giao lưu thể thao chào mừng kỷ niệm 61 năm Ngày truyền thống",
			Slug:         "ban-nhap-ke-hoach-giao-luu-the-thao-61-nam",
			Sapo:         "Dự kiến tổ chức giải bóng chuyền, cầu lông và kéo co giữa các cơ quan, đơn vị.",
			Content:      "<p>Nội dung đang được tổng hợp và hoàn thiện lịch thi đấu chi tiết.</p>",
			ThumbnailURL: "",
			CategoryID:   1,
			CategoryName: "Tin tức Quân khu & Sư đoàn",
			CategorySlug: "tin-tuc-quan-khu-su-doan",
			AuthorID:     3,
			AuthorName:   "Thượng úy Trần Hoàng Nam",
			Status:       models.StatusDraft,
			ViewCount:    0,
			PublishedAt:  now,
		},
		{
			Title:        "Ghi nhận không khí tăng gia sản xuất vụ Đông Xuân tại Tiểu đoàn 17",
			Slug:         "ghi-nhan-tang-gia-san-xuat-tieu-doan-17",
			Sapo:         "Cán bộ, chiến sĩ Tiểu đoàn 17 tích cực chăm sóc vườn rau sạch bảo đảm nguồn thực phẩm tại chỗ.",
			Content:      "<p>Vườn tăng gia của Tiểu đoàn 17 đạt năng suất cao, góp phần cải thiện đời sống bộ đội.</p>",
			ThumbnailURL: "",
			CategoryID:   1,
			CategoryName: "Tin tức Quân khu & Sư đoàn",
			CategorySlug: "tin-tuc-quan-khu-su-doan",
			AuthorID:     3,
			AuthorName:   "Thượng úy Trần Hoàng Nam",
			Status:       models.StatusRejected,
			RejectReason: "Đề nghị bổ sung thêm số liệu cụ thể về sản lượng rau xanh và chú thích ảnh rõ ràng hơn.",
			ViewCount:    0,
			PublishedAt:  now,
		},
	}

	if err := db.Create(&articles).Error; err != nil {
		return err
	}
	log.Printf("[SEED] Seeded %d initial articles (published, notices, pending, draft, rejected).\n", len(articles))
	return nil
}

func seedMediaItems(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.MediaItem{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	items := []models.MediaItem{
		{Title: "Phóng sự: Diễn tập chiến thuật vòng tổng hợp có bắn đạn thật tại Trung đoàn 271", MediaType: "video", ThumbnailURL: "/hvlk.jpg", MediaURL: "#", Description: "Ghi nhận khí thế huấn luyện và thực hành bắn đạn thật tại thao trường Sư đoàn 5.", Duration: "06:45", SortOrder: 1, IsActive: true},
		{Title: "Phóng sự ảnh: Tuổi trẻ Sư đoàn 5 rèn chí, luyện tài trên thao trường", MediaType: "photo", ThumbnailURL: "/thg.jpg", MediaURL: "#", Description: "Những khoảnh khắc ấn tượng về tinh thần xung kích của cán bộ, chiến sĩ trẻ.", Duration: "18 ảnh", SortOrder: 2, IsActive: true},
		{Title: "Infographic: Mục tiêu xây dựng đơn vị vững mạnh toàn diện Mẫu mực, tiêu biểu", MediaType: "infographic", ThumbnailURL: "/hvlk.jpg", MediaURL: "#", Description: "Tổng hợp các chỉ tiêu trọng tâm năm 2026–2027.", Duration: "Infographic", SortOrder: 3, IsActive: true},
		{Title: "Podcast: Sáng mãi truyền thống 61 năm Sư đoàn Bộ binh 5 Anh hùng", MediaType: "podcast", ThumbnailURL: "/thg.jpg", MediaURL: "#", Description: "Câu chuyện truyền thống vẻ vang của các thế hệ cán bộ, chiến sĩ Sư đoàn 5.", Duration: "12:20", SortOrder: 4, IsActive: true},
	}

	if err := db.Create(&items).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded 4 default multimedia items.")
	return nil
}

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

func seedVisitorStats(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.VisitorStat{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	now := time.Now()
	baseVisits := []int64{1120, 1245, 1490, 1380, 1560, 1620, 1410, 1290, 1680, 1790, 1920, 1840, 2050, 2180}
	stats := make([]models.VisitorStat, 0, len(baseVisits))
	for i, v := range baseVisits {
		day := now.AddDate(0, 0, -(len(baseVisits) - 1 - i))
		stats = append(stats, models.VisitorStat{
			StatDate:  day.Format("2006-01-02"),
			Visits:    v,
			PageViews: v * 3,
		})
	}

	if err := db.Create(&stats).Error; err != nil {
		return err
	}
	log.Println("[SEED] Seeded 14 days of initial visitor statistics.")
	return nil
}
