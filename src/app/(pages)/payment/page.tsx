'use client';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { useEffect, useState } from 'react';
import { getCart, getDeliveryCompanyServerAction, getLikeDeliveryServerAction, ItemInfo, setLikeDeliveryServerAction } from '../cart/action';
import { useRouter } from 'next/navigation';
import { SetCheckoutCart } from './actions';

export default function PaymentPage() {
  const [cartItems, setCartItems] = useState<ItemInfo[]>();
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    getCart().then((result) => {
      setCartItems(result);
      setIsLoading(false);
    });
  }, []);

  const handlePlaceOrder = async () => {
    const result = await SetCheckoutCart();
    if (result && result.success) {
      alert('注文が完了しました！');
      router.push('/');
    } else {
      alert('注文処理に失敗しました。');
    }
  };

  return (
    <MainNavgation>
      <div className="size-full flex flex-col items-center justify-center py-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">お支払い</h1>
        <div className="w-full max-w-5xl flex flex-col lg:flex-row gap-10 px-5">

          {/* Payment & Shipping Form */}
          <div className="flex-1 bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold mb-5 text-gray-700">配送先住所</h2>
            <div className="grid grid-cols-1 gap-4 mb-8">
              <input type="text" placeholder="氏名" className="border p-3 rounded-lg w-full" />
              <input type="text" placeholder="郵便番号" className="border p-3 rounded-lg w-full" />
              <input type="text" placeholder="住所" className="border p-3 rounded-lg w-full" />
              <input type="text" placeholder="電話番号" className="border p-3 rounded-lg w-full" />
            </div>

            <h2 className="text-xl font-semibold mb-5 text-gray-700">お支払い情報</h2>
            <div className="grid grid-cols-1 gap-4">
              <input type="text" placeholder="カード番号" className="border p-3 rounded-lg w-full" />
              <div className="flex gap-4">
                <input type="text" placeholder="有効期限 (MM/YY)" className="border p-3 rounded-lg w-1/2" />
                <input type="text" placeholder="CVC" className="border p-3 rounded-lg w-1/2" />
              </div>
              <input type="text" placeholder="カード名義人" className="border p-3 rounded-lg w-full" />
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-96">
            <CartSummary cartItems={cartItems} onPlaceOrder={handlePlaceOrder} />
          </div>
        </div>
      </div>
    </MainNavgation>
  );
}

function CartSummary({ cartItems, onPlaceOrder }: { cartItems: ItemInfo[] | undefined, onPlaceOrder: () => void }) {
  const subtotal = cartItems?.reduce((acc, item) => acc + item.price * item.amount, 0) || 0;
  const [delv, setdelv] = useState<{
    companyID: number,
    companyName: string | null,
    value: number | null,
  }[]>();
  const [delvSelect, setdelvSelect] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  useEffect(() => {
    Promise.all([
      getDeliveryCompanyServerAction(),
      getLikeDeliveryServerAction()
    ]).then(([deliveryCompanies, likeDelivery]) => {
      setdelv(deliveryCompanies);

      const likedCompanyID = likeDelivery?.[0]?.like;
      if (likedCompanyID != null) {
        const index = deliveryCompanies?.findIndex(d => d.companyID === likedCompanyID);
        if (index !== undefined && index !== -1) {
          setdelvSelect(index);
        }
      }
    });
  }, [])
  useEffect(() => {

    const deliveryValue = delv?.[delvSelect]?.value || 0;
    setTotal(subtotal + deliveryValue);

    if (delv?.[delvSelect]) {
      setLikeDeliveryServerAction({ deliveryID: delv[delvSelect].companyID });
    }
  }, [delvSelect, cartItems, delv]);


  return (
    <div className="w-full rounded-xl border border-gray-200 bg-[#F5F6F2] shadow-sm p-6 sticky top-24">
      <h3 className="text-lg font-bold text-gray-800 mb-4">注文内容</h3>

      <div className="flex flex-col gap-4 mb-6">
        {cartItems?.map((item, index) => (
          <div key={index} className="flex gap-4 border-b border-gray-200 pb-4 last:border-0">
            <img src={item.image} alt={item.title} className="w-16 h-16 object-cover rounded-md" />
            <div className="flex-1">
              <p className="font-medium text-gray-900 line-clamp-1">{item.title}</p>
              <p className="text-sm text-gray-600">素材: {item.text}</p>
              {item.size && (
                <p className="text-sm text-gray-600">
                  サイズ: {item.size.wid}x{item.size.hed}x{item.size.dep}
                </p>
              )}
              <div className="flex justify-between mt-1">
                <p className="text-sm text-gray-500">数量: {item.amount}</p>
                <p className="font-medium text-gray-900">￥{item.price.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 mb-6 border-t border-gray-300 pt-4">
        <div className="flex justify-between text-gray-600">
          <span>小計</span>
          <span>￥{subtotal}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>送料</span>
          <span>{delv?.[delvSelect].companyName}</span>
          <span>￥{delv?.[delvSelect].value}</span>
        </div>
        <div className="border-t border-gray-300 my-2"></div>
        <div className="flex justify-between text-xl font-bold text-gray-900">
          <span>合計</span>
          <span>￥{total}</span>
        </div>
      </div>

      <button
        onClick={onPlaceOrder}
        className="w-full bg-orange-400 text-white font-bold py-3 rounded-xl hover:bg-orange-500 transition shadow-md"
      >
        注文を確定する
      </button>
    </div>
  );
}
