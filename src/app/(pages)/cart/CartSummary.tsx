"use client";
import { useEffect, useState } from "react";
import {
  getDeliveryCompanyServerAction,
  getLikeDeliveryServerAction,
  setLikeDeliveryServerAction,
  ItemInfo,
} from "./action";

export function CartSummary({
  cartItems,
  initialDeliveryCompanies,
  initialLikeDelivery,
}: {
  cartItems: ItemInfo[] | undefined;
  initialDeliveryCompanies: {
    companyID: number;
    companyName: string | null;
    value: number | null;
  }[] | undefined;
  initialLikeDelivery: { like: number | null }[] | undefined;

}) {
  const [delv, setdelv] = useState(initialDeliveryCompanies);
  const [delvSelect, setdelvSelect] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);

  useEffect(() => {
    // If initial data is missing, we might still want to fetch it, or just rely on props.
    // Ideally props are enough.
    if (!initialDeliveryCompanies) {
      getDeliveryCompanyServerAction().then(setdelv);
    }
  }, [initialDeliveryCompanies]);

  useEffect(() => {
    if (initialDeliveryCompanies && initialLikeDelivery) {
      const likedCompanyID = initialLikeDelivery?.[0]?.like;
      if (likedCompanyID != null) {
        const index = initialDeliveryCompanies?.findIndex(
          (d) => d.companyID === likedCompanyID,
        );
        if (index !== undefined && index !== -1) {
          setdelvSelect(index);
        }
      }
    } else if (!initialDeliveryCompanies || !initialLikeDelivery) {
      // Fallback if data wasn't passed initially (shouldn't happen with correct server fetch)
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
    }
  }, []);

  useEffect(() => {
    const subtotal =
      cartItems?.reduce((acc, item) => acc + item.price * item.amount, 0) || 0;
    const deliveryValue = delv?.[delvSelect]?.value || 0;
    setTotal(subtotal + deliveryValue);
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
              onClick={() => {
                setdelvSelect(k);
                setLikeDeliveryServerAction({ deliveryID: e.companyID });
              }}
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
