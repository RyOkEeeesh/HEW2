"use client"
import { signOut } from "next-auth/react"
import { ChartNoAxesGantt, Heart, ShieldUser, SquarePen } from "lucide-react";
import { PiSparkleFill } from "react-icons/pi";

export default function HoverMenu() {
  const sty = "block px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors flex ";
  return (
    <div className="w-52 bg-white border border-gray-200 shadow-lg rounded-lg absolute z-50 top-12 right-0 py-2">
      <a href="/userInfo" className={sty}>
        <ShieldUser />ユーザー情報
      </a>
      <a href="/history" className={sty}>
        <ChartNoAxesGantt strokeWidth={3} />注文履歴
      </a>
      <a href="/like" className={sty}>
        <Heart strokeWidth={3} />お気に入り
      </a>
      <a href="/customize" className={sty}>
        <PiSparkleFill />カスタムマンホール
      </a>


      <a href="/original" className={sty}>
        <SquarePen strokeWidth={3} />出品
      </a>
      <hr className="my-2" />
      <button
        onClick={() => signOut()}
        className="w-full text-left px-4 py-2 text-[#FF6868] hover:bg-gray-100 transition-colors"
      >
        ログアウト
      </button>
    </div>
  )
}