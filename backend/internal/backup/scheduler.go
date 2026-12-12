package backup

import (
	"archive/zip"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"

	"portal-su-doan/backend/internal/config"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// Scheduler manages automatic monthly backups and quarterly/yearly consolidation.
type Scheduler struct {
	DB        *gorm.DB
	Cfg       *config.Config
	BackupDir string
	mu        sync.Mutex
}

func NewScheduler(db *gorm.DB, cfg *config.Config) *Scheduler {
	return &Scheduler{
		DB:        db,
		Cfg:       cfg,
		BackupDir: "./backups",
	}
}

// Start launches the background goroutine that checks once on startup and every 12 hours.
func (s *Scheduler) Start() {
	for _, sub := range []string{"monthly", "quarterly", "yearly"} {
		_ = os.MkdirAll(filepath.Join(s.BackupDir, sub), 0o755)
	}

	go func() {
		// Initial check shortly after startup
		time.Sleep(10 * time.Second)
		s.RunCycle(false)

		ticker := time.NewTicker(12 * time.Hour)
		defer ticker.Stop()
		for range ticker.C {
			s.RunCycle(false)
		}
	}()
	log.Println("[BACKUP] Automatic monthly/quarterly/yearly backup scheduler started.")
}

// RunCycle creates the current month's backup if missing (or forced), then consolidates quarters & years.
func (s *Scheduler) RunCycle(force bool) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	now := time.Now()
	monthKey := now.Format("2006-01")
	monthlyPath := filepath.Join(s.BackupDir, "monthly", fmt.Sprintf("backup_%s.zip", monthKey))

	if force || !fileExists(monthlyPath) {
		if err := s.createMonthlyBackup(monthlyPath); err != nil {
			log.Printf("[BACKUP] Monthly backup failed (%s): %v\n", monthKey, err)
			return err
		}
		log.Printf("[BACKUP] Created monthly backup: %s\n", monthlyPath)
	}

	s.consolidateQuarters()
	s.consolidateYears()
	return nil
}

func (s *Scheduler) createMonthlyBackup(destZip string) error {
	tmpZip := destZip + ".tmp"
	f, err := os.Create(tmpZip)
	if err != nil {
		return err
	}
	zw := zip.NewWriter(f)

	// 1. Export full database snapshot as JSON
	snapshot := s.exportDatabaseSnapshot()
	jsonBytes, err := json.MarshalIndent(snapshot, "", "  ")
	if err != nil {
		_ = zw.Close()
		_ = f.Close()
		_ = os.Remove(tmpZip)
		return err
	}
	w, err := zw.Create("database_snapshot.json")
	if err != nil {
		_ = zw.Close()
		_ = f.Close()
		_ = os.Remove(tmpZip)
		return err
	}
	if _, err := w.Write(jsonBytes); err != nil {
		_ = zw.Close()
		_ = f.Close()
		_ = os.Remove(tmpZip)
		return err
	}

	// 2. Include all uploaded files from UploadDir
	if _, statErr := os.Stat(s.Cfg.UploadDir); statErr == nil {
		_ = filepath.Walk(s.Cfg.UploadDir, func(path string, info os.FileInfo, walkErr error) error {
			if walkErr != nil || info == nil || info.IsDir() {
				return nil
			}
			rel, err := filepath.Rel(s.Cfg.UploadDir, path)
			if err != nil {
				return nil
			}
			zipPath := filepath.ToSlash(filepath.Join("uploads", rel))
			entry, err := zw.Create(zipPath)
			if err != nil {
				return nil
			}
			src, err := os.Open(path)
			if err != nil {
				return nil
			}
			buf := make([]byte, 1<<20)
			_, _ = io.CopyBuffer(entry, src, buf)
			_ = src.Close()
			return nil
		})
	}

	if err := zw.Close(); err != nil {
		_ = f.Close()
		_ = os.Remove(tmpZip)
		return err
	}
	_ = f.Close()
	return os.Rename(tmpZip, destZip)
}

func (s *Scheduler) exportDatabaseSnapshot() map[string]any {
	var users []models.User
	var settings []models.SiteSetting
	var menus []models.MenuItem
	var categories []models.Category
	var links []models.InternalLink
	var histories []models.UnitHistory
	var articles []models.Article
	var media []models.MediaItem
	var stats []models.VisitorStat
	var archive []models.ArchiveItem

	s.DB.Find(&users)
	s.DB.Find(&settings)
	s.DB.Find(&menus)
	s.DB.Find(&categories)
	s.DB.Find(&links)
	s.DB.Find(&histories)
	s.DB.Find(&articles)
	s.DB.Find(&media)
	s.DB.Find(&stats)
	s.DB.Find(&archive)

	return map[string]any{
		"exported_at":    time.Now().Format(time.RFC3339),
		"users":          users,
		"site_settings":  settings,
		"menu_items":     menus,
		"categories":     categories,
		"internal_links": links,
		"unit_histories": histories,
		"articles":       articles,
		"media_items":    media,
		"visitor_stats":  stats,
		"archive_items":  archive,
	}
}

