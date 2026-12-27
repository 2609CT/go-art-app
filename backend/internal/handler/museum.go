package handler

import (
	"database/sql"
	"errors"
	"log"
	"net/http"
	"strconv"
	"strings"

	"github.com/2609CT/go-art-app/backend/internal/database"
	"github.com/gin-gonic/gin"
	"github.com/go-sql-driver/mysql"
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

type MuseumRequest struct {
	Name        string   `json:"name" binding:"required,max=255"`
	Country     string   `json:"country" binding:"required,max=100"`
	City        string   `json:"city" binding:"required,max=100"`
	Latitude    *float64 `json:"latitude" binding:"required,min=-90,max=90"`
	Longitude   *float64 `json:"longitude" binding:"required,min=-180,max=180"`
	Description *string  `json:"description"`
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

	selectQuery := `
		SELECT
			id,
			name,
			country,
			city,
			latitude,
			longitude,
			description
		FROM
			museums
		WHERE
			id = ?
	`
	row := db.QueryRow(selectQuery, id)

	var m Museum

	if err := row.Scan(&m.ID, &m.Name, &m.Country, &m.City, &m.Latitude, &m.Longitude, &m.Description); err != nil {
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

func CreateMuseumHandler(c *gin.Context) {

	var req MuseumRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("ミュージアム作成リクエストのバインドエラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "入力内容が正しくありません"})
		return
	}

	if !normalizeMuseumRequest(&req) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "名前、国、都市を入力してください"})
		return
	}

	db := database.GetDB()

	insertQuery := `
		INSERT INTO museums (name, country, city, latitude, longitude, description)
		VALUES (?, ?, ?, ?, ?, ?)
	`
	_, err := db.Exec(insertQuery, req.Name, req.Country, req.City, req.Latitude, req.Longitude, req.Description)
	if err != nil {
		log.Printf("ミュージアム作成エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "ミュージアムを作成しました"})
}

func UpdateMuseumHandler(c *gin.Context) {
	idstr := c.Param("id")
	id, err := strconv.Atoi(idstr)
	if err != nil {
		log.Printf("ミュージアムIDの変換エラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "無効なミュージアムIDです"})
		return
	}

	var req MuseumRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("ミュージアム更新リクエストのバインドエラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "入力内容が正しくありません"})
		return
	}

	if !normalizeMuseumRequest(&req) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "名前、国、都市を入力してください"})
		return
	}

	db := database.GetDB()

	selectQuery := `
		SELECT
			COUNT(*)
		FROM
			museums
		WHERE
			id = ?
	`
	var count int
	if err := db.QueryRow(selectQuery, id).Scan(&count); err != nil {
		log.Printf("ミュージアム存在確認エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	if count == 0 {
		log.Printf("ミュージアムが見つかりません: ID=%d", id)
		c.JSON(http.StatusNotFound, gin.H{"error": "ミュージアムが見つかりません"})
		return
	}

	updateQuery := `
		UPDATE
			museums
		SET
			name = ?,
			country = ?,
			city = ?,
			latitude = ?,
			longitude = ?,
			description = ?
		WHERE
			id = ?
	`
	_, err = db.Exec(updateQuery, req.Name, req.Country, req.City, req.Latitude, req.Longitude, req.Description, id)
	if err != nil {
		log.Printf("ミュージアム更新エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "ミュージアム情報を更新しました"})
}

func DeleteMuseumHandler(c *gin.Context) {
	idstr := c.Param("id")
	id, err := strconv.Atoi(idstr)
	if err != nil {
		log.Printf("ミュージアムIDの変換エラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "無効なミュージアムIDです"})
		return
	}

	db := database.GetDB()

	deleteQuery := `
		DELETE FROM
			museums
		WHERE
			id = ?
	`
	result, err := db.Exec(deleteQuery, id)
	if err != nil {
		var mysqlErr *mysql.MySQLError
		if errors.As(err, &mysqlErr) && mysqlErr.Number == 1451 {
			log.Printf("ミュージアム削除エラー（外部キー制約違反）: %v", err)
			c.JSON(http.StatusConflict, gin.H{"error": "この美術館には作品が関連付けられているため、削除できません"})
			return
		} else {
			log.Printf("ミュージアム削除エラー: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
			return
		}
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		log.Printf("削除後の行数取得エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	if rowsAffected == 0 {
		log.Printf("ミュージアムが見つかりません: ID=%d", id)
		c.JSON(http.StatusNotFound, gin.H{"error": "ミュージアムが見つかりません"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "ミュージアムを削除しました"})
}

// 前後の空白を取り除き、必須項目がそろっていればtrueを返す関数
func normalizeMuseumRequest(req *MuseumRequest) bool {
	req.Name = strings.TrimSpace(req.Name)
	req.Country = strings.TrimSpace(req.Country)
	req.City = strings.TrimSpace(req.City)

	if req.Name == "" || req.Country == "" || req.City == "" {
		return false
	}

	if req.Description != nil {
		desc := strings.TrimSpace(*req.Description)
		if desc == "" {
			req.Description = nil
		} else {
			req.Description = &desc
		}
	}
	return true
}
