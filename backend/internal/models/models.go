package models

import (
	"time"

	"gorm.io/datatypes"
)

// UserRole represents the 3-role RBAC hierarchy.
type UserRole string

const (
	RoleAdmin           UserRole = "admin"
	RoleEditor          UserRole = "editor"
	RoleContributor     UserRole = "contributor"
	RoleArchive         UserRole = "archive"
	RoleArchiveUploader UserRole = "archive_uploader"
)

type User struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Username     string    `gorm:"size:64;uniqueIndex;not null" json:"username"`
	PasswordHash string    `gorm:"size:255;not null" json:"-"`
	FullName     string    `gorm:"size:120;not null" json:"full_name"`
	Rank         string    `gorm:"size:64;default:''" json:"rank"`
	Position     string    `gorm:"size:160;default:''" json:"position"`
	Unit         string    `gorm:"size:160;default:''" json:"unit"`
	Phone        string    `gorm:"size:32;default:''" json:"phone"`
	AvatarURL    string    `gorm:"size:500;default:''" json:"avatar_url"`
	Role         UserRole  `gorm:"size:20;not null;default:'contributor'" json:"role"`
	IsActive     bool      `gorm:"not null;default:true" json:"is_active"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type MenuItem struct {
	ID         uint       `gorm:"primaryKey" json:"id"`
	ParentID   *uint      `gorm:"index" json:"parent_id"`
	Title      string     `gorm:"size:150;not null" json:"title"`
	TargetType string     `gorm:"size:20;not null;default:'category'" json:"target_type"` // category | page | url
	TargetSlug string     `gorm:"size:160;default:''" json:"target_slug"`
	URL        string     `gorm:"size:300;not null" json:"url"`
	SortOrder  int        `gorm:"not null;default:0" json:"sort_order"`
	IsActive   bool       `gorm:"not null;default:true" json:"is_active"`
	Children   []MenuItem `gorm:"-" json:"children,omitempty"`
	CreatedAt  time.Time  `json:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at"`
}

type Category struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Name        string    `gorm:"size:160;not null" json:"name"`
	Slug        string    `gorm:"size:180;uniqueIndex;not null" json:"slug"`
	Description string    `gorm:"size:500;default:''" json:"description"`
	ParentID    *uint     `gorm:"index" json:"parent_id"`
	SortOrder   int       `gorm:"not null;default:0" json:"sort_order"`
	ShowOnHome  bool      `gorm:"not null;default:true" json:"show_on_home"`
	HomeLayout  string    `gorm:"size:30;not null;default:'column'" json:"home_layout"` // column | featured_split
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type ArticleStatus string

const (
	StatusDraft     ArticleStatus = "draft"
	StatusPending   ArticleStatus = "pending"
	StatusPublished ArticleStatus = "published"
	StatusRejected  ArticleStatus = "rejected"
	StatusHidden    ArticleStatus = "hidden"
)

type Article struct {
	ID           uint          `gorm:"primaryKey" json:"id"`
	Title        string        `gorm:"size:320;not null" json:"title"`
	Slug         string        `gorm:"size:340;uniqueIndex;not null" json:"slug"`
	Sapo         string        `gorm:"type:text;default:''" json:"sapo"`
	Content      string        `gorm:"type:text;not null" json:"content"`
	ThumbnailURL string        `gorm:"size:500;default:''" json:"thumbnail_url"`
	CategoryID   uint          `gorm:"index;not null" json:"category_id"`
	CategoryName string        `gorm:"size:160;default:''" json:"category_name"`
	CategorySlug string        `gorm:"size:180;index;default:''" json:"category_slug"`
	AuthorID     uint          `gorm:"index;not null" json:"author_id"`
	AuthorName   string        `gorm:"size:140;default:''" json:"author_name"`
	Status       ArticleStatus `gorm:"size:20;index;not null;default:'draft'" json:"status"`
	RejectReason string        `gorm:"type:text;default:''" json:"reject_reason"`
	IsFeatured   bool          `gorm:"index;not null;default:false" json:"is_featured"`
	FeaturedRank int           `gorm:"not null;default:0" json:"featured_rank"`
	IsCommander  bool          `gorm:"not null;default:false" json:"is_commander"`
	IsNotice     bool          `gorm:"index;not null;default:false" json:"is_notice"`
	IsPage       bool          `gorm:"not null;default:false" json:"is_page"`
	ViewCount    int64         `gorm:"not null;default:0" json:"view_count"`
	PublishedAt  time.Time     `gorm:"index" json:"published_at"`
	CreatedAt    time.Time     `json:"created_at"`
	UpdatedAt    time.Time     `json:"updated_at"`
}

