package config

import (
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

// AllowedUploadCategories defines the strict allowlist of image/media subdirectories
// under UPLOAD_DIR: ./uploads/<category>/YYYY/MM/<uuid>.<ext>
var AllowedUploadCategories = map[string]bool{
	"articles":  true,
	"banners":   true,
	"portraits": true,
	"logos":     true,
	"history":   true,
	"media":     true,
	"avatars":   true,
	"general":   true,
}

type Config struct {
	AppEnv         string
	Port           string
	DatabaseURL    string
	JWTSecret      string
	JWTExpireHours int
	UploadDir      string
	MaxUploadMB    int64
	CORSOrigins    []string
}

func Load() *Config {
	// Load .env from current working directory and/or next to the executable
	// (essential when running as a Windows Service where CWD defaults to System32).
	_ = godotenv.Load()
	if exePath, err := os.Executable(); err == nil {
		exeEnv := filepath.Join(filepath.Dir(exePath), ".env")
		_ = godotenv.Load(exeEnv)
	}

	expireHours, err := strconv.Atoi(getEnv("JWT_EXPIRE_HOURS", "24"))
	if err != nil || expireHours <= 0 {
		expireHours = 24
	}

	maxUploadMB, err := strconv.ParseInt(getEnv("MAX_UPLOAD_MB", "20"), 10, 64)
	if err != nil || maxUploadMB <= 0 {
		maxUploadMB = 20
	}

	rawOrigins := getEnv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
	var origins []string
	for _, o := range strings.Split(rawOrigins, ",") {
		trimmed := strings.TrimSpace(o)
		if trimmed != "" {
			origins = append(origins, trimmed)
		}
	}

	return &Config{
		AppEnv:         getEnv("APP_ENV", "development"),
		Port:           getEnv("PORT", "8080"),
		DatabaseURL:    getEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/portal_su_doan?sslmode=disable"),
		JWTSecret:      getEnv("JWT_SECRET", "dev-only-jwt-secret-change-in-production"),
		JWTExpireHours: expireHours,
		UploadDir:      getEnv("UPLOAD_DIR", "./uploads"),
		MaxUploadMB:    maxUploadMB,
		CORSOrigins:    origins,
	}
}

func getEnv(key, fallback string) string {
	if val, ok := os.LookupEnv(key); ok && strings.TrimSpace(val) != "" {
		return strings.TrimSpace(val)
	}
	return fallback
}
