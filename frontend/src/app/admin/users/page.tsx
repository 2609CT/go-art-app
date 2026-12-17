import { cookies } from 'next/headers';
import { AUTH_TOKEN } from '@/lib/auth';

// 管理者向けユーザー情報の型定義
type AdminUser = {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
  enabled: boolean;
  createdAt: string;
};

// ユーザー一覧を取得
async function getUsers(): Promise<AdminUser[] | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN)?.value;
  const apiUrl = process.env.API_BASE_URL || 'http://backend:8080';
  const res = await fetch(`${apiUrl}/api/admin/users`, {
    headers: { 'Cookie': `${AUTH_TOKEN}=${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return res.json();
}

// 管理者用のユーザー一覧ページ
export default async function AdminUsersPage() {
  const users = await getUsers();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1>ユーザー一覧</h1>
      {!users ? (
        <p className="text-red-600">ユーザー一覧を取得できませんでした。</p>
      ) : (
        <table className="w-full border border-gray-300 text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border-b">ID</th>
              <th className="p-2 border-b">氏名</th>
              <th className="p-2 border-b">メールアドレス</th>
              <th className="p-2 border-b">権限</th>
              <th className="p-2 border-b">登録日時</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b">
                <td className="p-2">{u.id}</td>
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.isAdmin ? '管理者' : '一般'}</td>
                <td className="p-2">{new Date(u.createdAt).toLocaleString('ja-JP')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
