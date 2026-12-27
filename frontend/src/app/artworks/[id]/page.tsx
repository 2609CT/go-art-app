import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArtwork } from '@/lib/artworks';

// 作品詳細ページ
export default async function ArtworkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const artwork = await getArtwork(id);
  if (!artwork) notFound();

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/artworks" className="text-indigo-600 hover:underline">
          ← 作品一覧に戻る
        </Link>
      </div>
      <Image src={artwork.imagePath} alt={`${artwork.title}（仮の画像）`} width={600} height={400}
        className="w-full h-auto rounded-xl mb-6"
      />
      <h1>{artwork.title}</h1>
      <p>{artwork.artist}（{artwork.productionYear}）</p>
      {artwork.description && <p>{artwork.description}</p>}
      <p>
        所蔵：
        <Link href={`/artworks?museumId=${artwork.museumId}`} className="text-indigo-600 hover:underline">
          {artwork.museumName}
        </Link>
      </p>
    </main>
  );
}
