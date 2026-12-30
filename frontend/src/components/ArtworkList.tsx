import Image from 'next/image';
import Link from 'next/link';
import type { Artwork } from '@/lib/artworks';

// 作品カードの一覧（トップページと作品一覧ページで共用）
export default function ArtworkList({ artworks }: { artworks: Artwork[] }) {
  if (artworks.length === 0) {
    return <p>作品はまだ登録されていません。</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {artworks.map((a) => (
        <Link key={a.id} href={`/artworks/${a.id}`}
          className="block bg-white text-gray-900 rounded-xl shadow-md overflow-hidden hover:shadow-lg"
        >
          <Image src={a.imagePath} alt={a.title} width={600} height={400}
            className="w-full aspect-[3/2] object-contain bg-gray-100"
          />
          <div className="p-4">
            <div className="text-lg font-bold">{a.title}</div>
            <div>{a.artist}</div>
            <div className="text-sm text-gray-600">{a.museumName}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
