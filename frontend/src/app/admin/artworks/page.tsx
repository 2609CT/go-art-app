import Image from 'next/image';
import Link from 'next/link';
import { getArtworks } from '@/lib/artworks';
import DeleteArtworkButton from '@/app/admin/artworks/DeleteArtworkButton';

// 管理者用の作品一覧ページ
export default async function AdminArtworksPage() {
  const artworks = await getArtworks();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1>作品一覧</h1>
      <div className="mb-4">
        <Link href="/admin/artworks/new" className="text-indigo-600 hover:underline">
          ＋ 作品を登録
        </Link>
      </div>
      {!artworks ? (
        <p className="text-red-600">作品一覧を取得できませんでした。</p>
      ) : (
        <table className="w-full border border-gray-300 text-left">
          <thead className="bg-gray-100 text-gray-900">
            <tr>
              <th className="p-2 border-b">ID</th>
              <th className="p-2 border-b">画像</th>
              <th className="p-2 border-b">作品名</th>
              <th className="p-2 border-b">作者</th>
              <th className="p-2 border-b">所蔵</th>
              <th className="p-2 border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            {artworks.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="p-2">{a.id}</td>
                <td className="p-2">
                  <Image src={a.imagePath} alt={a.title} width={96} height={64}
                    className="w-24 h-16 object-contain bg-gray-100"
                  />
                </td>
                <td className="p-2">{a.title}</td>
                <td className="p-2">{a.artist}</td>
                <td className="p-2">{a.museumName}</td>
                <td className="p-2 space-x-4">
                  <Link href={`/admin/artworks/${a.id}/edit`} className="text-indigo-600 hover:underline">
                    編集
                  </Link>
                  <DeleteArtworkButton id={a.id} title={a.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
