package database

import (
	"fmt"
	"log"
	"time"

	"portal-su-doan/backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// Connect opens the PostgreSQL connection pool and verifies connectivity.
func Connect(dsn string, isProd bool) (*gorm.DB, error) {
	logLevel := logger.Info
	if isProd {
		logLevel = logger.Warn
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logLevel),
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to PostgreSQL: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("failed to get underlying sql.DB: %w", err)
	}

	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetMaxOpenConns(50)
	sqlDB.SetConnMaxLifetime(30 * time.Minute)

	if err := sqlDB.Ping(); err != nil {
		return nil, fmt.Errorf("PostgreSQL ping failed: %w", err)
	}

	log.Println("[DB] Connected to PostgreSQL successfully.")
	return db, nil
}

// AutoMigrate creates or updates all Portal & CMS tables cleanly.
func AutoMigrate(db *gorm.DB) error {
	log.Println("[DB] Running AutoMigrate...")
	err := db.AutoMigrate(
		&models.User{},
		&models.MenuItem{},
		&models.Category{},
		&models.Article{},
		&models.MediaItem{},
		&models.InternalLink{},
		&models.UnitHistory{},
		&models.SiteSetting{},
		&models.VisitorStat{},
		&models.AuditLog{},
		&models.ArchiveItem{},
	)
	if err != nil {
		return fmt.Errorf("AutoMigrate failed: %w", err)
	}
	log.Println("[DB] AutoMigrate completed.")
	return nil
}
