import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArtworkForm from '@/components/ArtworkForm';
import { getArtwork } from '@/lib/artworks';
import { getMuseums } from '@/lib/museums';

// 作品の編集ページ
export default async function EditArtworkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // 作品と美術館の一覧を同時に取得する
  const [artwork, museums] = await Promise.all([getArtwork(id), getMuseums()]);
  if (!artwork) notFound();

  return (
    <main className="max-w-md mx-auto py-10">
      <div className="my-4">
        <Link href="/admin/artworks" className="text-indigo-600 hover:underline">
          ← 作品一覧に戻る
        </Link>
      </div>
      <h1 className="text-center">作品の編集</h1>
      {museums ? (
        <ArtworkForm museums={museums} artwork={artwork} />
      ) : (
        <p className="text-red-600">美術館の情報を取得できませんでした。</p>
      )}
    </main>
  );
}
