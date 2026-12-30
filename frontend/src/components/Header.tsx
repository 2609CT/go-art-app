'use client'; // クライアント（ブラウザ）側で動作

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { type AuthUser } from '@/lib/auth';

// ヘッダーコンポーネントに渡すデータ（props）の型定義
export interface HeaderProps {
  user: AuthUser | null;
};

// 共通ヘッダー
export default function Header({ user }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false); // メニュー開閉状態
  const menuRef = useRef<HTMLDivElement>(null); // メニューのDOM参照用
  // メニューを閉じる関数
  const closeMenu = () => setIsMenuOpen(false);
  // メニューの開閉状態を反転させる関数
  const toggleMenu = () => setIsMenuOpen(prev => !prev);

  // メニュー外のクリックを検知し、メニューを閉じる
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    document.addEventListener('click', handleClickOutside);
    // クリーンアップ処理（イベントリスナーを削除）
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // メニュー項目の共通スタイル
  const menuItemStyle = 'block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100';

  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold tracking-wide">
          Go Art App
        </Link>

        <nav>
          <ul className="inline-flex list-none mb-0 pl-0">
            <li className="mb-0">
              <Link href="/" className="block px-6 py-2 hover:bg-gray-200 rounded-sm">ホーム</Link>
            </li>
            <li className="mb-0">
              <Link href="/artworks" className="block px-6 py-2 hover:bg-gray-200 rounded-sm">作品</Link>
            </li>
          </ul>
        </nav>

        <div className="relative" ref={menuRef}>
          <button onClick={toggleMenu} className="cursor-pointer relative">
            <Image src="/icons/account-icon.svg" alt="Account" width={24} height={24} className="w-6 h-6" />
            {user && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full ring-2 ring-white" />
            )}
          </button>
          {isMenuOpen && (
            <div className="absolute right-0 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-300">
              {user ? (
                <>
                  <Link href="/account" onClick={closeMenu} className={menuItemStyle}>
                    マイページ
                  </Link>
                  {user.isAdmin && (
                    <>
                      <Link href="/admin/users" onClick={closeMenu} className={menuItemStyle}>
                        ユーザー管理
                      </Link>
                      <Link href="/admin/museums" onClick={closeMenu} className={menuItemStyle}>
                        美術館管理
                      </Link>
                      <Link href="/admin/artworks" onClick={closeMenu} className={menuItemStyle}>
                        作品管理
                      </Link>
                    </>
                  )}
                  <form method="POST" action="/api/auth/logout">
                    <button type="submit" className={`${menuItemStyle} w-full text-left`}>
                      ログアウト
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={closeMenu} className={menuItemStyle}>
                    ログイン
                  </Link>
                  <Link href="/register" onClick={closeMenu} className={menuItemStyle}>
                    会員登録
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
