// 美術館の型定義
export type Museum = {
  id: number;
  name: string;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  description: string | null;
};

const apiUrl = process.env.API_BASE_URL || 'http://backend:8080';

// 美術館の一覧を取得（失敗時はnull）
export async function getMuseums(): Promise<Museum[] | null> {
  try {
    const res = await fetch(`${apiUrl}/api/museums`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('美術館一覧の取得に失敗しました:', err);
    return null;
  }
}

// 美術館を1件取得（見つからないときや失敗時はnull）
export async function getMuseum(id: string): Promise<Museum | null> {
  try {
    const res = await fetch(`${apiUrl}/api/museums/${encodeURIComponent(id)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('美術館の取得に失敗しました:', err);
    return null;
  }
}
