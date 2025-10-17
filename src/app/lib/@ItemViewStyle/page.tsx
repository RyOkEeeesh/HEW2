import { itemview } from "@/app/types/item";
import { ReactNode } from "react";

export function ItemViewPoint({ items }: { items: itemview[] }): ReactNode {
  if (items == null) return [];

  return (
    <div className="w-full h-fit grid grid-cols-[repeat(auto-fill,300px)] gap-10 justify-center">
      {
        items.map((item, key) => <div className=" rounded-2xl size-72 items-center justify-center flex flex-col" key={key}>
          <div className="size-[80%] bg-amber-100">image</div>
          <div className="w-[80%] py-px">
            <p className="text-xl">{item.title}</p>
            <p>{item.text}</p>
            <p>￥{item.price}</p>
          </div>
        </div>)
      }
    </div>);
}