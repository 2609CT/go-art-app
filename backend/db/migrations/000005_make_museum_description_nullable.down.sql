-- 説明がNULLの美術館があると失敗するため、先に説明を入れてから実行する
ALTER TABLE museums MODIFY description TEXT NOT NULL;
