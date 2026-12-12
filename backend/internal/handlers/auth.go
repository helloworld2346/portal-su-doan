package handlers

import (
	"net/http"
	"strings"

	"portal-su-doan/backend/internal/config"
	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type AuthHandler struct {
	DB  *gorm.DB
	Cfg *config.Config
}

func NewAuthHandler(db *gorm.DB, cfg *config.Config) *AuthHandler {
	return &AuthHandler{DB: db, Cfg: cfg}
}

type loginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req loginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu"})
		return
	}

	username := strings.ToLower(strings.TrimSpace(req.Username))
	var user models.User
	if err := h.DB.Where("LOWER(username) = ?", username).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Tên đăng nhập hoặc mật khẩu không chính xác"})
		return
	}

	if !user.IsActive {
		c.JSON(http.StatusForbidden, gin.H{"error": "Tài khoản đã bị khóa, vui lòng liên hệ Quản trị viên"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Tên đăng nhập hoặc mật khẩu không chính xác"})
		return
	}

	token, err := middleware.GenerateToken(&user, h.Cfg.JWTSecret, h.Cfg.JWTExpireHours)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo phiên đăng nhập"})
		return
	}

	RecordAudit(h.DB, c, &user, "login", "auth", user.Username, "Đăng nhập hệ thống CMS")

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user":  user,
	})
}

func (h *AuthHandler) Me(c *gin.Context) {
	user := middleware.CurrentUser(c)
	c.JSON(http.StatusOK, user)
}

type updateProfileRequest struct {
	FullName  string `json:"full_name" binding:"required"`
	Rank      string `json:"rank"`
	Position  string `json:"position"`
	Unit      string `json:"unit"`
	Phone     string `json:"phone"`
	AvatarURL string `json:"avatar_url"`
}

func (h *AuthHandler) UpdateProfile(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var req updateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Họ và tên không được để trống"})
		return
	}

	user.FullName = strings.TrimSpace(req.FullName)
	user.Rank = strings.TrimSpace(req.Rank)
	user.Position = strings.TrimSpace(req.Position)
	user.Unit = strings.TrimSpace(req.Unit)
	user.Phone = strings.TrimSpace(req.Phone)
	user.AvatarURL = strings.TrimSpace(req.AvatarURL)

	if err := h.DB.Save(user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật hồ sơ cá nhân"})
		return
	}

	c.JSON(http.StatusOK, user)
}

type changePasswordRequest struct {
	CurrentPassword string `json:"current_password" binding:"required"`
	NewPassword     string `json:"new_password" binding:"required"`
}

func (h *AuthHandler) ChangePassword(c *gin.Context) {
	user := middleware.CurrentUser(c)
	var req changePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới"})
		return
	}

	if len(strings.TrimSpace(req.NewPassword)) < 6 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mật khẩu mới phải có tối thiểu 6 ký tự"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.CurrentPassword)); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mật khẩu hiện tại không chính xác"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể mã hóa mật khẩu mới"})
		return
	}

	if err := h.DB.Model(user).Update("password_hash", string(hash)).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu mật khẩu mới"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"ok": true, "message": "Đã đổi mật khẩu thành công"})
}
