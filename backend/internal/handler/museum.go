package handler

import (
	"log"
	"net/http"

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
	Description string  `json:"description"`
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
