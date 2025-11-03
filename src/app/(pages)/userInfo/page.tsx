"use client"

import { info } from "@/app/api/user/userInfo/route";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react";

export default function Info() {
  const { data: session, status } = useSession();
  const [image, setImage] = useState<string>();
  const [intr, setIntr] = useState<string>();

  // サンプルの注文履歴データ
  const orderHistory = [
    {
      id: 1,
      status: "お届けステータス（国旗不明日・配達中・配達完了日等）",
      productName: "商品名",
      price: "料金"
    },
    {
      id: 2,
      status: "お届けステータス（国旗不明日・配達中・配達完了日等）",
      productName: "商品名",
      price: "料金"
    },
    {
      id: 3,
      status: "お届けステータス（国旗不明日・配達中・配達完了日等）",
      productName: "商品名",
      price: "料金"
    }
  ];

  useEffect(() => {
    // Server Actionを直接呼び出す
    if (status === "authenticated") {
      info().then((result) => {
        if (!result)
          return;
        if (result.avatar)
          setImage(result.avatar)
        if (result.introduction)
          setIntr(result.introduction)
      });
    }
  }, [status]);

  return (
    <MainNavgation isLoginWindow={true}>
      {
        (status === "authenticated") ?
          <div className="w-full min-h-screen bg-gray-100 py-8 px-4">
            <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm">

              {/* プロフィールセクション */}
              <div className="flex items-start gap-4 p-6 border-b border-gray-200">
                <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 bg-gray-300">
                  <img
                    src={image}
                    alt="アバター"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="flex-1">
                  <div className="mb-3">
                    <div className="text-sm text-gray-600 mb-1">アカウント名</div>
                    <div className="font-medium">{session?.user?.name || "紹介文"}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">自己紹介</div>
                    <div className="text-gray-800">{intr || "自己紹介文がここに表示されます"}</div>
                  </div>
                </div>
                <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition-colors">
                  変更
                </button>
              </div>

              {/* 住所セクション */}
              <div className="flex items-center gap-4 p-6 border-b border-gray-200">
                <div className="flex-1">
                  <div className="text-sm font-medium mb-2">住所</div>
                  <div className="text-gray-600">〒000-0001　東京都千代区</div>
                </div>
                <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition-colors">
                  変更
                </button>
              </div>

              {/* 支払方法セクション */}
              <div className="flex items-center gap-4 p-6 border-b border-gray-200">
                <div className="flex-1">
                  <div className="text-sm font-medium mb-2">支払方法</div>
                  <div className="text-gray-600">************</div>
                </div>
                <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition-colors">
                  変更
                </button>
              </div>

              {/* 注文履歴セクション */}
              <div className="p-6">
                <h2 className="text-lg font-bold mb-4">
                  注文履歴　<span className="text-sm font-normal text-gray-600">（もっと見るをクリックで別の履歴ページへ遷移）</span>
                </h2>

                <div className="space-y-4">
                  {orderHistory.map((order) => (
                    <div key={order.id} className="flex gap-4 p-4 border border-gray-200 rounded hover:bg-gray-50 transition-colors cursor-pointer">
                      {/* 商品画像プレースホルダー */}
                      <div className="w-20 h-20 bg-gray-300 rounded shrink-0"></div>

                      {/* 注文情報 */}
                      <div className="flex-1">
                        <div className="text-sm text-gray-600 mb-2">{order.status}</div>
                        <div className="font-medium mb-1">{order.productName}</div>
                        <div className="text-sm text-gray-600">{order.price}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
          :
          <></>
      }
    </MainNavgation>
  )
}
