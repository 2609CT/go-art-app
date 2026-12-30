'use client'; // クライアント（ブラウザ）側で動作

import { useRouter } from 'next/navigation';

// 作品の削除ボタン
export default function DeleteArtworkButton({ id, title }: { id: number; title: string }) {
  const router = useRouter();

  // 削除ボタンのイベントハンドラ
  const handleDelete = async () => {
    if (!window.confirm(`「${title}」を削除しますか？この操作は取り消せません。`)) return;

    try { // 作品削除APIにDELETEリクエストを送信
      const res = await fetch(`/api/admin/artworks/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh(); // 一覧を最新にする
      } else {
        const data = await res.json().catch(() => null);
        window.alert(data?.error || '削除に失敗しました。');
      }
    } catch {
      window.alert('通信エラーが発生しました。');
    }
  };

  return (
    <button type="button" onClick={handleDelete} className="text-red-600 hover:underline cursor-pointer">
      削除
    </button>
  );
}
