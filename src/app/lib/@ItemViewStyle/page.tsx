import { itemview } from "@/app/types/item";
import { ReactNode } from "react";

export function ItemViewPoint({ items }: { items: itemview[] }): ReactNode {
  if (items == null) return

  return (
    <div className="size-full grid grid-cols-[repeat(auto-fill,250px)] justify-center justify-items-center items-center pr-4">
      {
        items.map((item, key) => <a href={`/item/${item.userid}/${item.itemid}`} className="pt-5 w-52 h-fit items-center justify-center flex flex-col" key={key}>
          <div className="size-50 bg-amber-100">image</div>
          <div className="w-full py-px">
            <p className="text-xl">{item.title}</p>
            <p>{item.text}</p>
            <p>￥{item.price}</p>
          </div>
        </a>)
      }
    </div>);
}