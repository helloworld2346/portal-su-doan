package middleware

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"gorm.io/gorm"
)

const ContextUserKey = "currentUser"

type Claims struct {
	UserID   uint            `json:"user_id"`
	Username string          `json:"username"`
	Role     models.UserRole `json:"role"`
	jwt.RegisteredClaims
}

// GenerateToken creates a signed HS256 JWT token for an authenticated user.
func GenerateToken(user *models.User, secret string, expireHours int) (string, error) {
	now := time.Now()
	claims := Claims{
		UserID:   user.ID,
		Username: user.Username,
		Role:     user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   user.Username,
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(time.Duration(expireHours) * time.Hour)),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(secret))
}

// ParseToken validates signature & expiry and returns Claims.
func ParseToken(tokenString, secret string) (*Claims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(t *jwt.Token) (any, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return []byte(secret), nil
	})
	if err != nil {
		return nil, err
	}
	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		return nil, errors.New("invalid token claims")
	}
	return claims, nil
}

// RequireAuth validates Bearer JWT and loads the active user from PostgreSQL.
func RequireAuth(db *gorm.DB, secret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := strings.TrimSpace(c.GetHeader("Authorization"))
		if !strings.HasPrefix(strings.ToLower(authHeader), "bearer ") {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Thiếu token xác thực (Authorization: Bearer <token>)",
			})
			return
		}

		rawToken := strings.TrimSpace(authHeader[7:])
		claims, err := ParseToken(rawToken, secret)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Phiên đăng nhập không hợp lệ hoặc đã hết hạn",
			})
			return
		}

		var user models.User
		if err := db.First(&user, claims.UserID).Error; err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Tài khoản không tồn tại",
			})
			return
		}

		if !user.IsActive {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"error": "Tài khoản đã bị khóa, vui lòng liên hệ Quản trị viên",
			})
			return
		}

		c.Set(ContextUserKey, &user)
		c.Next()
	}
}

// OptionalAuth attaches the authenticated user if a valid Bearer header or ?token= query param is present,
// otherwise continues as an anonymous public request.
func OptionalAuth(db *gorm.DB, secret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		rawToken := ""
		authHeader := strings.TrimSpace(c.GetHeader("Authorization"))
		if strings.HasPrefix(strings.ToLower(authHeader), "bearer ") {
			rawToken = strings.TrimSpace(authHeader[7:])
		} else if qToken := strings.TrimSpace(c.Query("token")); qToken != "" {
			rawToken = qToken
		}

		if rawToken != "" {
			if claims, err := ParseToken(rawToken, secret); err == nil {
				var user models.User
				if err := db.First(&user, claims.UserID).Error; err == nil && user.IsActive {
					c.Set(ContextUserKey, &user)
				}
			}
		}
		c.Next()
	}
}

// RequireRoles enforces RBAC (admin / editor / contributor / archive).
func RequireRoles(allowed ...models.UserRole) gin.HandlerFunc {
	allowedSet := make(map[models.UserRole]bool, len(allowed))
	for _, r := range allowed {
		allowedSet[r] = true
	}

	return func(c *gin.Context) {
		user := CurrentUser(c)
		if user == nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Chưa đăng nhập",
			})
			return
		}
		if !allowedSet[user.Role] {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"error": "Bạn không có quyền thực hiện chức năng này",
			})
			return
		}
		c.Next()
	}
}

// CurrentUser extracts the authenticated user from Gin context.
func CurrentUser(c *gin.Context) *models.User {
	val, exists := c.Get(ContextUserKey)
	if !exists {
		return nil
	}
	user, _ := val.(*models.User)
	return user
}
