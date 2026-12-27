import { getAuthUser } from '@/lib/auth';
import Link from 'next/link';
import MapView from '@/components/MapView';
import ArtworkList from '@/components/ArtworkList';
import { getMuseums } from '@/lib/museums';
import { getArtworks } from '@/lib/artworks';

// クエリパラメータに応じて表示するメッセージ
const messages: Record<string, string> = {
  'logged-in': 'ログインしました。',
  'logged-out': 'ログアウトしました。',
  'registered': '会員登録が完了しました。ログインしてください。',
};

// トップページ
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const message = Object.keys(messages).find((key) => params[key]);
  const user = await getAuthUser();
  const museums = await getMuseums();
  const artworks = await getArtworks();

  return (
    <>
      {message && (
        <div className="w-full bg-green-100 text-green-800 p-3 text-center shadow-md">
          {messages[message]}
        </div>
      )}
      <main className="container mx-auto px-4 py-16 text-center">
        <h1>Go Art App</h1>
        {user ? (
          <p>ようこそ、{user.name} さん。</p>
        ) : (
          <p>
            <Link href="/login" className="text-indigo-600 hover:underline">ログイン</Link>
            または
            <Link href="/register" className="text-indigo-600 hover:underline">会員登録</Link>
            してください。
          </p>
        )}
        <div className="max-w-3xl mx-auto mt-8 text-left">
          {museums ? (
            <MapView museums={museums} />
          ) : (
            <p className="text-red-600">美術館の情報を取得できませんでした。</p>
          )}
        </div>
        <section className="mt-12 text-left">
          <h2>ギャラリー</h2>
          {artworks ? (
            <ArtworkList artworks={artworks} />
          ) : (
            <p className="text-red-600">作品の情報を取得できませんでした。</p>
          )}
        </section>
      </main>
    </>
  );
}
