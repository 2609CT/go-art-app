import Link from 'next/link';
import { getMuseums } from '@/lib/museums';
import DeleteMuseumButton from '@/app/admin/museums/DeleteMuseumButton';

// 管理者用の美術館一覧ページ
export default async function AdminMuseumsPage() {
  const museums = await getMuseums();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1>美術館一覧</h1>
      <div className="mb-4">
        <Link href="/admin/museums/new" className="text-indigo-600 hover:underline">
          ＋ 美術館を登録
        </Link>
      </div>
      {!museums ? (
        <p className="text-red-600">美術館一覧を取得できませんでした。</p>
      ) : (
        <table className="w-full border border-gray-300 text-left">
          <thead className="bg-gray-100 text-gray-900">
            <tr>
              <th className="p-2 border-b">ID</th>
              <th className="p-2 border-b">美術館名</th>
              <th className="p-2 border-b">国・都市</th>
              <th className="p-2 border-b">緯度, 経度</th>
              <th className="p-2 border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            {museums.map((m) => (
              <tr key={m.id} className="border-b">
                <td className="p-2">{m.id}</td>
                <td className="p-2">{m.name}</td>
                <td className="p-2">{m.country}・{m.city}</td>
                <td className="p-2">{m.latitude}, {m.longitude}</td>
                <td className="p-2 space-x-4">
                  <Link href={`/admin/museums/${m.id}/edit`} className="text-indigo-600 hover:underline">
                    編集
                  </Link>
                  <DeleteMuseumButton id={m.id} name={m.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
