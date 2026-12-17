package handler

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/2609CT/go-art-app/backend/internal/database"
)

// 管理者向けのユーザー情報レスポンスの構造体
type AdminUserResponse struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	IsAdmin   bool      `json:"isAdmin"`
	Enabled   bool      `json:"enabled"`
	CreatedAt time.Time `json:"createdAt"`
}

// ユーザー一覧を取得する関数（管理者専用）
func AdminListUsersHandler(c *gin.Context) {
	db := database.GetDB()
	rows, err := db.Query("SELECT id, name, email, is_admin, enabled, created_at FROM users ORDER BY id")
	if err != nil {
		log.Printf("ユーザー一覧取得エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	defer rows.Close()

	users := []AdminUserResponse{}
	for rows.Next() {
		var u AdminUserResponse
		if err := rows.Scan(&u.ID, &u.Name, &u.Email, &u.IsAdmin, &u.Enabled, &u.CreatedAt); err != nil {
			log.Printf("ユーザー一覧の読み取りエラー: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
			return
		}
		users = append(users, u)
	}
	if err := rows.Err(); err != nil {
		log.Printf("ユーザー一覧の読み取りエラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}

	c.JSON(http.StatusOK, users)
}
