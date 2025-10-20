import { ArrowLeftFromLine, ArrowRightFromLine } from "lucide-react";

export default function Navgation({ children }: { children: React.ReactNode }) {
  return (
    <div className="nv flex w-full pt-20">
      <input type="checkbox" id="nav-toggle" className="hidden peer" />
      <nav className="h-full w-40 sticky top-20  peer-checked:-ml-40 transition-all duration-500 ease-in-out">
        <ul className="pt-4 pl-4">
          <li className="p-2">フィルター</li>
          <li className="p-2">価格</li>
          <li className="p-2">サイズ</li>
        </ul>
        <ul className="pt-4 pl-4">
          <li className="p-2">お気に入り</li>
          <li className="p-2">カスタムページ</li>
          <li className="p-2">個人出店ページ</li>
        </ul>
      </nav>
      <div className="toggle-button h-fit z-30 sticky top-20 duration-500 ease-in-out ">
        <label htmlFor="nav-toggle">
          <ArrowLeftFromLine strokeWidth="1.25px" className="open-icon size-8 peer-checked:hidden " />
          <ArrowRightFromLine strokeWidth="1.25px" className="close-icon size-8 hidden peer-checked:block" />
        </label>
      </div>
      <main className="flex-1 min-w-0 ">
        {children}
      </main>
    </div>
  );
}