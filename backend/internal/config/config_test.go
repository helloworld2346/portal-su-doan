package config

import "testing"

func TestLoadDefaults(t *testing.T) {
	cfg := Load()
	if cfg.Port == "" {
		t.Fatal("expected non-empty default Port")
	}
	if cfg.UploadDir == "" {
		t.Fatal("expected non-empty default UploadDir")
	}
	if cfg.MaxUploadMB <= 0 {
		t.Fatalf("expected positive MaxUploadMB, got %d", cfg.MaxUploadMB)
	}
}

func TestAllowedUploadCategories(t *testing.T) {
	required := []string{"articles", "banners", "portraits", "logos", "history", "media", "avatars"}
	for _, cat := range required {
		if !AllowedUploadCategories[cat] {
			t.Errorf("expected upload category %q to be allowed", cat)
		}
	}
	if AllowedUploadCategories["../etc"] {
		t.Error("path traversal category must not be allowed")
	}
}
