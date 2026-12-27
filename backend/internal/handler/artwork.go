package handler

import (
	"log"
	"net/http"

	"github.com/2609CT/go-art-app/backend/internal/database"
	"github.com/gin-gonic/gin"
)

type artwork struct {
	Id             int     `json:"id"`
	MuseumId       int     `json:"museumId"`
	Title          string  `json:"title"`
	Artist         string  `json:"artist"`
	ProductionYear string  `json:"productionYear"`
	Description    *string `json:"description"`
	ImagePath      string  `json:"imagePath"`
	MuseumName     string  `json:"museumName"`
}

func ListArtworksHandler(c *gin.Context) {
	db := database.GetDB()

	selectQuery := `
		SELECT 
			a.id,
			a.museum_id,
			a.title,
			a.artist,
			a.production_year,
			a.description,
			a.image_path,
			m.name
		From 
			artworks a
		JOIN museums m ON a.museum_id = m.id
		ORDER BY a.id
	`
	rows, err := db.Query(selectQuery)
	if err != nil {
		log.Printf("アートワーク一覧取得エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	defer rows.Close()

	artworks := []artwork{}
	for rows.Next() {
		var a artwork
		err := rows.Scan(&a.Id, &a.MuseumId, &a.Title, &a.Artist, &a.ProductionYear, &a.Description, &a.ImagePath, &a.MuseumName)
		if err != nil {
			log.Printf("アートワークデータ取得エラー: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
			return
		}
		artworks = append(artworks, a)
	}
	if err := rows.Err(); err != nil {
		log.Printf("アートワーク一覧の読み取りエラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	c.JSON(http.StatusOK, artworks)
}
