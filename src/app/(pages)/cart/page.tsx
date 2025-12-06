"use client";
import { ItemViewPoint } from "@/app/lib/@ItemViewStyle/page";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { ItemView } from "@/app/types/item";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getCart,
  getDeliveryCompanyServerAction,
  getLikeDeliveryServerAction,
  ItemInfo,
  setLikeDeliveryServerAction,
  updateCart,
} from "./action";
import { getItemServerAction } from "@/app/api/itemActions/getItemServerAction";

export default function Home() {
  const [cartItems, setCartItems] = useState<ItemInfo[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [item, setItem] = useState<ItemView[]>();
  const updateC = () => {
    getCart().then((result) => {
      setCartItems(result);
      setIsLoading(false);
    });
  };

  useEffect(() => {
    getItemServerAction().then((e) => {
      if (e == undefined) return;
      setItem(e);
    });
    setIsLoading(true);
    updateC();
  }, []);

  return (
    <MainNavgation>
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
          <CartSummary cartItems={cartItems} />
        </div>

        <div className="mx-5 mt-8 w-[65%] rounded-xl border-0 bg-white p-4">
          <h2 className="mb-3 text-2xl font-semibold text-black">おすすめ</h2>

          <div className="mb-5 h-[4px] w-full bg-amber-300"></div>

          <ItemViewPoint items={item} isValue={false} isExplanation={false} />
        </div>
      </div>
    </MainNavgation>
  );
}
function CartSummary({ cartItems }: { cartItems: ItemInfo[] | undefined }) {
  const [delv, setdelv] = useState<
    {
      companyID: number;
      companyName: string | null;
      value: number | null;
    }[]
  >();
  const [delvSelect, setdelvSelect] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);

  useEffect(() => {
    Promise.all([
      getDeliveryCompanyServerAction(),
      getLikeDeliveryServerAction(),
    ]).then(([deliveryCompanies, likeDelivery]) => {
      setdelv(deliveryCompanies);

      const likedCompanyID = likeDelivery?.[0]?.like;
      if (likedCompanyID != null) {
        const index = deliveryCompanies?.findIndex(
          (d) => d.companyID === likedCompanyID,
        );
        if (index !== undefined && index !== -1) {
          setdelvSelect(index);
        }
      }
    });
  }, []);

  useEffect(() => {
    const subtotal =
      cartItems?.reduce((acc, item) => acc + item.price * item.amount, 0) || 0;
    const deliveryValue = delv?.[delvSelect]?.value || 0;
    setTotal(subtotal + deliveryValue);

    if (delv?.[delvSelect]) {
      setLikeDeliveryServerAction({ deliveryID: delv[delvSelect].companyID });
    }
  }, [delvSelect, cartItems, delv]);

  return (
    <div className="flex h-auto min-h-96 w-full flex-col justify-between rounded-xl border-gray-200 bg-[#F5F6F2] shadow-sm transition-all duration-300 lg:sticky lg:top-24 lg:w-80">
      <div className="flex flex-col gap-2 px-5 pt-5">
        <p className="mb-2 text-2xl text-black">
          ￥ {total.toLocaleString()} 円
        </p>
        <div className="flex items-center gap-2">
          {delv?.map((e, k) => (
            <div
              className="cursor-pointer rounded-2xl bg-orange-200 p-2"
              key={k}
              onClick={() => setdelvSelect(k)}
            >
              <p className="text-nowrap">{e.companyName}</p>
              <p className="">{e.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-1 text-black">
          配送業者: {delv?.[delvSelect]?.companyName || "????"}
        </p>
        <p className="text-black">
          送料: ￥{delv?.[delvSelect]?.value || "????"}
        </p>
        <div className="mt-3">
          <p className="text-black">お届け先: </p>
          <p className="text-black">到着日: </p>
        </div>
      </div>

      <a
        href="/payment"
        className="block w-full rounded-xl bg-orange-400 py-3 text-center font-medium text-black hover:bg-orange-500"
      >
        お支払い
      </a>
    </div>
  );
}
function ItemList({
  item,
  funcUpdate,
}: {
  item: ItemInfo;
  funcUpdate: Function;
}) {
  const apF = (
    action:
      | {
          quantity: number;
        }
      | {
          remove: boolean;
        },
  ) => {
    updateCart({ productDetailID: item.productDetailID, action });
    funcUpdate();
  };
  return (
    <div className="flex h-30 items-center justify-between rounded-xl bg-[#F5F6F2] p-5 md:w-full lg:w-fit">
      <div className="size-24">
        <img
          src={item.image}
          alt={`${item.title}の画像`}
          className="size-full object-cover"
        />
      </div>
      <div className="flex-col p-2">
        <p className="w-fit truncate text-xs text-gray-400">{item.userName}</p>
        <p className="w-fit truncate text-2xl text-black">{item.title}</p>
        <p className="text-1xl w-fit font-medium text-black">{item.price}</p>
        {item.userName !== "offical" ? (
          <div className="rounded-4xl bg-orange-400 px-2 py-1 text-center font-sans text-white">
            クリエイターを支援
          </div>
        ) : (
          <p className="w-[9rem]" />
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
