'use client';

import { useEffect, useRef } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import type { Museum } from '@/lib/museums';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// 美術館が1件もないときの表示位置（世界全体）
const DEFAULT_CENTER: [number, number] = [20, 0];
const DEFAULT_ZOOM = 2;

// 吹き出しの中身を作る（textContentで入れ、HTMLとして解釈させない）
function createPopup(museum: Museum) {
  const root = document.createElement('div');
  const name = document.createElement('strong');
  name.textContent = museum.name;
  const place = document.createElement('div');
  place.textContent = `${museum.country}・${museum.city}`;
  const description = document.createElement('div');
  description.textContent = museum.description;
  const link = document.createElement('a');
  link.href = `/artworks?museumId=${museum.id}`;
  link.textContent = '作品を見る';
  root.append(name, place, description, link);
  return root;
}

// 地図を表示する部品
export default function MapView({ museums }: { museums: Museum[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: LeafletMap | undefined;
    let cancelled = false;

    const showMap = async () => {
      // Leafletはブラウザでしか動かないため、ここで読み込む
      const L = (await import('leaflet')).default;
      if (cancelled || !containerRef.current) return;

      // 地図を作る
      map = L.map(containerRef.current, { scrollWheelZoom: false })
        .setView(DEFAULT_CENTER, DEFAULT_ZOOM);

      // 地図の画像と著作権表示
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      // マーカーの画像（.srcで読み込むにはnext.config.tsのtranspilePackagesが必要）
      const icon = L.icon({
        iconUrl: markerIcon.src,
        iconRetinaUrl: markerIcon2x.src,
        shadowUrl: markerShadow.src,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      });

      // 美術館ごとにマーカーと吹き出しを追加
      for (const museum of museums) {
        const marker = L.marker([museum.latitude, museum.longitude], { icon, alt: museum.name })
          .addTo(map)
          .bindPopup(createPopup(museum));

        // カーソルを合わせたときに吹き出しを開く
        marker.on('mouseover', () => marker.openPopup());
        // クリックで閉じてしまわないように、クリックでも開くだけにする
        marker.off('click').on('click', () => marker.openPopup());
      }

      // すべてのマーカーが収まるように表示範囲を合わせる
      if (museums.length > 0) {
        const points = museums.map((m): [number, number] => [m.latitude, m.longitude]);
        map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
      }
    };

    showMap();

    // ページを離れるときに片付ける
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [museums]);

  return (
    <div
      ref={containerRef}
      className="relative z-0 h-[400px] md:h-[600px] w-full rounded-lg"
    />
  );
}