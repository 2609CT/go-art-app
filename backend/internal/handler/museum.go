package handler

import (
	"database/sql"
	"log"
	"net/http"
	"strconv"

	"github.com/2609CT/go-art-app/backend/internal/database"
	"github.com/gin-gonic/gin"
)

type Museum struct {
	ID          int     `json:"id"`
	Name        string  `json:"name"`
	Country     string  `json:"country"`
	City        string  `json:"city"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	Description *string `json:"description"`
}

func ListMuseumsHandler(c *gin.Context) {
	db := database.GetDB()
	rows, err := db.Query("SELECT id, name, country, city, latitude, longitude, description FROM museums ORDER BY id")
	if err != nil {
		log.Printf("ミュージアム一覧取得エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	defer rows.Close()

	museums := []Museum{}
	for rows.Next() {
		var m Museum
		if err := rows.Scan(&m.ID, &m.Name, &m.Country, &m.City, &m.Latitude, &m.Longitude, &m.Description); err != nil {
			log.Printf("ミュージアム一覧の読み取りエラー: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
			return
		}
		museums = append(museums, m)
	}
	if err := rows.Err(); err != nil {
		log.Printf("ミュージアム一覧の読み取りエラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	c.JSON(http.StatusOK, museums)
}

// Get指定されたIDのミュージアム情報を取得するハンドラ
func GetMuseumHandler(c *gin.Context) {
	idstr := c.Param("id")
	id, err := strconv.Atoi(idstr)
	if err != nil {
		log.Printf("ミュージアムIDの変換エラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "無効なミュージアムIDです"})
		return
	}

	db := database.GetDB()
	query := db.QueryRow("SELECT id, name, country, city, latitude, longitude, description FROM museums WHERE id = ?", id)

	var m Museum

	if err := query.Scan(&m.ID, &m.Name, &m.Country, &m.City, &m.Latitude, &m.Longitude, &m.Description); err != nil {
		if err == sql.ErrNoRows {
			log.Printf("ミュージアムが見つかりません: ID=%d", id)
			c.JSON(http.StatusNotFound, gin.H{"error": "ミュージアムが見つかりません"})
			return
		} else {
			log.Printf("ミュージアム取得エラー: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
			return
		}
	}
	c.JSON(http.StatusOK, m)
}
