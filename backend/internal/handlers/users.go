package handlers

import (
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"

	"portal-su-doan/backend/internal/middleware"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type UserHandler struct {
	DB *gorm.DB
}

func NewUserHandler(db *gorm.DB) *UserHandler {
	return &UserHandler{DB: db}
}

func (h *UserHandler) List(c *gin.Context) {
	var users []models.User
	h.DB.Order("id ASC").Find(&users)
	c.JSON(http.StatusOK, users)
}

type createUserRequest struct {
	Username string          `json:"username" binding:"required"`
	Password string          `json:"password"`
	FullName string          `json:"full_name" binding:"required"`
	Rank     string          `json:"rank"`
	Position string          `json:"position"`
	Unit     string          `json:"unit"`
	Phone    string          `json:"phone"`
	Role     models.UserRole `json:"role"`
}

func isValidRole(r models.UserRole) bool {
	return r == models.RoleAdmin ||
		r == models.RoleEditor ||
		r == models.RoleContributor ||
		r == models.RoleArchive ||
		r == models.RoleArchiveUploader
}

func (h *UserHandler) Create(c *gin.Context) {
	var req createUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng nhập đầy đủ tên đăng nhập và họ tên"})
		return
	}

	uname := strings.ToLower(strings.TrimSpace(req.Username))
	var exists int64
	h.DB.Model(&models.User{}).Where("LOWER(username) = ?", uname).Count(&exists)
	if exists > 0 {
		c.JSON(http.StatusConflict, gin.H{"error": "Tên đăng nhập đã tồn tại"})
		return
	}

	rawPwd := strings.TrimSpace(req.Password)
	if rawPwd == "" {
		rawPwd = "Admin@123"
	}
	if len(rawPwd) < 6 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mật khẩu phải có tối thiểu 6 ký tự"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(rawPwd), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể mã hóa mật khẩu"})
		return
	}

	role := req.Role
	if !isValidRole(role) {
		role = models.RoleContributor
	}

	user := models.User{
		Username:     uname,
		PasswordHash: string(hash),
		FullName:     strings.TrimSpace(req.FullName),
		Rank:         strings.TrimSpace(req.Rank),
		Position:     strings.TrimSpace(req.Position),
		Unit:         strings.TrimSpace(req.Unit),
		Phone:        strings.TrimSpace(req.Phone),
		Role:         role,
		IsActive:     true,
	}

	if err := h.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo tài khoản"})
		return
	}

	RecordAudit(h.DB, c, nil, "create", "user", fmt.Sprintf("%d", user.ID), fmt.Sprintf("Tạo tài khoản @%s (%s)", user.Username, user.Role))
	c.JSON(http.StatusCreated, user)
}

type updateUserRequest struct {
	FullName *string          `json:"full_name"`
	Rank     *string          `json:"rank"`
	Position *string          `json:"position"`
	Unit     *string          `json:"unit"`
	Phone    *string          `json:"phone"`
	Role     *models.UserRole `json:"role"`
	IsActive *bool            `json:"is_active"`
}

func (h *UserHandler) Update(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tài khoản không hợp lệ"})
		return
	}

	var user models.User
	if err := h.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tài khoản"})
		return
	}

	actor := middleware.CurrentUser(c)
	var req updateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu cập nhật không hợp lệ"})
		return
	}

	if req.FullName != nil && strings.TrimSpace(*req.FullName) != "" {
		user.FullName = strings.TrimSpace(*req.FullName)
	}
	if req.Rank != nil {
		user.Rank = strings.TrimSpace(*req.Rank)
	}
	if req.Position != nil {
		user.Position = strings.TrimSpace(*req.Position)
	}
	if req.Unit != nil {
		user.Unit = strings.TrimSpace(*req.Unit)
	}
	if req.Phone != nil {
		user.Phone = strings.TrimSpace(*req.Phone)
	}

	if req.Role != nil {
		if actor != nil && actor.ID == user.ID && *req.Role != user.Role {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Không thể tự thay đổi vai trò của chính mình"})
			return
		}
		if isValidRole(*req.Role) {
			user.Role = *req.Role
		}
	}

	if req.IsActive != nil {
		if actor != nil && actor.ID == user.ID && !*req.IsActive {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Không thể tự khóa tài khoản đang đăng nhập"})
			return
		}
		user.IsActive = *req.IsActive
	}

	if err := h.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật tài khoản"})
		return
	}

	RecordAudit(h.DB, c, nil, "update", "user", fmt.Sprintf("%d", user.ID), fmt.Sprintf("Cập nhật tài khoản @%s (role=%s, active=%v)", user.Username, user.Role, user.IsActive))
	c.JSON(http.StatusOK, user)
}

func (h *UserHandler) Delete(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tài khoản không hợp lệ"})
		return
	}

	actor := middleware.CurrentUser(c)
	if actor != nil && int(actor.ID) == id {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Không thể tự xóa tài khoản đang đăng nhập"})
		return
	}

	res := h.DB.Delete(&models.User{}, id)
	if res.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể xóa tài khoản"})
		return
	}
	if res.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tài khoản"})
		return
	}

	// Clean up all private archive items and files owned by the deleted user
	var privateItems []models.ArchiveItem
	h.DB.Where("is_private = ? AND owner_id = ?", true, id).Find(&privateItems)
	for _, item := range privateItems {
		if !item.IsFolder && item.FilePath != "" {
			_ = os.Remove(item.FilePath)
		}
	}
	h.DB.Where("is_private = ? AND owner_id = ?", true, id).Delete(&models.ArchiveItem{})

	RecordAudit(h.DB, c, nil, "delete", "user", fmt.Sprintf("%d", id), "Xóa tài khoản")
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

type resetPasswordRequest struct {
	NewPassword string `json:"new_password" binding:"required"`
}

func (h *UserHandler) ResetPassword(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tài khoản không hợp lệ"})
		return
	}

	var req resetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil || len(strings.TrimSpace(req.NewPassword)) < 6 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mật khẩu cấp lại phải có tối thiểu 6 ký tự"})
		return
	}

	var user models.User
	if err := h.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy tài khoản"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(strings.TrimSpace(req.NewPassword)), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể mã hóa mật khẩu mới"})
		return
	}

	if err := h.DB.Model(&user).Update("password_hash", string(hash)).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cấp lại mật khẩu"})
		return
	}

	RecordAudit(h.DB, c, nil, "reset_password", "user", fmt.Sprintf("%d", user.ID), fmt.Sprintf("Cấp lại mật khẩu cho @%s", user.Username))
	c.JSON(http.StatusOK, gin.H{"ok": true, "message": "Đã cấp lại mật khẩu thành công"})
}
