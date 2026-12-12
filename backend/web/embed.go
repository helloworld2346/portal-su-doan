package web

import (
	"embed"
	"io/fs"
	"net/http"
	"path"
	"strings"

	"github.com/gin-gonic/gin"
)

//go:embed all:dist
var embeddedDist embed.FS

// RegisterSPA serves the embedded React/Vite frontend and handles SPA client-side routing fallback.
func RegisterSPA(r *gin.Engine) {
	subFS, err := fs.Sub(embeddedDist, "dist")
	if err != nil {
		return
	}
	fileServer := http.FileServer(http.FS(subFS))

	r.NoRoute(func(c *gin.Context) {
		reqPath := c.Request.URL.Path

		// Never intercept API or local disk uploads
		if strings.HasPrefix(reqPath, "/api") || strings.HasPrefix(reqPath, "/uploads") {
			c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tài nguyên"})
			return
		}

		if c.Request.Method != http.MethodGet && c.Request.Method != http.MethodHead {
			c.Status(http.StatusMethodNotAllowed)
			return
		}

		cleanPath := strings.TrimPrefix(path.Clean(reqPath), "/")
		if cleanPath != "" && cleanPath != "." {
			if info, statErr := fs.Stat(subFS, cleanPath); statErr == nil && !info.IsDir() {
				fileServer.ServeHTTP(c.Writer, c.Request)
				return
			}
		}

		// SPA fallback: serve index.html for React Router routes
		indexBytes, readErr := fs.ReadFile(subFS, "index.html")
		if readErr != nil {
			c.String(http.StatusInternalServerError, "Frontend chưa được nhúng (missing index.html)")
			return
		}
		c.Data(http.StatusOK, "text/html; charset=utf-8", indexBytes)
	})
}