type MediaItem struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	Title        string         `gorm:"size:300;not null" json:"title"`
	MediaType    string         `gorm:"size:20;index;not null;default:'video'" json:"media_type"` // video | photo | infographic | podcast
	ThumbnailURL string         `gorm:"size:500;default:''" json:"thumbnail_url"`
	GalleryURLs  datatypes.JSON `gorm:"type:jsonb;not null;default:'[]'" json:"gallery_urls"`
	MediaURL     string         `gorm:"size:500;default:''" json:"media_url"`
	Description  string         `gorm:"type:text;default:''" json:"description"`
	Duration     string         `gorm:"size:40;default:''" json:"duration"`
	SortOrder    int            `gorm:"not null;default:0" json:"sort_order"`
	IsActive     bool           `gorm:"not null;default:true" json:"is_active"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
}

type InternalLink struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Title     string    `gorm:"size:180;not null" json:"title"`
	IPAddress string    `gorm:"size:80;default:''" json:"ip_address"`
	URL       string    `gorm:"size:500;not null" json:"url"`
	UnitGroup string    `gorm:"size:120;default:''" json:"unit_group"`
	SortOrder int       `gorm:"not null;default:0" json:"sort_order"`
	IsActive  bool      `gorm:"not null;default:true" json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type UnitHistory struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	Slug        string         `gorm:"size:160;uniqueIndex;not null" json:"slug"`
	ShortLabel  string         `gorm:"size:120;not null" json:"short_label"`
	Name        string         `gorm:"size:240;not null" json:"name"`
	FoundedDate string         `gorm:"size:60;default:''" json:"founded_date"`
	HonorBadge  string         `gorm:"size:240;default:''" json:"honor_badge"`
	Tradition   string         `gorm:"type:text;default:''" json:"tradition"`
	Summary     string         `gorm:"type:text;default:''" json:"summary"`
	HeroImage   string         `gorm:"size:500;default:''" json:"hero_image"`
	Stats       datatypes.JSON `gorm:"type:jsonb;not null;default:'[]'" json:"stats"`
	Timeline    datatypes.JSON `gorm:"type:jsonb;not null;default:'[]'" json:"timeline"`
	Gallery     datatypes.JSON `gorm:"type:jsonb;not null;default:'[]'" json:"gallery"`
	Highlights  datatypes.JSON `gorm:"type:jsonb;not null;default:'[]'" json:"highlights"`
	SortOrder   int            `gorm:"not null;default:0" json:"sort_order"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
}

// SiteSetting stores global singleton portal configuration (ID = 1).
type SiteSetting struct {
	ID              uint           `gorm:"primaryKey" json:"id"`
	SiteTitle       string         `gorm:"size:240;not null" json:"site_title"`
	UnitName        string         `gorm:"size:160;not null" json:"unit_name"`
	UnitSubname     string         `gorm:"size:160;default:''" json:"unit_subname"`
	Slogan          string         `gorm:"type:text;default:''" json:"slogan"`
	CommanderName   string         `gorm:"size:160;default:''" json:"commander_name"`
	CommanderTitle  string         `gorm:"size:160;default:''" json:"commander_title"`
	CommanderAvatar string         `gorm:"size:500;default:''" json:"commander_avatar"`
	Commanders      datatypes.JSON `gorm:"type:jsonb;not null;default:'[]'" json:"commanders"`
	OrgStructure    datatypes.JSON `gorm:"type:jsonb;not null;default:'{}'" json:"org_structure"`
	Banners         datatypes.JSON `gorm:"type:jsonb;not null;default:'{}'" json:"banners"`
	FooterAddress   string         `gorm:"size:300;default:''" json:"footer_address"`
	FooterPhone     string         `gorm:"size:200;default:''" json:"footer_phone"`
	FooterEditor    string         `gorm:"size:240;default:''" json:"footer_editor"`
	UpdatedAt       time.Time      `json:"updated_at"`
}

// VisitorStat stores daily hit counts for Portal analytics & Recharts dashboard.
type VisitorStat struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	StatDate  string    `gorm:"size:10;uniqueIndex;not null" json:"stat_date"` // YYYY-MM-DD
	Visits    int64     `gorm:"not null;default:0" json:"visits"`
	PageViews int64     `gorm:"not null;default:0" json:"page_views"`
	UpdatedAt time.Time `json:"updated_at"`
}

// AuditLog tracks administrative and editorial actions for security & accountability.
type AuditLog struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	UserID     uint      `gorm:"index;not null" json:"user_id"`
	Username   string    `gorm:"size:64;index;not null" json:"username"`
	UserName   string    `gorm:"size:140;not null" json:"user_name"`
	UserRole   string    `gorm:"size:20;not null" json:"user_role"`
	Action     string    `gorm:"size:40;index;not null" json:"action"`   // login | create | update | delete | submit | publish | reject | reset_password | upload
	Resource   string    `gorm:"size:40;index;not null" json:"resource"` // auth | user | article | media | menu | link | category | settings | history | file
	ResourceID string    `gorm:"size:80;default:''" json:"resource_id"`
	Detail     string    `gorm:"type:text;default:''" json:"detail"`
	IPAddress  string    `gorm:"size:64;default:''" json:"ip_address"`
	CreatedAt  time.Time `gorm:"index" json:"created_at"`
}
