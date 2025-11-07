'use client';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';

interface ItemInfo extends ItemView {
  amount: number;
  role: 'creator' | 'other';
}

type TestData = {
  items: ItemInfo[];
}

const item: ItemInfo = {
  title: '大阪万博',
  role: 'creator',
  text: '',
  image: '/万博.png',
  price: 25100,
  userid: '12345',
  itemid: '98765',
  amount: 1,
}

const testData: TestData = {
  items: [item]
}


const recommendData = [
  { id: 1, title: 'マンホール１', image: '', text: '紹介1' },
  { id: 2, title: 'マンホール2', image: '', text: '紹介2' },
  { id: 3, title: 'マンホール3', image: '', text: '紹介3' },
  { id: 4, title: 'マンホール4', image: '', text: '紹介4' },
];

function ItemList({item} : { item: ItemInfo }) {
  const [amount, setAmount] = useState(item.amount);
  const increase = () => setAmount(prev => prev + 1);
  const decrease = () => setAmount(prev => (prev > 1 ? prev -1 : 1));

  return (
    <div className='relative p-4 m-4 h-30 w-fit rounded-lg flex items-center justify-start bg-white shadow-sm'>
      <img src={item.image} alt={`${item.title}の画像`} className='h-24 w-24 rounded-lg'/>
      <div className='flex-col p-3'>
        <p className='text-xs text-gray-400 '>出品者</p>
        <p className='text-2xl text-black w-20'>商品名</p>
        <p className='text-1xl font-medium text-black'>料金</p>
      </div>
      { item.role === 'creator' ? (
        <div className='rounded-lg bg-orange-400 w-48 text-center py-2 text-white font-medium'>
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
          <button onClick={increase} className="px-2 text-black text-xl hover:text-green-800">+</button>
        </div>
        <button className="mt-1 text-red-400 hover:text-red-600 text-sm">
          <Trash2/>
        </button>
      </div>
    </div>  
  );
}

function RecommendItem({ item }: { item: { id: number, title: string, image: string, text: string } }) {
  return (
    <div className="flex flex-col items-center justify-start bg-gray-100 rounded-lg p-3 m-2 w-40 shadow-sm hover:shadow-md transition">
      <img src={item.image} alt={item.title} className="h-24 w-24 object-cover rounded-md mb-2" />
      <p className="text-sm font-medium text-gray-800">{item.title}</p>
      <p className="text-xs text-gray-500 text-center">{item.text}</p>
    </div>
  );
}

export default function Home() {
  return (
    <MainNavgation>
      <div className='flex flex-col items-start'>
        <div className='flex w-full'>
          <div className='box-content max-h-48 w-fit rounded-lg border-2 bg-white m-5'>
            <div className='flex-col mx-auto space-y-3 w-fit'>
              { testData.items.map((item, i) => <ItemList key={i} item={item} />) }
            </div>
          </div>

          <div className="box-content h-[28rem] w-[14rem] rounded-xl border border-gray-200 bg-white m-7 shadow-sm flex flex-col justify-between">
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

            <div className="mt-auto">
              <button className="w-full bg-orange-400 text-black font-medium py-3 rounded-xl hover:bg-orange-500">
                お支払い
              </button>
            </div>
          </div>

        </div>

        <div className="w-[65%] border-2 border-0 rounded-xl p-4 mx-5 mt-8 bg-white">
          <h2 className="text-2xl font-semibold text-black mb-3">おすすめ</h2>

          <div className="h-[4px] bg-amber-300 w-full mb-5"></div>

          <div className="flex flex-row flex-wrap justify-between mt-2">
            {recommendData.map((item) => (
            <RecommendItem key={item.id} item={item} />
          ))}
          </div>
        </div>
      </div>
    </MainNavgation>
  );
}
