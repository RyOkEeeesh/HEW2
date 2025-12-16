"use client";
import { signOut } from "next-auth/react";
import { ChartNoAxesGantt, Heart, ShieldUser, SquarePen } from "lucide-react";
import { PiSparkleFill } from "react-icons/pi";
import Link from "next/link";

export default function HoverMenu() {
  const sty =
    "block px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors flex ";
  return (
    <div className="absolute top-12 right-0 z-50 w-52 rounded-lg border border-gray-200 bg-white py-2 shadow-lg">
      <Link href="/userInfo" className={sty}>
        <ShieldUser />
        ユーザー情報
      </Link>
      <Link href="/history" className={sty}>
        <ChartNoAxesGantt strokeWidth={3} />
        注文履歴
      </Link>
      <Link href="/like" className={sty}>
        <Heart strokeWidth={3} />
        お気に入り
      </Link>
      <Link href="/customize" className={sty}>
        <PiSparkleFill />
        カスタムマンホール
      </Link>

      <a href="/original" className={sty}>
        <SquarePen strokeWidth={3} />
        出品
      </a>
      <hr className="my-2" />
      <button
        onClick={() => signOut()}
        className="w-full px-4 py-2 text-left text-[#FF6868] transition-colors hover:bg-gray-100"
      >
        ログアウト
      </button>
    </div>
  );
}
