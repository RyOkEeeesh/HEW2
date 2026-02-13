"use client";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useEffect, useState } from "react";
import {
  getCart,
  getDeliveryCompanyServerAction,
  getLikeDeliveryServerAction,
  ItemInfo,
  setLikeDeliveryServerAction,
} from "../cart/action";
import { useRouter } from "next/navigation";
import { SetCheckoutCart } from "./actions";
import { useForm } from "react-hook-form";
import { PaymentForm, paymentSchema } from "./schema";
import Image from "next/image";

const paymentResolver = async (data: PaymentForm) => {
  const result = paymentSchema.safeParse(data);
  if (result.success) {
    return { values: result.data, errors: {} };
  }
  return {
    values: {},
    errors: result.error.issues.reduce(
      (allErrors: Record<string, any>, currentError) => ({
        ...allErrors,
        [currentError.path[0]]: {
          type: currentError.code,
          message: currentError.message,
        },
      }),
      {}
    ),
  };
};

export default function PaymentPage() {
  const [cartItems, setCartItems] = useState<ItemInfo[]>();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentForm>({
    defaultValues: {
      postName: "",
      postNumber: "",
      phoneNumber: "",
      address: "",
    },
    resolver: paymentResolver,
  });

  useEffect(() => {
    getCart().then((result) => setCartItems(result));
  }, []);

  const onSubmit = async (data: PaymentForm) => {
    const result = await SetCheckoutCart(data);
    if (result && result.success) {
      alert("注文が完了しました！");
      router.push("/");
    } else {
      alert(result?.error || "注文処理に失敗しました。");
    }
  };

  return (
    <MainNavgation>
      <div className="flex size-full flex-col items-center justify-center py-10">
        <h1 className="mb-8 text-3xl font-bold text-gray-800">お支払い</h1>
        <div className="flex w-full max-w-5xl flex-col gap-10 px-5 lg:flex-row">
          {/* Payment & Shipping Form */}
          <div className="flex-1 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="mb-5 text-xl font-semibold text-gray-700">
              配送先住所
            </h2>
            <div className="mb-8 grid grid-cols-1 gap-4">
              <div>
                <input
                  type="text"
                  placeholder="氏名"
                  className={`w-full rounded-lg border p-3 ${
                    errors.postName ? "border-red-500" : ""
                  }`}
                  {...register("postName")}
                />
                {errors.postName && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.postName.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="text"
                  placeholder="郵便番号"
                  className={`w-full rounded-lg border p-3 ${
                    errors.postNumber ? "border-red-500" : ""
                  }`}
                  {...register("postNumber")}
                />
                {errors.postNumber && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.postNumber.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="text"
                  placeholder="住所"
                  className={`w-full rounded-lg border p-3 ${
                    errors.address ? "border-red-500" : ""
                  }`}
                  {...register("address")}
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.address.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="text"
                  placeholder="電話番号"
                  className={`w-full rounded-lg border p-3 ${
                    errors.phoneNumber ? "border-red-500" : ""
                  }`}
                  {...register("phoneNumber")}
                />
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>
            </div>

            <h2 className="mb-5 text-xl font-semibold text-gray-700">
              お支払い情報
            </h2>
            <div className="grid grid-cols-1 gap-4">
              <input
                type="text"
                placeholder="カード番号"
                className="w-full rounded-lg border p-3"
              />
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="有効期限 (MM/YY)"
                  className="w-1/2 rounded-lg border p-3"
                />
                <input
                  type="text"
                  placeholder="CVC"
                  className="w-1/2 rounded-lg border p-3"
                />
              </div>
              <input
                type="text"
                placeholder="カード名義人"
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-96">
            <CartSummary
              cartItems={cartItems}
              onPlaceOrder={handleSubmit(onSubmit)}
            />
          </div>
        </div>
      </div>
    </MainNavgation>
  );
}

function CartSummary({
  cartItems,
  onPlaceOrder,
}: {
  cartItems: ItemInfo[] | undefined;
  onPlaceOrder: () => void;
}) {
  const subtotal =
    cartItems?.reduce((acc, item) => acc + item.price * item.amount, 0) || 0;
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
    const deliveryValue = delv?.[delvSelect]?.value || 0;
    setTotal(subtotal + deliveryValue);

    if (delv?.[delvSelect]) {
      setLikeDeliveryServerAction({ deliveryID: delv[delvSelect].companyID });
    }
  }, [delvSelect, cartItems, delv, subtotal]);

  return (
    <div className="sticky top-24 w-full rounded-xl border border-gray-200 bg-[#F5F6F2] shadow-sm">
      <h3 className="mb-4 text-lg font-bold text-gray-800">注文内容</h3>

      <div className="mb-6 flex flex-col gap-4">
        {cartItems?.map((item) => (
          <div
            key={item.productDetailID}
            className="flex gap-4 border-b border-gray-200 pb-4 last:border-0"
          >
            <div className="relative h-16 w-16 shrink-0">
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="rounded-md object-cover"
                unoptimized
              />
            </div>
            <div className="flex-1">
              <p className="line-clamp-1 max-w-52 truncate font-medium text-gray-900">
                {item.title}
              </p>
              <p className="text-sm text-gray-600">素材: {item.text}</p>
              {item.size && (
                <p className="text-sm text-gray-600">
                  サイズ: {item.size.wid}x{item.size.hed}x{item.size.dep}
                </p>
              )}
              <div className="mt-1 flex justify-between">
                <p className="text-sm text-gray-500">数量: {item.amount}</p>
                <p className="font-medium text-gray-900">
                  ￥{item.price.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 flex flex-col gap-2 border-t border-gray-300 pt-4">
        <div className="flex justify-between text-gray-600">
          <span>小計</span>
          <span>￥{subtotal}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>送料</span>
          <span>{delv?.[delvSelect].companyName}</span>
          <span>￥{delv?.[delvSelect].value}</span>
        </div>
        <div className="my-2 border-t border-gray-300"></div>
        <div className="flex justify-between text-xl font-bold text-gray-900">
          <span>合計</span>
          <span>￥{total}</span>
        </div>
      </div>

      <button
        onClick={onPlaceOrder}
        className="w-full rounded-xl bg-orange-400 py-3 font-bold text-white shadow-md transition hover:bg-orange-500"
      >
        注文を確定する
      </button>
    </div>
  );
}
