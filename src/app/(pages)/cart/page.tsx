'use client';
import { ItemViewPoint } from '@/app/lib/@ItemViewStyle/page';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCart, getDeliveryCompanyServerAction, getLikeDeliveryServerAction, ItemInfo, setLikeDeliveryServerAction, updateCart } from './action';
import { getItemServerAction } from '@/app/api/itemActions/getItemServerAction';



export default function Home() {
  const [cartItems, setCartItems] = useState<ItemInfo[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [item, setItem] = useState<ItemView[]>();
  const updateC = () => {
    getCart().then((result) => {
      setCartItems(result);
      setIsLoading(false);
    })
  }

  useEffect(() => {
    getItemServerAction().then((e) => {
      if (e == undefined)
        return;
      setItem(e);
    });
    setIsLoading(true);
    updateC();
  }, []);




  return (
    <MainNavgation>
      <div className='size-full flex flex-col items-center justify-center '>
        <div className='w-full flex justify-center gap-10 pt-10
                        flex-col items-center
                        lg:flex-row lg:items-start'>
          <div className='w-full h-full lg:w-auto rounded-lg flex flex-col gap-5'>
            {
              cartItems?.length ? cartItems.map((item, i) => <ItemList key={i} item={item} funcUpdate={updateC} />) :
                <div className='h-full w-full flex flex-col items-center justify-center'><p className='text-2xl'>カートには何も入っていません</p></div>
            }
          </div>
          <CartSummary cartItems={cartItems} />
        </div>

        <div className="w-[65%] border-0 rounded-xl p-4 mx-5 mt-8 bg-white">
          <h2 className="text-2xl font-semibold text-black mb-3">おすすめ</h2>

          <div className="h-[4px] bg-amber-300 w-full mb-5"></div>

          <ItemViewPoint items={item} isValue={false} isExplanation={false} />
        </div>
      </div>
    </MainNavgation>
  );
}
function CartSummary({ cartItems }: { cartItems: ItemInfo[] | undefined }) {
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
  }, []);

  useEffect(() => {
    const subtotal = cartItems?.reduce((acc, item) => acc + item.price * item.amount, 0) || 0;
    const deliveryValue = delv?.[delvSelect]?.value || 0;
    setTotal(subtotal + deliveryValue);

    if (delv?.[delvSelect]) {
      setLikeDeliveryServerAction({ deliveryID: delv[delvSelect].companyID });
    }
  }, [delvSelect, cartItems, delv]);


  return (
    <div className="w-full lg:w-80 min-h-96 h-auto rounded-xl border-gray-200 bg-[#F5F6F2] shadow-sm flex flex-col justify-between lg:sticky lg:top-24 transition-all duration-300">
      <div className="flex flex-col gap-2 px-5 pt-5">
        <p className="text-2xl text-black mb-2">￥ {total.toLocaleString()} 円</p>
        <div className='flex items-center gap-2'>
          {
            delv?.map((e, k) =>
              <div className=' rounded-2xl bg-orange-200 p-2 cursor-pointer' key={k} onClick={() => setdelvSelect(k)}>
                <p className='text-nowrap'>{e.companyName}</p>
                <p className=''>{e.value}</p>
              </div>)
          }
        </div>
        <p className="mt-1 text-black">配送業者: {delv?.[delvSelect]?.companyName || "????"}</p>
        <p className="text-black">送料: ￥{delv?.[delvSelect]?.value || "????"}</p>
        <div className="mt-3">
          <p className="text-black">お届け先: </p>
          <p className="text-black">到着日: </p>
        </div>
      </div>

      <a href="/payment"
        className="w-full block text-center bg-orange-400 text-black font-medium py-3 rounded-xl hover:bg-orange-500">
        お支払い
      </a>
    </div>
  );
}
function ItemList({ item, funcUpdate }: { item: ItemInfo, funcUpdate: Function }) {
  const apF = (action: {
    quantity: number;
  } | {
    remove: boolean;
  }) => {
    updateCart({ productDetailID: item.productDetailID, action });
    funcUpdate();
  }
  return (
    <div className='h-30 lg:w-fit md:w-full flex items-center justify-between bg-[#F5F6F2] p-5 rounded-xl'>
      <div className='size-24'><img src={item.image} alt={`${item.title}の画像`} className='size-full object-cover' /></div>
      <div className='flex-col p-2'>
        <p className='text-xs text-gray-400 truncate w-fit'>{item.userName}</p>
        <p className='text-2xl text-black truncate w-fit'>{item.title}</p>
        <p className='text-1xl font-medium text-black w-fit'>{item.price}</p>
        {item.userName !== "offical" ? (
          <div className='rounded-4xl font-sans bg-orange-400 px-2 text-center py-1 text-white'>
            クリエイターを支援
          </div>
        ) : <p className='w-[9rem]' />
        }
      </div>

      <div className="flex flex-col items-center ">
        <div className="flex items-center rounded-lg px-3 py-1 text-lg text-gray-700">
          <button
            onClick={() => apF({ quantity: -1 })}
            className={`px-2 text-xl ${item.amount === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-red-600 hover:text-red-800'}`}
            disabled={item.amount === 1}>
            -
          </button>
          <span className="mx-2 text-gray-800 font-medium">{item.amount}</span>
          <button onClick={() => apF({ quantity: 1 })} className="px-2 text-black text-xl">+</button>
        </div>
        <button className="mt-1 text-red-400 hover:text-red-600 text-sm" onClick={() => apF({ remove: true })}>
          <Trash2 />
        </button>
      </div>
    </div>
  );
}
