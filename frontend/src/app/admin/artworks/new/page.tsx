import Link from 'next/link';
import ArtworkForm from '@/components/ArtworkForm';
import { getMuseums } from '@/lib/museums';

// 作品の登録ページ
export default async function NewArtworkPage() {
  const museums = await getMuseums();

  return (
    <main className="max-w-md mx-auto py-10">
      <div className="my-4">
        <Link href="/admin/artworks" className="text-indigo-600 hover:underline">
          ← 作品一覧に戻る
        </Link>
      </div>
      <h1 className="text-center">作品の登録</h1>
      {museums ? (
        <ArtworkForm museums={museums} />
      ) : (
        <p className="text-red-600">美術館の情報を取得できませんでした。</p>
      )}
    </main>
  );
}
