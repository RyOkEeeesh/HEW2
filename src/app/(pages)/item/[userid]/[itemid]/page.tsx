"use client";

import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useState } from "react";
import { FaRegHeart, FaHeart } from "react-icons/fa";

type Props = {
  params: Promise<{
    userid: string;
    itemid: string;
  }>;
};

//  拡大画像を自動で読み込む関数
function getProductImages(baseName: string, count: number) {
  const images = [`/products/${baseName}.png`];
  for (let i = 1; i <= count; i++) {
    images.push(`/products/${baseName}_zoom${i}.png`);
  }
  return images;
}

//  星の描画
function StarRating({ rating }: { rating: number }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center">
      {Array(fullStars)
        .fill(0)
        .map((_, i) => (
          <span key={i} className="text-yellow-400 text-xl">★</span>
        ))}
      {hasHalfStar && (
        <span className="relative text-gray-300 text-xl">
          ★
          <span className="absolute left-0 top-0 w-1/2 overflow-hidden text-yellow-400 text-xl">
            ★
          </span>
        </span>
      )}
      {Array(emptyStars)
        .fill(0)
        .map((_, i) => (
          <span key={`empty-${i}`} className="text-gray-300 text-xl">★</span>
        ))}
    </div>
  );
}

export default function ItemPage() {
  const [favorite, setFavorite] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const images = getProductImages("manhole_osaka", 3);
  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prevImage = () =>
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  // 商品情報
  const itemImage = "/manhole_osaka.png";
  const itemName = "万博マンホール";
  const explanation = "2025万博~";
  const rating = "3.5";
  const tag = ["大阪", "ご当地", "期間限定", "セール中"];
  const amount = "500";
  const userName = "公式";
  const userImage = "/manhole_osaka.png";

  return (
    <MainNavgation>
      <div className="flex w-full justify-around">
    <div className="flex justify-center items-center w-96 h-96 bg-white overflow-hidden object-contain mt-15">
      <img src={itemImage}></img>
    </div>
    <div className="bg-white p-8 rounded-2xl max-w-lg w-full">

      {/* <h1>商品ページ</h1> */}
      {/* <p>ユーザーID: {userid}</p> */}
      {/* <p>アイテムID: {itemid}</p> */}

      <p className="text-2xl font-bold text-gray-900 mb-4">{itemName}</p>

    <div className="flex flex-wrap item-center gap-4 mb-4">
{/* 評価 */}
      <div className="flex flex-col gap-2 mb-2">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-gray-700"></span>
        <StarRating rating={parseFloat(rating)}/>
        <span className="text-sm text-gray-600">({rating})</span>


{/* タグ */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-gray-700"></span>
        {tag?.map((e,k)=> ( <span key={k} className="bg-gray-300
        text-gray-800 px-2 py-1 rounded-full text-sm font-medium shadow-sm" >{e} </span>))}</div>
      </div>
    </div>
    </div>  {/* 評価・タグflex */}

      <p className="text-x1 font-bold text-gray-900 mb-3">￥{amount}</p>

      <button className='bg-amber-400 hover:bg-amber-500
      text-white text-2xl font-semibold  px-8 py-2 rounded-full
      shadow-md transition mb-3' >カートに入れる</button>

      <div className="mt-6 space-y-2 text-gray-700 leading-relaxed">
        <p className="font-bold text-gray-900 text-lg">商品説明</p>
      <div className="h-40 overflow-hidden border border-gray-200 p-3 rounded-md bg-gray-50">
      
      <p className="line-clamp-6">{explanation}</p>
      </div>
      </div>


      <p className="text-gray-500 mt-10">出品者:{userName}</p>
      </div>

            {/* <img
              src={images[currentIndex]}
              alt={`商品画像${currentIndex + 1}`}
              className="max-w-full max-h-full object-contain transition-transform duration-300"
            /> */}

            {/*  お気に入りボタン */}
            {favorite ? (
              <FaHeart
                onClick={() => setFavorite(false)}
                className="size-10 text-pink-400 absolute bottom-2 right-2 cursor-pointer"
              />
            ) : (
              <FaRegHeart
                onClick={() => setFavorite(true)}
                className="size-10 text-black absolute bottom-2 right-2 cursor-pointer"
              />
            )}

          </div>

          {/* サムネイル */}
          <div className="relative flex items-center justify-center mt-4 w-full">
          {/* 矢印ボタン */}
            <button
              onClick={prevImage}
              className="absolute -left-2 top-1/3 -bottom-1 -translate-y-1/12 hover:bg-white text-gray-700 px-2 py-1 text-2xl"
            >
              ◀
            </button>

          <div className="flex justify-center gap-3 mt-4">
            {images.map((src, index) => (
              <div
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-16 h-16 border-2 rounded-md overflow-hidden cursor-pointer transition-transform ${
                  currentIndex === index
                    ? "border-yellow-400 scale-105"
                    : "border-gray-300 hover:scale-105"
                }`}
              >
                <img
                  src={src}
                  alt={`サムネイル${index + 1}`}
                  className="object-cover w-full h-full"
                />
              </div>
            ))}
          </div>

            <button
              onClick={nextImage}
              className="absolute -right-2 top-1/3 -bottom-1 -translate-y-1/12 text-gray-700 px-2 py-1  text-2xl"
            >
              ▶
            </button>

        </div>
        </div>

        {/* 右：詳細情報 */}
        <div className="bg-white p-8 rounded-2xl max-w-lg w-full">
          <p className="text-2xl font-bold text-gray-900 mb-4">{itemName}</p>

          {/* 評価とタグ */}
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <StarRating rating={parseFloat(rating)} />
            <span className="text-sm text-gray-600">({rating})</span>
            <div className="flex flex-wrap items-center gap-2">
              {tag.map((e, k) => (
                <span
                  key={k}
                  className="bg-gray-300 text-gray-800 px-2 py-1 rounded-full text-sm font-medium shadow-sm"
                >
                  {e}
                </span>
              ))}
            </div>
          </div>

          <p className="text-xl font-bold text-gray-900 mb-3">￥{amount}</p>

          <button
            className="bg-amber-400 hover:bg-amber-500 text-white text-2xl font-semibold px-8 py-2 rounded-full shadow-md transition mb-3"
          >
            カートに入れる
          </button>

          <div className="mt-6 space-y-2 text-gray-700 leading-relaxed">
            <p className="font-bold text-gray-900 text-lg">商品説明</p>
            <div className="h-40 overflow-hidden border border-gray-200 p-3 rounded-md bg-gray-50">
              <p className="line-clamp-6">{explanation}</p>
            </div>
          </div>

            <div className="relative">
              <img src={userImage} alt="" className="absolute w-1/10 top-13 -left-125"/>
          <p className="absolute text-gray-500 top-15 -left-150">出品者: {userName}</p>
          </div>
        </div>
      </div>
    </MainNavgation>
  );
}
