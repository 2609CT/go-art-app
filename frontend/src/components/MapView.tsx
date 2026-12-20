'use client';

import { useEffect, useRef } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// 地図の中心（仮：東京駅）
const CENTER: [number, number] = [35.681236, 139.767125];
const ZOOM = 15;

// 地図を表示する部品
export default function MapView() {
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
        .setView(CENTER, ZOOM);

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

      // マーカーと吹き出し
      L.marker(CENTER, { icon, alt: '東京駅' }).addTo(map).bindPopup('東京駅');
    };

    showMap();

    // ページを離れるときに片付ける
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative z-0 h-[400px] w-full rounded-lg"
    />
  );
}