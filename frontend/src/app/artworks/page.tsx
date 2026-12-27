import Link from 'next/link';
import ArtworkList from '@/components/ArtworkList';
import { getArtworks } from '@/lib/artworks';

// 作品一覧ページ
export default async function ArtworksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // museumIdがあれば、その美術館の作品だけを表示する
  const { museumId } = await searchParams;
  const selectedId = typeof museumId === 'string' ? museumId : undefined;
  const artworks = await getArtworks(selectedId);

  return (
    <main className="container mx-auto px-4 py-8">
      <h1>作品一覧</h1>
      {selectedId && (
        <div className="mb-4">
          <Link href="/artworks" className="text-indigo-600 hover:underline">
            すべての作品を見る
          </Link>
        </div>
      )}
      {artworks ? (
        <ArtworkList artworks={artworks} />
      ) : (
        <p className="text-red-600">作品一覧を取得できませんでした。</p>
      )}
    </main>
  );
}
