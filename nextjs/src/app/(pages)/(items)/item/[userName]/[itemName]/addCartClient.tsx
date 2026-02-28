'use client';
import { useState } from 'react';
import { JapaneseYen } from 'lucide-react';
import { ItemInfoType } from './type';
import { addCartLoginServerAction } from './action';
import { redirect } from 'next/navigation';

export default function AddCart({ item }: { item: ItemInfoType }) {
  const [material, setMaterial] = useState(0);
  const [login, setLogin] = useState<boolean>(false);
  const click = async () => {
    setLogin(false);
    if (item == null) return;
    if (!item.material || item.material.length === 0) {
      console.error('利用可能なアイテムがありません');
      return;
    }
    await addCartLoginServerAction({
      productID: item.productID,
      itemID: item.material[material].materialID,
    });
    redirect('/cart');
  };
  return (
    <div className="flex w-fit flex-col gap-5">
      <div className="flex">
        <JapaneseYen />
        <p className="mb-3 text-xl font-bold text-gray-900">
          {(item?.amount ?? 0) + (item?.material[material]?.price ?? 0)}
        </p>
      </div>
      <div className="flex w-fit gap-2">
        {item?.material.map((e, k) => (
          <div
            key={k}
            className={`flex min-h-15 w-30 flex-col rounded-2xl border-2 p-2 text-center ${material == k ? 'border-yellow-400' : 'border-gray-500'}`}
            onClick={() => setMaterial(k)}
          >
            <div className="flex flex-col">
              <p className="text-start">{e.materialName}</p>
              <p> 高さ:{e.size.hed}</p>
              <p>横幅:{e.size.wid}</p>
              <p>奥行き:{e.size.dep}</p>
            </div>
            <div className="flex w-full justify-end">
              <p className="w-fit border-b-2 px-2">{e.price}円</p>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => click()}
        className="mb-3 rounded-full bg-amber-400 px-8 py-2 text-2xl font-semibold text-white shadow-md transition hover:bg-amber-500"
      >
        カートに入れる
        {login ? <span className="block text-sm text-red-400">ログインしてください</span> : null}
      </button>
    </div>
  );
}
