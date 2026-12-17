package models

import "time"

const (
	ArchiveApprovalApproved = "approved"
	ArchiveApprovalPending  = "pending"
	ArchiveApprovalRejected = "rejected"
)

// ArchiveItem represents a folder or uploaded file in the online archive ("Kho lưu trữ trực tuyến").
type ArchiveItem struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	ParentID       *uint     `gorm:"index" json:"parent_id"`
	Name           string    `gorm:"size:260;not null" json:"name"`
	IsFolder       bool      `gorm:"not null;default:false;index" json:"is_folder"`
	FileURL        string    `gorm:"size:500;default:''" json:"file_url"`
	FilePath       string    `gorm:"size:500;default:''" json:"-"`
	MimeType       string    `gorm:"size:120;default:''" json:"mime_type"`
	FileSize       int64     `gorm:"not null;default:0" json:"file_size"`
	DownloadCount  int64     `gorm:"not null;default:0" json:"download_count"`
	UploadedByID   uint      `gorm:"not null;default:0" json:"uploaded_by_id"`
	UploadedByName string    `gorm:"size:140;default:''" json:"uploaded_by_name"`
	ApprovalStatus string    `gorm:"size:20;not null;default:'approved';index" json:"approval_status"`
	IsPrivate      bool      `gorm:"not null;default:false;index" json:"is_private"`
	OwnerID        *uint     `gorm:"index" json:"owner_id"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}
