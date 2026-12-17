-- 開発用の管理者ユーザー（パスワード: password）
INSERT INTO users (id, name, email, password, is_admin, enabled) VALUES
(1, '管理者', 'admin@example.com', '$2a$10$Owpy5m8ViyAVzjYb.t4dO.rDrT9ebgsDHEE4t8xHfwyvUeLukjSXq', true, true);
