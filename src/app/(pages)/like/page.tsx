"use client";

import { useState } from "react";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { ItemViewPoint } from "@/app/lib/@ItemViewStyle/page";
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
<<<<<<< HEAD
  const testData = [{
    title: "string",
    text: "string",
    image: "string",
    price: 500,
    userid: "string",
    itemid: "string",
  }, {
    title: "string",
    text: "string",
    image: "string",
    price: 500,
    userid: "string",
    itemid: "string",
  }]
=======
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
>>>>>>> origin/development_branch

  return (
    <MainNavgation>
      <div className="w-full px-10 pt-10">
        {/* <h1 className="text-3xl font-bold mb-6">お気に入り一覧</h1> */}

        {/* 商品を3つ横並び（ページ上部） */}
        <div className="flex gap-10 justify-center">
          {initialItems.map((item) => (
            <div
              key={item.id}
              className="w-64 bg-white rounded-xl p-4 relative"
            >
              {/* 画像枠 */}
              <div className="relative w-full h-48 overflow-hidden rounded-md">
                <img
                  src={item.image}
                  alt={item.name}
                  className="object-contain w-full h-full bg-gray-50"
                />

                {/* ハートマーク：右下に配置 */}
                {favorites[item.id] ? (
                  <FaHeart
                    onClick={() => toggleFavorite(item.id)}
                    className="text-pink-400 size-8 absolute bottom-2 right-2 cursor-pointer"
                  />
                ) : (
                  <FaRegHeart
                    onClick={() => toggleFavorite(item.id)}
                    className="text-gray-500 size-8 absolute bottom-2 right-2 cursor-pointer"
                  />
                )}
              </div>

              {/* 商品名と価格 */}
              <p className="mt-3 font-semibold text-lg">{item.name}</p>
              <p className="text-gray-600">￥{item.price}</p>
            </div>
          ))}
        </div>
        <ItemViewPoint items={testData} />
      </div>
    </MainNavgation>
  );
}