// consolidateQuarters checks if all 3 monthly backups for a quarter exist; if so, merges them into 1 quarterly zip and deletes the 3 monthly zips.
func (s *Scheduler) consolidateQuarters() {
	monthlyDir := filepath.Join(s.BackupDir, "monthly")
	entries, err := os.ReadDir(monthlyDir)
	if err != nil {
		return
	}

	// Map "YYYY-Q{1..4}" -> list of existing monthly file paths
	quarterMap := make(map[string][]string)
	for _, e := range entries {
		if e.IsDir() || !strings.HasPrefix(e.Name(), "backup_") || !strings.HasSuffix(e.Name(), ".zip") {
			continue
		}
		// backup_2026-01.zip
		core := strings.TrimSuffix(strings.TrimPrefix(e.Name(), "backup_"), ".zip")
		parts := strings.Split(core, "-")
		if len(parts) != 2 {
			continue
		}
		year := parts[0]
		var q int
		switch parts[1] {
		case "01", "02", "03":
			q = 1
		case "04", "05", "06":
			q = 2
		case "07", "08", "09":
			q = 3
		case "10", "11", "12":
			q = 4
		default:
			continue
		}
		qKey := fmt.Sprintf("%s-Q%d", year, q)
		quarterMap[qKey] = append(quarterMap[qKey], filepath.Join(monthlyDir, e.Name()))
	}

	for qKey, files := range quarterMap {
		if len(files) < 3 {
			continue
		}
		sort.Strings(files)
		qPath := filepath.Join(s.BackupDir, "quarterly", fmt.Sprintf("backup_%s.zip", qKey))
		if err := bundleZips(files, qPath); err != nil {
			log.Printf("[BACKUP] Failed to consolidate quarter %s: %v\n", qKey, err)
			continue
		}
		for _, f := range files {
			_ = os.Remove(f)
		}
		log.Printf("[BACKUP] Consolidated 3 monthly backups into quarterly archive %s and removed monthly files.\n", qPath)
	}
}

// consolidateYears checks if all 4 quarterly backups for a year exist; if so, merges them into 1 yearly zip and deletes the 4 quarterly zips.
func (s *Scheduler) consolidateYears() {
	qDir := filepath.Join(s.BackupDir, "quarterly")
	entries, err := os.ReadDir(qDir)
	if err != nil {
		return
	}

	yearMap := make(map[string][]string)
	for _, e := range entries {
		if e.IsDir() || !strings.HasPrefix(e.Name(), "backup_") || !strings.HasSuffix(e.Name(), ".zip") {
			continue
		}
		// backup_2026-Q1.zip
		core := strings.TrimSuffix(strings.TrimPrefix(e.Name(), "backup_"), ".zip")
		parts := strings.Split(core, "-Q")
		if len(parts) != 2 {
			continue
		}
		year := parts[0]
		yearMap[year] = append(yearMap[year], filepath.Join(qDir, e.Name()))
	}

	for year, files := range yearMap {
		if len(files) < 4 {
			continue
		}
		sort.Strings(files)
		yPath := filepath.Join(s.BackupDir, "yearly", fmt.Sprintf("backup_%s.zip", year))
		if err := bundleZips(files, yPath); err != nil {
			log.Printf("[BACKUP] Failed to consolidate year %s: %v\n", year, err)
			continue
		}
		for _, f := range files {
			_ = os.Remove(f)
		}
		log.Printf("[BACKUP] Consolidated 4 quarterly backups into yearly archive %s and removed quarterly files.\n", yPath)
	}
}

func bundleZips(srcFiles []string, destZip string) error {
	tmpZip := destZip + ".tmp"
	out, err := os.Create(tmpZip)
	if err != nil {
		return err
	}
	zw := zip.NewWriter(out)
	buf := make([]byte, 1<<20)

	for _, srcPath := range srcFiles {
		entry, err := zw.Create(filepath.Base(srcPath))
		if err != nil {
			_ = zw.Close()
			_ = out.Close()
			_ = os.Remove(tmpZip)
			return err
		}
		in, err := os.Open(srcPath)
		if err != nil {
			_ = zw.Close()
			_ = out.Close()
			_ = os.Remove(tmpZip)
			return err
		}
		_, copyErr := io.CopyBuffer(entry, in, buf)
		_ = in.Close()
		if copyErr != nil {
			_ = zw.Close()
			_ = out.Close()
			_ = os.Remove(tmpZip)
			return copyErr
		}
	}

	if err := zw.Close(); err != nil {
		_ = out.Close()
		_ = os.Remove(tmpZip)
		return err
	}
	_ = out.Close()
	return os.Rename(tmpZip, destZip)
}

func fileExists(path string) bool {
	info, err := os.Stat(path)
	return err == nil && !info.IsDir()
}

type BackupFileInfo struct {
	Tier      string `json:"tier"`
	Name      string `json:"name"`
	Size      int64  `json:"size"`
	CreatedAt string `json:"created_at"`
}

// ListBackupsHandler returns all monthly, quarterly, and yearly backup archives (Admin only).
func (s *Scheduler) ListBackupsHandler(c *gin.Context) {
	result := make([]BackupFileInfo, 0)
	for _, tier := range []string{"monthly", "quarterly", "yearly"} {
		dir := filepath.Join(s.BackupDir, tier)
		entries, err := os.ReadDir(dir)
		if err != nil {
			continue
		}
		for _, e := range entries {
			if e.IsDir() || !strings.HasSuffix(e.Name(), ".zip") {
				continue
			}
			info, err := e.Info()
			if err != nil {
				continue
			}
			result = append(result, BackupFileInfo{
				Tier:      tier,
				Name:      e.Name(),
				Size:      info.Size(),
				CreatedAt: info.ModTime().Format(time.RFC3339),
			})
		}
	}
	c.JSON(http.StatusOK, gin.H{"backups": result})
}

// RunNowHandler triggers an immediate backup + consolidation cycle (Admin only).
func (s *Scheduler) RunNowHandler(c *gin.Context) {
	if err := s.RunCycle(true); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Sao lưu thất bại: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ok", "message": "Đã sao lưu dữ liệu thành công"})
}
