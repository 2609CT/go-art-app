package handler

import (
	"crypto/rand"
	"database/sql"
	"errors"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/2609CT/go-art-app/backend/internal/database"
	"github.com/gin-gonic/gin"
	"github.com/go-sql-driver/mysql"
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

var allowedImageTypes = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/webp": ".webp",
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

func CreateArtworkHandler(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 6<<20) // 6MBに制限

	if err := c.Request.ParseMultipartForm(8 << 20); err != nil {
		log.Printf("マルチパートフォームの解析エラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "送信内容を読み取れませんでした。画像は5MB以内で送信してください。"})
		return
	}

	title := c.PostForm("title")
	artist := c.PostForm("artist")
	productionYear := c.PostForm("productionYear")
	museumIdStr := c.PostForm("museumId")

	fileHeader, err := c.FormFile("image")
	if err != nil {
		log.Printf("画像ファイルの取得エラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "作品画像は必須です"})
		return
	}

	title = strings.TrimSpace(title)
	if title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "作品名は必須です"})
		return
	}
	if utf8.RuneCountInString(title) > 255 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "作品名は255文字以内で入力してください"})
		return
	}

	artist = strings.TrimSpace(artist)
	if artist == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "作者は必須です"})
		return
	}
	if utf8.RuneCountInString(artist) > 255 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "作者名は255文字以内で入力してください"})
		return
	}

	productionYear = strings.TrimSpace(productionYear)
	if productionYear == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "制作年は必須です"})
		return
	}
	if utf8.RuneCountInString(productionYear) > 50 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "制作年は50文字以内で入力してください"})
		return
	}

	museumId, err := strconv.Atoi(museumIdStr)
	if err != nil || museumId <= 0 {
		log.Printf("museumIdの変換エラー: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "所蔵美術館を選んでください"})
		return
	}

	if fileHeader.Size == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "作品画像は必須です"})
		return
	}
	if fileHeader.Size > 5<<20 { // 5MB
		c.JSON(http.StatusBadRequest, gin.H{"error": "作品画像は5MB以内で送信してください"})
		return
	}

	var description *string
	if desc := strings.TrimSpace(c.PostForm("description")); desc != "" {
		if utf8.RuneCountInString(desc) > 1000 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "作品説明は1000文字以内で入力してください"})
			return
		}
		description = &desc
	}

	file, err := fileHeader.Open()
	if err != nil {
		log.Printf("画像ファイルのオープンエラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}
	defer file.Close()

	// 画像ファイルの先頭512バイトを読み取る
	buf := make([]byte, 512)
	n, err := file.Read(buf)
	if err != nil {
		log.Printf("画像ファイルの読み取りエラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}

	contentType := http.DetectContentType(buf[:n])
	ext, ok := allowedImageTypes[contentType]
	if !ok {
		log.Printf("許可されていない画像形式: %s", contentType)
		c.JSON(http.StatusBadRequest, gin.H{"error": "画像はJPEG・PNG・WebPから選んでください"})
		return
	}

	fileName := rand.Text() + ext
	savePath := filepath.Join("uploads", fileName)
	imagePath := "/uploads/" + fileName

	// 画像ファイルを保存する
	if err := c.SaveUploadedFile(fileHeader, savePath); err != nil {
		log.Printf("画像ファイルの保存エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return
	}

	db := database.GetDB()
	insertQuery := `
		INSERT INTO artworks (museum_id, title, artist, production_year, description, image_path)
		VALUES (?, ?, ?, ?, ?, ?)
	`
	_, err = db.Exec(insertQuery, museumId, title, artist, productionYear, description, imagePath)
	if err != nil {
		if removeErr := os.Remove(savePath); removeErr != nil {
			log.Printf("画像ファイルの削除エラー: %v", removeErr)
		}

		var mysqlErr *mysql.MySQLError
		if errors.As(err, &mysqlErr) && mysqlErr.Number == 1452 {
			log.Printf("作品登録エラー（外部キー制約違反）: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "指定された美術館が存在しません"})
			return
		}

		log.Printf("作品登録エラー: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "サーバーエラーが発生しました"})
		return

	}
	c.JSON(http.StatusCreated, gin.H{"message": "作品を登録しました"})
}
