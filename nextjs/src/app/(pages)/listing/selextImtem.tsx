"use client";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { getMyItems } from "./action";
import Image from "next/image";

export default function SelectItem({
  isSelect,
  setIsSelect,
}: {
  isSelect: {
    isActiveWindow: boolean;
    selectItem: string | undefined;
  };
  setIsSelect: Dispatch<
    SetStateAction<{
      isActiveWindow: boolean;
      selectItem: string | undefined;
    }>
  >;
}) {
  const [def, setDef] = useState<string>();
  const [items, setItems] = useState<
    { image: string; id: string }[] | undefined
  >();
  useEffect(() => {
    setDef(isSelect.selectItem);
    getMyItems().then((e) => {
      setItems(e);
    });
  }, []);
  return (
    <div
      className="nv absolute inset-0 z-10 flex w-full flex-col items-center justify-center bg-gray-500/25 backdrop-blur-lg"
      onClick={() => setIsSelect({ selectItem: def, isActiveWindow: false })}
    >
      <div
        className="h-[70vh] w-[90vw] rounded-2xl bg-white p-5 drop-shadow-2xl backdrop-blur-3xl"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="flex size-[95%] flex-wrap gap-5">
          {items?.map((item, key) => (
            <div
              onClick={() =>
                setIsSelect((e) => ({ ...e, selectItem: item.id }))
              }
              key={key}
              className={`relative z-20 h-52 w-52 rounded-3xl drop-shadow-2xl ${isSelect.selectItem == item.id ? "border-4 border-amber-400" : null}`}
            >
              <Image
                src={item.image}
                alt={item.id}
                fill
                className="-z-10 rounded-2xl object-cover"
                unoptimized
              />
            </div>
          ))}
        </div>
        <div className="h-10 w-full">
          <div className="h-2 w-full rounded-full bg-[#D9D9D9]"></div>
          <div className="flex h-10 items-center justify-center gap-5">
            <button
              className="h-10"
              onClick={() =>
                setIsSelect({ isActiveWindow: false, selectItem: def })
              }
            >
              戻る
            </button>
            <button
              onClick={() =>
                setIsSelect((e) => ({ ...e, isActiveWindow: false }))
              }
            >
              決定
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
