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

function ItemList({item} : {
  item: ItemInfo
}) {
  const [amount, setAmount] = useState(item.amount);

  const increase = () => setAmount(prev => prev + 1);
  const decrease = () => setAmount(prev => (prev > 1 ? prev -1 : 1));

  return (
    <div className='relative p-4 m-4 h-30 w-fit rounded-lg flex items-center justify-start bg-white'>
      <img src={item.image} alt={`${item.title}の画像`} className='h-25 w-25'/>
      <div className='flex-col p-3'>
        <p className='text-xs text-gray-400 '>出品者</p>
        <p className='text-2xl text-black w-20'>商品名</p>
        <p className='text-1xl font-medium text-black'>料金</p>
      </div>
      { item.role === 'creator' ? <div className='rounded-lg bg-orange-400 w-48'><p>クリエーターを支援</p></div> : <p className='w-[9rem]'></p> }
      <div className="flex flex-col items-center ">
        <div className="flex items-center  rounded-lg px-3 py-1 text-lg text-gray-700">
        <button onClick={decrease}
          className={`px-2 text-xl ${amount === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-red-600 hover:text-red-800'}`} disabled={amount === 1}>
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


export default function Home(){
    return <MainNavgation>
      <div className='flex  w-auto h-auto'>
        <div className='box-content max-h-48 w-fit rounded-lg border-2 bg-white m-5' >
            <div className='flex-col mx-auto space-y-3 w-fit'>
                {
                  testData.items.map((item, i) => <ItemList key={i} item={item} />)
                }
            </div>
        </div>
        <div className='box-content h-96 w-48 rounded-lg border-2 bg-white m-7 '>
          <div>
            <p className="text-2xl  text-black">￥  円</p>
            <p className='text-black'>消費税: xxxx</p>
            <p className="mt-2 text-black">配送業者: </p>
            <p className='text-black'>送料: xxxx</p>
            <div className="mt-4">
              <p className='text-black'>お届け先: </p>
              <p className='text-black'>到着日</p>
            </div>
          </div>
 
          <button className="w-48 absolute bottom-4 bg-orange-400 text-black font-medium py-3 rounded-full hover:bg-orange-500 ">
            お支払い
          </button>
        </div>
      </div>
    </MainNavgation>
}
