"use client";

import { useState } from "react";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { ItemViewPoint } from "@/app/lib/@ItemViewStyle/page";
import Image from "next/image";
export default function FavoriteListPage() {
  // 商品データ仮置き（後で DB や API に置き換え可）
  const initialItems = [
    {
      id: 1,
      name: "万博マンホール",
      image: "/products/manhole_osaka.png",
      price: 500,
    },
    {
      id: 2,
      name: "大阪マンホール",
      image: "/products/manhole_osaka.png",
      price: 600,
    },
    {
      id: 3,
      name: "大阪万博マンホール",
      image: "/products/manhole_osaka.png",
      price: 700,
    },
  ];

  // 全商品の「お気に入り状態」を持つ
  const [favorites, setFavorites] = useState<{ [key: number]: boolean }>({});

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };
  const testData = [
    {
      title: "string",
      text: "string",
      image: "string",
      price: 500,
      userName: "string",
    },
    {
      title: "string",
      text: "string",
      image: "string",
      price: 500,
      userName: "string",
    },
  ];

  return (
    <MainNavgation>
      <div className="w-full px-10 pt-10">
        {/* <h1 className="text-3xl font-bold mb-6">お気に入り一覧</h1> */}

        {/* 商品を3つ横並び（ページ上部） */}
        <div className="flex justify-center gap-10">
          {initialItems.map((item) => (
            <div
              key={item.id}
              className="relative w-64 rounded-xl bg-white p-4"
            >
              {/* 画像枠 */}
              <div className="relative h-48 w-full overflow-hidden rounded-md">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="bg-gray-50 object-contain"
                  unoptimized
                />

                {/* ハートマーク：右下に配置 */}
                {favorites[item.id] ? (
                  <FaHeart
                    onClick={() => toggleFavorite(item.id)}
                    className="absolute right-2 bottom-2 size-8 cursor-pointer text-pink-400"
                  />
                ) : (
                  <FaRegHeart
                    onClick={() => toggleFavorite(item.id)}
                    className="absolute right-2 bottom-2 size-8 cursor-pointer text-gray-500"
                  />
                )}
              </div>

              {/* 商品名と価格 */}
              <p className="mt-3 text-lg font-semibold">{item.name}</p>
              <p className="text-gray-600">￥{item.price}</p>
            </div>
          ))}
        </div>
        <ItemViewPoint items={testData} />
      </div>
    </MainNavgation>
  );
}
