"use client";
import Image from "next/image";
import ItemViewPoint from "@/app/lib/@ItemViewStyle/page";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { ItemView } from "@/app/types/item";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { CartSummary } from "./CartSummary";
import { getCart, ItemInfo, updateCart } from "./action";

export default function CartClient({
  initialCartItems,
  initialRecommendations,
  initialDeliveryCompanies,
  initialLikeDelivery,
}: {
  initialCartItems: ItemInfo[] | undefined;
  initialRecommendations: ItemView[] | undefined;
  initialDeliveryCompanies:
    | {
        companyID: number;
        companyName: string | null;
        value: number | null;
      }[]
    | undefined;
  initialLikeDelivery: { like: number | null }[] | undefined;
}) {
  const [cartItems, setCartItems] = useState<ItemInfo[] | undefined>(
    initialCartItems,
  );
  const [item] = useState<ItemView[] | undefined>(initialRecommendations);

  const updateC = () => {
    getCart().then((result) => {
      setCartItems(result);
    });
  };

  return (
    <MainNavgation isLoginWindow={true}>
      <div className="flex size-full flex-col items-center justify-center">
        <div className="flex w-full flex-col items-center justify-center gap-10 pt-10 lg:flex-row lg:items-start">
          <div className="flex h-full w-full flex-col gap-5 rounded-lg lg:w-auto">
            {cartItems?.length ? (
              cartItems.map((item, i) => (
                <ItemList key={i} item={item} funcUpdate={updateC} />
              ))
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <p className="text-2xl">カートには何も入っていません</p>
              </div>
            )}
          </div>
          <CartSummary
            cartItems={cartItems}
            initialDeliveryCompanies={initialDeliveryCompanies}
            initialLikeDelivery={initialLikeDelivery}
          />
        </div>

        <div className="mx-5 mt-8 w-[65%] rounded-xl border-0 bg-white p-4">
          <h2 className="mb-3 text-2xl font-semibold text-black">おすすめ</h2>

          <div className="mb-5 h-1 w-full bg-amber-300"></div>

          <ItemViewPoint items={item} isValue={false} isExplanation={false} />
        </div>
      </div>
    </MainNavgation>
  );
}

function ItemList({
  item,
  funcUpdate,
}: {
  item: ItemInfo;
  funcUpdate: () => void;
}) {
  const apF = (action: { quantity: number } | { remove: boolean }) => {
    updateCart({ productDetailID: item.productDetailID, action });
    funcUpdate();
  };
  return (
    <div className="flex h-30 items-center justify-between rounded-xl bg-[#F5F6F2] p-5 md:w-full lg:w-full">
      <div className="relative size-24">
        <Image
          src={item.image}
          alt={`${item.title}の画像`}
          fill
          className="object-cover"
          unoptimized
        />
      </div>
      <div className="flex-col p-2">
        <p className="truncate text-xs text-gray-400">{item.userName}</p>
        <p className="max-w-96 truncate text-2xl text-black">{item.title}</p>
        <p className="text-1xl w-fit font-medium text-black">{item.price}円</p>
        {item.userName !== "offical" ? (
          <div className="rounded-4xl bg-orange-400 px-2 py-1 text-center font-sans text-white">
            クリエイターを支援
          </div>
        ) : (
          <p className="w-36" />
        )}
      </div>

      <div className="flex flex-col items-center">
        <div className="flex items-center rounded-lg px-3 py-1 text-lg text-gray-700">
          <button
            onClick={() => apF({ quantity: -1 })}
            className={`px-2 text-xl ${item.amount === 1 ? "cursor-not-allowed text-gray-400" : "text-red-600 hover:text-red-800"}`}
            disabled={item.amount === 1}
          >
            -
          </button>
          <span className="mx-2 font-medium text-gray-800">{item.amount}</span>
          <button
            onClick={() => apF({ quantity: 1 })}
            className="px-2 text-xl text-black"
          >
            +
          </button>
        </div>
        <button
          className="mt-1 text-sm text-red-400 hover:text-red-600"
          onClick={() => apF({ remove: true })}
        >
          <Trash2 />
        </button>
      </div>
    </div>
  );
}
