'use client'; // クライアント（ブラウザ）側で動作

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import type { Artwork } from '@/lib/artworks';
import type { Museum } from '@/lib/museums';

// 入力欄の共通スタイル
const inputStyle = 'w-full border border-gray-300 px-3 py-2 rounded-sm focus:ring-2 focus:ring-indigo-500';
// ラベルの共通スタイル
const labelStyle = 'block font-bold mb-1';
// バッジの共通スタイル
const badgeStyle = 'ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-md';

// アップロードできる画像の形式と大きさ（バックエンドでも確認する）
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImageSize = 5 * 1024 * 1024; // 5MB

// 作品フォーム（artworkがあれば編集、なければ登録）
export default function ArtworkForm({ museums, artwork }: { museums: Museum[]; artwork?: Artwork }) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(''); // エラーメッセージ
  const [isSending, setIsSending] = useState(false); // 送信中かどうか

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル
    setErrorMessage(''); // 送信前にエラーをクリア

    const formData = new FormData(e.currentTarget);

    // 入力チェック（空白だけの入力を防ぐ）
    const isBlank = (key: string) => !String(formData.get(key) ?? '').trim();
    if (['title', 'artist', 'productionYear', 'museumId'].some(isBlank)) {
      setErrorMessage('必須の項目をすべて入力してください。');
      return;
    }

    // 画像のチェック
    const image = formData.get('image');
    if (image instanceof File && image.size > 0) {
      if (!imageTypes.includes(image.type)) {
        setErrorMessage('画像はJPEG・PNG・WebPから選んでください。');
        return;
      }
      if (image.size > maxImageSize) {
        setErrorMessage('画像は5MB以下にしてください。');
        return;
      }
    } else if (artwork) {
      formData.delete('image'); // 編集で画像を選ばなければ、今の画像のままにする
    } else {
      setErrorMessage('画像を選んでください。');
      return;
    }

    setIsSending(true);
    try {
      // Content-Typeはブラウザが自動で設定するため、指定しない
      const res = await fetch(artwork ? `/api/admin/artworks/${artwork.id}` : '/api/admin/artworks', {
        method: artwork ? 'PUT' : 'POST',
        body: formData,
      });

      if (res.ok) { // 成功時は一覧へ
        router.push('/admin/artworks');
        router.refresh();
      } else { // 失敗時はエラー情報を表示
        const data = await res.json().catch(() => null);
        setErrorMessage(data?.error || '保存に失敗しました。');
      }
    } catch {
      setErrorMessage('通信エラーが発生しました。');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4 p-8 bg-white text-gray-900 shadow-lg rounded-xl">
      {errorMessage && <p className="text-red-600 text-center">{errorMessage}</p>}

      <div>
        <label className={labelStyle} htmlFor="title">作品名<span className={badgeStyle}>必須</span></label>
        <input type="text" id="title" name="title" required maxLength={255}
          defaultValue={artwork?.title} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="artist">作者<span className={badgeStyle}>必須</span></label>
        <input type="text" id="artist" name="artist" required maxLength={255}
          defaultValue={artwork?.artist} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="productionYear">制作年<span className={badgeStyle}>必須</span></label>
        <input type="text" id="productionYear" name="productionYear" required maxLength={50}
          placeholder="例：1503年頃" defaultValue={artwork?.productionYear} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="museumId">所蔵美術館<span className={badgeStyle}>必須</span></label>
        <select id="museumId" name="museumId" required
          defaultValue={artwork?.museumId ?? ''} className={inputStyle}
        >
          <option value="" disabled>選択してください</option>
          {museums.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelStyle} htmlFor="description">説明（任意）</label>
        <textarea id="description" name="description" rows={4} maxLength={1000}
          defaultValue={artwork?.description ?? ''} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="image">
          画像{artwork ? '（変更する場合のみ）' : <span className={badgeStyle}>必須</span>}
        </label>
        {artwork && (
          <Image src={artwork.imagePath} alt={`${artwork.title}の今の画像`} width={600} height={400}
            className="w-full aspect-[3/2] object-contain bg-gray-100 rounded-sm mb-2"
          />
        )}
        <input type="file" id="image" name="image" required={!artwork}
          accept={imageTypes.join(',')} className={inputStyle}
        />
        <p className="mt-1 text-sm text-gray-600">JPEG・PNG・WebP、5MBまで</p>
      </div>

      <button type="submit" disabled={isSending}
        className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white py-2 rounded-sm"
      >
        {artwork ? '更新' : '登録'}
      </button>
    </form>
  );
}
