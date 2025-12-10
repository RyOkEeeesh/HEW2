'use client'
import { redirect } from "next/navigation";
import { addCartServerAction, itemInfoType } from "./action";
import { useState } from "react";
import { JapaneseYen } from "lucide-react";

export default function AddCart({ item }: { item: itemInfoType | null }) {
  const [material, setMaterial] = useState(0);
  const click = async () => {
    if (item == null) return;
    // 最初の利用可能なitemIDを取得
    if (!item.material || item.material.length === 0) {
      console.error("利用可能なアイテムがありません");
      return;
    }
    await addCartServerAction({
      userName: item.user.userName,
      productName: item.title,
      itemID: item.material[material].materialID,
    }).then((res) => {
      if (res == null) {
        return;
      }
      if (res == 200) {
        redirect("/cart");
      }
    });
  }
  return (
    <div>
      <div className=" flex">
        <JapaneseYen />
        <p className="text-xl font-bold text-gray-900 mb-3">{((item?.amount ?? 0) + (item?.material[material]?.amount ?? 0))}</p>
      </div>
      <div className="flex">
        {item?.material.map((e, k) => <div key={k}
          className="size-20 gap-2" onClick={() => setMaterial(k)}>
          <div className=" flex flex-col">
            {e.materialName}
            {e.size.height}*{e.size.width}*{e.size.depth}
          </div>
          {e.amount}
        </div>)}
      </div>
      <button
        onClick={() => click()}
        className="bg-amber-400 hover:bg-amber-500 text-white text-2xl font-semibold px-8 py-2 rounded-full shadow-md transition mb-3"
      >
        カートに入れる
      </button>
    </div>
  );
}