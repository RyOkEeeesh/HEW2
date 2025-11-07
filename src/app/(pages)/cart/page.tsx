'use client';
import { ItemViewPoint } from '@/app/lib/@ItemViewStyle/page';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCart, ItemInfo, updateCart } from './action';



export default function Home() {
  const [cartItems, setCartItems] = useState<ItemInfo[]>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    getCart().then((result) => {
      setCartItems(result);
      setIsLoading(false);
    })
  }, []);



  const recommendData: ItemView[] = [
    { userid: 1, title: 'マンホール１', image: '', text: '紹介1', price: 0, itemid: 1 },
    { userid: 2, title: 'マンホール2', image: '', text: '紹介2', price: 0, itemid: 2 },
    { userid: 3, title: 'マンホール3', image: '', text: '紹介3', price: 0, itemid: 3 },
    { userid: 4, title: 'マンホール4', image: '', text: '紹介4', price: 0, itemid: 4 },
  ];

  return (
    <MainNavgation>
      <div className='size-full flex flex-col items-center justify-center '>
        <div className='w-full flex justify-center gap-10 pt-10
                        flex-col items-center
                        lg:flex-row lg:items-start'>
          <div className='w-full h-full lg:w-auto rounded-lg flex flex-col gap-5'>
            {
              cartItems?.length ? cartItems.map((item, i) => <ItemList key={i} item={item} />) :
                <div className='h-full w-full flex flex-col items-center justify-center'><p className='text-2xl'>カートには何も入っていません</p></div>
            }
          </div>
          <CartSummary />
        </div>

        <div className="w-[65%] border-0 rounded-xl p-4 mx-5 mt-8 bg-white">
          <h2 className="text-2xl font-semibold text-black mb-3">おすすめ</h2>

          <div className="h-[4px] bg-amber-300 w-full mb-5"></div>

          <ItemViewPoint items={recommendData} isValue={false} isExplanation={false} />
        </div>
      </div>
    </MainNavgation>
  );
}
function CartSummary() {
  return (
    <div className="w-full lg:w-52 min-h-96 h-auto rounded-xl border-gray-200 bg-[#F5F6F2] shadow-sm flex flex-col justify-between lg:sticky lg:top-24 transition-all duration-300">
      <div className="flex flex-col gap-2 px-5 pt-5">
        <p className="text-2xl text-black mb-2">￥ 円</p>
        <p className="text-black">消費税: </p>
        <p className="mt-1 text-black">配送業者: </p>
        <p className="text-black">送料: </p>
        <div className="mt-3">
          <p className="text-black">お届け先: </p>
          <p className="text-black">到着日: </p>
        </div>
      </div>

      <button className="w-full bg-orange-400 text-black font-medium py-3 rounded-xl hover:bg-orange-500">
        お支払い
      </button>
    </div>
  );
}
function ItemList({ item }: { item: ItemInfo }) {
  const [amount, setAmount] = useState(item.amount);
  const increase = () => setAmount(prev => prev + 1);
  const decrease = () => setAmount(prev => (prev > 1 ? prev - 1 : 1));

  return (
    <div className='h-30 lg:w-fit md:w-full flex items-center justify-between bg-[#F5F6F2] p-5 rounded-xl'>
      <div className='size-24'><img src={item.image} alt={`${item.title}の画像`} className='size-full object-cover' /></div>
      <div className='flex-col p-3'>
        <p className='text-xs text-gray-400 '>出品者</p>
        <p className='text-2xl text-black w-20'>商品名</p>
        <p className='text-1xl font-medium text-black'>料金</p>
      </div>
      {item.userid === 0 ? (
        <div className='rounded-4xl bg-orange-400 w-48 text-center py-1 text-white font-medium'>
          クリエイターを支援
        </div>
      ) : (
        <p className='w-[9rem]'></p>
      )}
      <div className="flex flex-col items-center ">
        <div className="flex items-center rounded-lg px-3 py-1 text-lg text-gray-700">
          <button
            onClick={decrease}
            className={`px-2 text-xl ${amount === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-red-600 hover:text-red-800'}`}
            disabled={amount === 1}>
            -
          </button>
          <span className="mx-2 text-gray-800 font-medium">{amount}</span>
          <button onClick={increase} className="px-2 text-black text-xl">+</button>
        </div>
        <button className="mt-1 text-red-400 hover:text-red-600 text-sm" onClick={() => { }}>
          <Trash2 />
        </button>
      </div>
    </div>
  );
}
