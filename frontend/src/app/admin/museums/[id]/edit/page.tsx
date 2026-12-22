import Link from 'next/link';
import { notFound } from 'next/navigation';
import MuseumForm from '@/components/MuseumForm';
import { getMuseum } from '@/lib/museums';

// 美術館の編集ページ
export default async function EditMuseumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const museum = await getMuseum(id);
  if (!museum) notFound();

  return (
    <main className="max-w-md mx-auto py-10">
      <div className="my-4">
        <Link href="/admin/museums" className="text-indigo-600 hover:underline">
          ← 美術館一覧に戻る
        </Link>
      </div>
      <h1 className="text-center">美術館の編集</h1>
      <MuseumForm museum={museum} />
    </main>
  );
}
