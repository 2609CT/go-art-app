package handler

import (
	"database/sql"
	"log"
	"net/http"
	"strconv"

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
	`
	args := []any{}

	if museumIdStr := c.Query("museumId"); museumIdStr != "" {
		museumId, err := strconv.Atoi(museumIdStr)
		if err != nil {
			log.Printf("museumIdの変換エラー: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "museumIdは整数で指定してください"})
			return
		}
		selectQuery += " WHERE a.museum_id = ?"
		args = append(args, museumId)
	}

	selectQuery += " ORDER BY a.id"

	rows, err := db.Query(selectQuery, args...)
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

func GetArtworkHandler(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		log.Printf("アートワークIDの変換エラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "無効なアートワークIDです"})
		return
	}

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
		FROM 
			artworks a
		JOIN museums m ON a.museum_id = m.id
		WHERE
			a.id = ?
	`
	row := db.QueryRow(selectQuery, id)

	var a artwork

	if err := row.Scan(&a.Id, &a.MuseumId, &a.Title, &a.Artist, &a.ProductionYear, &a.Description, &a.ImagePath, &a.MuseumName); err != nil {
		if err == sql.ErrNoRows {
			log.Printf("アートワークが見つかりません: ID=%d", id)
			c.JSON(http.StatusNotFound, gin.H{"error": "アートワークが見つかりません"})
			return
		} else {
			log.Printf("アートワークデータ取得エラー: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
			return
		}
	}

	c.JSON(http.StatusOK, a)
}
