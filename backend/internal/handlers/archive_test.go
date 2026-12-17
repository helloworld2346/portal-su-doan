package handlers

import (
	"testing"

	"portal-su-doan/backend/internal/models"
)

func TestArchiveUploaderCanOnlyUploadToSharedFolders(t *testing.T) {
	handler := &ArchiveHandler{}
	uploader := &models.User{ID: 8, Role: models.RoleArchiveUploader}
	ownerID := uint(8)
	otherOwnerID := uint(9)
	sharedFolder := &models.ArchiveItem{IsFolder: true}
	ownPrivateFolder := &models.ArchiveItem{
		IsFolder:  true,
		IsPrivate: true,
		OwnerID:   &ownerID,
	}
	otherPrivateFolder := &models.ArchiveItem{
		IsFolder:  true,
		IsPrivate: true,
		OwnerID:   &otherOwnerID,
	}

	if !handler.canUploadToFolder(uploader, nil) {
		t.Fatal("archive uploader should be able to submit to shared root")
	}
	if !handler.canUploadToFolder(uploader, sharedFolder) {
		t.Fatal("archive uploader should be able to submit to an existing shared folder")
	}
	if handler.canUploadToFolder(uploader, ownPrivateFolder) {
		t.Fatal("archive uploader must not upload to private folders")
	}
	if handler.canUploadToFolder(uploader, otherPrivateFolder) {
		t.Fatal("archive uploader must not upload to another account's private folder")
	}
	if handler.canUploadToFolder(&models.User{Role: models.RoleEditor}, sharedFolder) {
		t.Fatal("editor must not upload new files")
	}
}

func TestArchiveUploaderCanReadOnlyOwnPendingSubmissions(t *testing.T) {
	handler := &ArchiveHandler{}
	uploader := &models.User{ID: 8, Role: models.RoleArchiveUploader}
	pendingOwn := &models.ArchiveItem{
		UploadedByID:   uploader.ID,
		ApprovalStatus: models.ArchiveApprovalPending,
	}
	pendingOther := &models.ArchiveItem{
		UploadedByID:   9,
		ApprovalStatus: models.ArchiveApprovalPending,
	}
	rejectedOwn := &models.ArchiveItem{
		UploadedByID:   uploader.ID,
		ApprovalStatus: models.ArchiveApprovalRejected,
	}

	if !handler.canReadItem(uploader, pendingOwn) {
		t.Fatal("uploader should be able to view their pending submission")
	}
	if handler.canReadItem(uploader, pendingOther) {
		t.Fatal("uploader must not view another account's pending submission")
	}
	if !handler.canReadItem(uploader, rejectedOwn) {
		t.Fatal("uploader should be able to view their rejected submission")
	}
	if handler.canReadItem(&models.User{Role: models.RoleEditor}, pendingOwn) {
		t.Fatal("editor must not view unapproved submissions")
	}
}
