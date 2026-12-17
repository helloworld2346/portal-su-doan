package main

import (
	"log"
	"net/http"
	"os"
	"strings"

	"portal-su-doan/backend/internal/backup"
	"portal-su-doan/backend/internal/config"
	"portal-su-doan/backend/internal/database"
	"portal-su-doan/backend/internal/handlers"
	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"
	"portal-su-doan/backend/web"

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

	// Start automatic monthly -> quarterly (3 months) -> yearly (4 quarters) backup scheduler
	backupScheduler := backup.NewScheduler(db, cfg)
	backupScheduler.Start()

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
	archiveHandler := handlers.NewArchiveHandler(db, cfg)
	ttsHandler := handlers.NewTTSHandler(db, cfg)
	pub := api.Group("/public")
	{
		pub.GET("/home", publicHandler.GetHome)
		pub.GET("/menus", publicHandler.GetMenus)
		pub.GET("/settings", publicHandler.GetSettings)
		pub.GET("/internal-links", publicHandler.GetInternalLinks)
		pub.GET("/categories", publicHandler.GetCategories)
		pub.GET("/categories/:slug", publicHandler.GetCategoryArticles)
		pub.GET("/articles/:slug", publicHandler.GetArticleBySlug)
		pub.GET("/articles/:slug/audio", ttsHandler.GetArticleAudio)
		pub.GET("/tts/status", ttsHandler.GetStatus)
		pub.GET("/search", publicHandler.SearchArticles)
		pub.GET("/unit-histories", publicHandler.GetUnitHistories)
		pub.GET("/unit-histories/:slug", publicHandler.GetUnitHistoryBySlug)
		pub.POST("/stats/hit", publicHandler.RecordVisitHit)
		pub.GET("/stats/summary", publicHandler.GetStatsSummary)

		// Online Archive Explorer (Public browse + OptionalAuth for Private Unit Folders)
		archiveRead := pub.Group("/archive")
		archiveRead.Use(middleware.OptionalAuth(db, cfg.JWTSecret))
		{
			archiveRead.GET("/tree", archiveHandler.GetTree)
			archiveRead.GET("/items", archiveHandler.ListItems)
			archiveRead.GET("/items/:id/download", archiveHandler.DownloadItem)
			archiveRead.GET("/items/:id/preview", archiveHandler.PreviewItem)
		}
	}

	// Auth & Personal Profile API (BE Phase 3)
	authHandler := handlers.NewAuthHandler(db, cfg)
	authGroup := api.Group("/auth")
	{
		authGroup.POST("/login", authHandler.Login)
		authProtected := authGroup.Group("")
		authProtected.Use(middleware.RequireAuth(db, cfg.JWTSecret))
		{
			authProtected.GET("/me", authHandler.Me)
			authProtected.PUT("/profile", authHandler.UpdateProfile)
			authProtected.PUT("/password", authHandler.ChangePassword)
		}
	}

	// Protected CMS API (RBAC 3 Roles)
	cms := api.Group("/cms")
	cms.Use(middleware.RequireAuth(db, cfg.JWTSecret))
	{
		// Categorized Disk Upload & Articles (Admin, Editor, Contributor — archive-only accounts blocked)
		newsGroup := cms.Group("")
		newsGroup.Use(middleware.RequireRoles(models.RoleAdmin, models.RoleEditor, models.RoleContributor))
		{
			uploadHandler := handlers.NewUploadHandler(cfg)
			newsGroup.POST("/upload", uploadHandler.Upload)

			articleHandler := handlers.NewCmsArticleHandler(db)
			newsGroup.GET("/articles", articleHandler.List)
			newsGroup.POST("/articles", articleHandler.Create)
			newsGroup.PUT("/articles/:id", articleHandler.Update)
			newsGroup.DELETE("/articles/:id", articleHandler.Delete)
			newsGroup.POST("/articles/:id/submit", articleHandler.Submit)
			newsGroup.POST("/articles/:id/publish", middleware.RequireRoles(models.RoleAdmin, models.RoleEditor), articleHandler.Publish)
			newsGroup.POST("/articles/:id/reject", middleware.RequireRoles(models.RoleAdmin, models.RoleEditor), articleHandler.Reject)
			newsGroup.POST("/articles/:id/hide", middleware.RequireRoles(models.RoleAdmin, models.RoleEditor), articleHandler.Hide)
		}

		// Online Archive Write Management (Admin, Editor, and Archive unit accounts — handler enforces private/public ownership)
		archiveWrite := cms.Group("/archive")
		archiveWrite.Use(middleware.RequireRoles(
			models.RoleAdmin,
			models.RoleEditor,
			models.RoleArchive,
			models.RoleArchiveUploader,
		))
		{
			archiveWrite.POST("/folders", archiveHandler.CreateFolder)
			archiveWrite.POST("/upload", archiveHandler.UploadFiles)
			archiveWrite.POST("/upload/init", archiveHandler.InitChunkUpload)
			archiveWrite.POST("/upload/chunk", archiveHandler.UploadChunk)
			archiveWrite.POST("/upload/complete", archiveHandler.CompleteChunkUpload)
			archiveWrite.DELETE("/upload/:upload_id", archiveHandler.CancelChunkUpload)
			archiveWrite.GET("/pending", middleware.RequireRoles(models.RoleAdmin), archiveHandler.ListPendingUploads)
			archiveWrite.POST("/items/:id/review", middleware.RequireRoles(models.RoleAdmin), archiveHandler.ReviewUpload)
			archiveWrite.PUT("/items/:id", archiveHandler.RenameItem)
			archiveWrite.POST("/items/:id/move", archiveHandler.MoveItem)
			archiveWrite.POST("/items/:id/copy", archiveHandler.CopyItem)
			archiveWrite.DELETE("/items/:id", archiveHandler.DeleteItem)
		}

		// Resource Handlers (Media, Menus, Internal Links, Categories, Settings, Unit Histories)
		resHandler := handlers.NewCmsResourceHandler(db)

		// Admin + Editor: Media, Settings (Marquee, Commanders, OrgStructure, Banners), Unit Histories
		editorGroup := cms.Group("")
		editorGroup.Use(middleware.RequireRoles(models.RoleAdmin, models.RoleEditor))
		{
			editorGroup.GET("/media", resHandler.ListMedia)
			editorGroup.POST("/media", resHandler.CreateMedia)
			editorGroup.PUT("/media/:id", resHandler.UpdateMedia)
			editorGroup.DELETE("/media/:id", resHandler.DeleteMedia)

			editorGroup.GET("/settings", resHandler.GetSettings)
			editorGroup.PUT("/settings", resHandler.UpdateSettings)

			editorGroup.GET("/unit-histories", resHandler.ListUnitHistories)
			editorGroup.PUT("/unit-histories/:slug", resHandler.UpdateUnitHistory)
		}

		// Admin-only: Users, Menus 2-level, Internal Links, Categories
		adminGroup := cms.Group("")
		adminGroup.Use(middleware.RequireRoles(models.RoleAdmin))
		{
			userHandler := handlers.NewUserHandler(db)
			adminGroup.GET("/users", userHandler.List)
			adminGroup.POST("/users", userHandler.Create)
			adminGroup.PUT("/users/:id", userHandler.Update)
			adminGroup.DELETE("/users/:id", userHandler.Delete)
			adminGroup.POST("/users/:id/reset-password", userHandler.ResetPassword)

			adminGroup.GET("/menus", resHandler.ListMenus)
			adminGroup.POST("/menus", resHandler.CreateMenu)
			adminGroup.PUT("/menus/:id", resHandler.UpdateMenu)
			adminGroup.DELETE("/menus/:id", resHandler.DeleteMenu)

			adminGroup.GET("/internal-links", resHandler.ListLinks)
			adminGroup.POST("/internal-links", resHandler.CreateLink)
			adminGroup.PUT("/internal-links/:id", resHandler.UpdateLink)
			adminGroup.DELETE("/internal-links/:id", resHandler.DeleteLink)

			adminGroup.GET("/categories", resHandler.ListCategories)
			adminGroup.POST("/categories", resHandler.CreateCategory)
			adminGroup.PUT("/categories/:id", resHandler.UpdateCategory)
			adminGroup.DELETE("/categories/:id", resHandler.DeleteCategory)

			auditHandler := handlers.NewAuditHandler(db)
			adminGroup.GET("/audit-logs", auditHandler.List)

			adminGroup.GET("/backups", backupScheduler.ListBackupsHandler)
			adminGroup.POST("/backups/run", backupScheduler.RunNowHandler)
		}
	}

	// Serve embedded React/Vite frontend with SPA fallback
	web.RegisterSPA(r)

	addr := ":" + cfg.Port
	log.Printf("[SERVER] Portal Su Doan 5 Backend listening on http://localhost%s (env=%s)\n", addr, cfg.AppEnv)
	if err := r.Run(addr); err != nil {
		log.Fatalf("[SERVER] Failed to start: %v", err)
	}
}
