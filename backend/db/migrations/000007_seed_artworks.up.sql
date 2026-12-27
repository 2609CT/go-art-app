-- サンプルの作品（画像は自作の仮画像。美術館のID 1〜5が必要）
INSERT INTO artworks (id, museum_id, title, artist, production_year, description, image_path) VALUES
(1, 1, 'モナ・リザ', 'レオナルド・ダ・ヴィンチ', '1503年頃', '謎めいたほほえみで知られる肖像画。', '/images/artworks/mona-lisa.svg'),
(2, 2, '水差しを持つ女', 'ヨハネス・フェルメール', '1662年頃', '窓辺の柔らかな光の中に立つ女性を描いた作品。', '/images/artworks/water-pitcher.svg'),
(3, 3, 'ヴィーナスの誕生', 'サンドロ・ボッティチェッリ', '1485年頃', '貝殻の上に立つ女神ヴィーナスを描いた作品。', '/images/artworks/venus.svg'),
(4, 4, '夜警', 'レンブラント・ファン・レイン', '1642年', '市民の自警団を描いた、大きな集団肖像画。', '/images/artworks/night-watch.svg'),
(5, 5, '睡蓮', 'クロード・モネ', '1916年', '自宅の庭の池に浮かぶ睡蓮を描いた作品。', '/images/artworks/water-lilies.svg');
