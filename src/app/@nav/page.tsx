import { ArrowLeftFromLine, ArrowRightFromLine } from "lucide-react";

export default function Navgation({ children }: { children: React.ReactNode }) {
  return (
    <div className="nv flex">
      <input type="checkbox" id="nav-toggle" className="hidden peer" />
      <nav
        className="
          h-full w-40
          sticky top-0
          -ml-40
          peer-checked:ml-0
          transition-all duration-500 ease-in-out 
        "
      >
        <ul className="p-4 pt-16">
          <li className="p-2">フィルター</li>
          <li className="p-2">価格</li>
          <li className="p-2">サイズ</li>
        </ul>
        <ul className="p-4">
          <li className="p-2">お気に入り</li>
          <li className="p-2">カスタムページ</li>
          <li className="p-2">個人出店ページ</li>
        </ul>
      </nav>

      <label
        htmlFor="nav-toggle"
        className="
          toggle-button cursor-pointer z-30
          fixed
          transition-transform duration-500 ease-in-out
          peer-checked:translate-x-40
        "
      >
        <ArrowRightFromLine strokeWidth="1.25px" className="open-icon w-8 h-8 peer-checked:hidden" />
        <ArrowLeftFromLine strokeWidth="1.25px" className="close-icon w-8 h-8 hidden peer-checked:block" />
      </label>
      {children}
    </div>
  );
}