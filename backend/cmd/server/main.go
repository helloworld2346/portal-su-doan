package main

import (
	"log"
	"net/http"
	"os"
	"strings"

	"portal-su-doan/backend/internal/config"
	"portal-su-doan/backend/internal/database"
	"portal-su-doan/backend/internal/handlers"

	"github.com/gin-gonic/gin"
)

func corsMiddleware(allowedOrigins []string) gin.HandlerFunc {
	allowAll := false
	originSet := make(map[string]bool)
	for _, o := range allowedOrigins {
		if o == "*" {
			allowAll = true
		}
		originSet[strings.TrimRight(o, "/")] = true
	}

	return func(c *gin.Context) {
		origin := strings.TrimRight(c.GetHeader("Origin"), "/")
		if allowAll {
			c.Header("Access-Control-Allow-Origin", "*")
		} else if origin != "" && originSet[origin] {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Vary", "Origin")
		}
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Authorization, Accept")
		c.Header("Access-Control-Allow-Credentials", "true")

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func main() {
	cfg := config.Load()

	if cfg.AppEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Ensure upload directory exists on disk
	if err := os.MkdirAll(cfg.UploadDir, 0o755); err != nil {
		log.Fatalf("[INIT] Failed to create upload directory %s: %v", cfg.UploadDir, err)
	}

	// Connect to PostgreSQL, run AutoMigrate & AutoSeed
	db, err := database.Connect(cfg.DatabaseURL, cfg.AppEnv == "production")
	if err != nil {
		log.Fatalf("[DB] Fatal connection error: %v", err)
	}
	if err := database.AutoMigrate(db); err != nil {
		log.Fatalf("[DB] Fatal migration error: %v", err)
	}
	if err := database.SeedAll(db); err != nil {
		log.Fatalf("[DB] Fatal seed error: %v", err)
	}

	r := gin.Default()
	r.Use(corsMiddleware(cfg.CORSOrigins))

	// Serve uploaded media files directly from local disk (/uploads/<category>/YYYY/MM/<uuid>.<ext>)
	r.Static("/uploads", cfg.UploadDir)

	// API routes
	api := r.Group("/api")
	healthHandler := handlers.NewHealthHandler(db)
	api.GET("/health", healthHandler.Health)

	// Public Portal API (BE Phase 2)
	publicHandler := handlers.NewPublicHandler(db)
	pub := api.Group("/public")
	{
		pub.GET("/home", publicHandler.GetHome)
		pub.GET("/menus", publicHandler.GetMenus)
		pub.GET("/settings", publicHandler.GetSettings)
		pub.GET("/internal-links", publicHandler.GetInternalLinks)
		pub.GET("/categories", publicHandler.GetCategories)
		pub.GET("/categories/:slug", publicHandler.GetCategoryArticles)
		pub.GET("/articles/:slug", publicHandler.GetArticleBySlug)
		pub.GET("/search", publicHandler.SearchArticles)
		pub.GET("/unit-histories", publicHandler.GetUnitHistories)
		pub.GET("/unit-histories/:slug", publicHandler.GetUnitHistoryBySlug)
		pub.POST("/stats/hit", publicHandler.RecordVisitHit)
		pub.GET("/stats/summary", publicHandler.GetStatsSummary)
	}

	addr := ":" + cfg.Port
	log.Printf("[SERVER] Portal Su Doan 5 Backend listening on http://localhost%s (env=%s)\n", addr, cfg.AppEnv)
	if err := r.Run(addr); err != nil {
		log.Fatalf("[SERVER] Failed to start: %v", err)
	}
}
