import Link from 'next/link';
import MuseumForm from '@/components/MuseumForm';

// 美術館の登録ページ
export default function NewMuseumPage() {
  return (
    <main className="max-w-md mx-auto py-10">
      <div className="my-4">
        <Link href="/admin/museums" className="text-indigo-600 hover:underline">
          ← 美術館一覧に戻る
        </Link>
      </div>
      <h1 className="text-center">美術館の登録</h1>
      <MuseumForm />
    </main>
  );
}
