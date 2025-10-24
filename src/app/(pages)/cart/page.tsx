'use client';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { useState } from 'react';

interface ItemInfo extends ItemView {
  amount: number;
}

type TestData = {
  items: ItemInfo[]
}

const item: ItemInfo = {
  title: '大阪万博',
  text: '',
  image: '/万博.png',
  price: 25100,
  userid: '12345',
  itemid: '98765',
  amount: 2,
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
    <div className='relative p-4 m-4 h-30 w-100 rounded-lg flex items-center justify-start bg-amber-50'>
      <img src={item.image} alt={`${item.title}の画像`} className='h-25 w-25'/>
      <div className='flex-col p-3'>
        <p className='text-xs text-black '>出品者</p>
        <p className='text-2xl text-blue-500 w-20'>商品名</p>
        <p className='text-1xl font-medium text-amber-200'>料金</p>
      </div>
      <div className="flex flex-col items-center">
        <div className="flex items-center border-2 border-red-400 rounded-lg px-3 py-1 text-lg text-gray-700">
          <button onClick={decrease} className="px-2 text-red-600 text-xl hover:text-red-800">-</button>
          <span className="mx-2 text-gray-800 font-medium">{amount}</span>
          <button onClick={increase} className="px-2 text-green-600 text-xl hover:text-green-800">+</button>
        </div>
        <button className="mt-1 text-red-400 hover:text-red-600 text-sm">
          🗑️
        </button>
      </div>
    </div>  
  );
}


export default function Home(){
    return <MainNavgation>
        <div className='box-content h-auto w-130 rounded-lg border-2 bg-red-400 m-15' >
            <div className='flex-col mx-auto space-y-3'>
                {
                  testData.items.map((item, i) => <ItemList key={i} item={item} />)
                }
            </div>
        </div>
    </MainNavgation>
}
