// 作品の型定義
export type Artwork = {
  id: number;
  title: string;
  artist: string;
  productionYear: string;
  description: string | null;
  imagePath: string;
  museumId: number;
  museumName: string;
};

const apiUrl = process.env.API_BASE_URL || 'http://backend:8080';

// 作品の一覧を取得（museumIdがあれば絞り込む。失敗時はnull）
export async function getArtworks(museumId?: string): Promise<Artwork[] | null> {
  const query = museumId ? `?museumId=${encodeURIComponent(museumId)}` : '';
  try {
    const res = await fetch(`${apiUrl}/api/artworks${query}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('作品一覧の取得に失敗しました:', err);
    return null;
  }
}

// 作品を1件取得（見つからないときや失敗時はnull）
export async function getArtwork(id: string): Promise<Artwork | null> {
  try {
    const res = await fetch(`${apiUrl}/api/artworks/${encodeURIComponent(id)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('作品の取得に失敗しました:', err);
    return null;
  }
}
