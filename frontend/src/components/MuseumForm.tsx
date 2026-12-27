'use client'; // クライアント（ブラウザ）側で動作

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Museum } from '@/lib/museums';

// 入力欄の共通スタイル
const inputStyle = 'w-full border border-gray-300 px-3 py-2 rounded-sm focus:ring-2 focus:ring-indigo-500';
// ラベルの共通スタイル
const labelStyle = 'block font-bold mb-1';
// バッジの共通スタイル
const badgeStyle = 'ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-md';

// 美術館フォーム（museumがあれば編集、なければ登録）
export default function MuseumForm({ museum }: { museum?: Museum }) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(''); // エラーメッセージ
  const [isSending, setIsSending] = useState(false); // 送信中かどうか

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル
    setErrorMessage(''); // 送信前にエラーをクリア

    const formData = new FormData(e.currentTarget);
    const text = (key: string) => String(formData.get(key) ?? '').trim();
    const body = {
      name: text('name'),
      country: text('country'),
      city: text('city'),
      latitude: Number(text('latitude')),
      longitude: Number(text('longitude')),
      description: text('description') || null, // 空ならnullを送る
    };

    // 入力チェック（空白だけの入力を防ぐ）
    if (!body.name || !body.country || !body.city) {
      setErrorMessage('説明以外の項目をすべて入力してください。');
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch(museum ? `/api/admin/museums/${museum.id}` : '/api/admin/museums', {
        method: museum ? 'PUT' : 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) { // 成功時は一覧へ
        router.push('/admin/museums');
        router.refresh();
      } else { // 失敗時はエラー情報を表示
        const data = await res.json();
        setErrorMessage(data.error || '保存に失敗しました。');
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
        <label className={labelStyle} htmlFor="name">美術館名<span className={badgeStyle}>必須</span></label>
        <input type="text" id="name" name="name" required maxLength={255}
          defaultValue={museum?.name} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="country">国<span className={badgeStyle}>必須</span></label>
        <input type="text" id="country" name="country" required maxLength={100}
          defaultValue={museum?.country} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="city">都市<span className={badgeStyle}>必須</span></label>
        <input type="text" id="city" name="city" required maxLength={100}
          defaultValue={museum?.city} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="latitude">緯度<span className={badgeStyle}>必須</span></label>
        <input type="number" id="latitude" name="latitude" required min={-90} max={90} step="any"
          defaultValue={museum?.latitude} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="longitude">経度<span className={badgeStyle}>必須</span></label>
        <input type="number" id="longitude" name="longitude" required min={-180} max={180} step="any"
          defaultValue={museum?.longitude} className={inputStyle}
        />
      </div>
      <div>
        <label className={labelStyle} htmlFor="description">説明（任意）</label>
        <textarea id="description" name="description" rows={4}
          defaultValue={museum?.description ?? ''} className={inputStyle}
        />
      </div>

      <button type="submit" disabled={isSending}
        className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white py-2 rounded-sm"
      >
        {museum ? '更新' : '登録'}
      </button>
    </form>
  );
}
