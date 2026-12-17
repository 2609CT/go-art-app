// 共通フッター
export default function Footer() {
  const currentYear = new Date().getFullYear(); // 現在の年を取得

  return (
    <footer className="bg-gray-800 py-6 text-white">
      <div className="container mx-auto px-4 text-center text-sm">
        <p className="mb-0">&copy; {currentYear} Go Art App. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
