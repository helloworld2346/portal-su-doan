package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
)

func TestGenerateAndParseToken(t *testing.T) {
	secret := "unit-test-secret-key"
	user := &models.User{
		ID:       42,
		Username: "admin",
		Role:     models.RoleAdmin,
	}

	tok, err := GenerateToken(user, secret, 2)
	if err != nil {
		t.Fatalf("GenerateToken failed: %v", err)
	}

	claims, err := ParseToken(tok, secret)
	if err != nil {
		t.Fatalf("ParseToken failed: %v", err)
	}
	if claims.UserID != 42 || claims.Username != "admin" || claims.Role != models.RoleAdmin {
		t.Fatalf("unexpected claims: %+v", claims)
	}

	if _, err := ParseToken(tok, "wrong-secret"); err == nil {
		t.Fatal("expected tampered/wrong-secret token to fail verification")
	}
}

func TestRequireRoles(t *testing.T) {
	gin.SetMode(gin.TestMode)

	makeRouter := func(user *models.User, allowed ...models.UserRole) *gin.Engine {
		r := gin.New()
		r.Use(func(c *gin.Context) {
			if user != nil {
				c.Set(ContextUserKey, user)
			}
			c.Next()
		})
		r.GET("/protected", RequireRoles(allowed...), func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"ok": true})
		})
		return r
	}

	// Contributor blocked from Admin-only route
	w1 := httptest.NewRecorder()
	req1, _ := http.NewRequest(http.MethodGet, "/protected", nil)
	makeRouter(&models.User{ID: 3, Role: models.RoleContributor}, models.RoleAdmin).ServeHTTP(w1, req1)
	if w1.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for contributor on admin route, got %d", w1.Code)
	}

	// Editor allowed on Admin+Editor route
	w2 := httptest.NewRecorder()
	req2, _ := http.NewRequest(http.MethodGet, "/protected", nil)
	makeRouter(&models.User{ID: 2, Role: models.RoleEditor}, models.RoleAdmin, models.RoleEditor).ServeHTTP(w2, req2)
	if w2.Code != http.StatusOK {
		t.Fatalf("expected 200 for editor on editor route, got %d", w2.Code)
	}

	// Unauthenticated user gets 401
	w3 := httptest.NewRecorder()
	req3, _ := http.NewRequest(http.MethodGet, "/protected", nil)
	makeRouter(nil, models.RoleAdmin).ServeHTTP(w3, req3)
	if w3.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 for unauthenticated user, got %d", w3.Code)
	}
}
