import { ItemView } from "@/app/types/item";
import { ReactNode } from "react";

export function ItemViewPoint({ items, isExplanation = true, isValue = true, isTitle = true }: { items: ItemView[] | undefined, isExplanation?: boolean, isValue?: boolean, isTitle?: boolean }): ReactNode {
  if (items == null) return

  return (
    <div className="size-full grid grid-cols-[repeat(auto-fill,250px)] justify-center justify-items-center items-center pr-4">
      {
        items.map((item, key) => <a href={`/item/${item.userName}/${item.title}`} className="pt-5 w-52 h-fit items-center justify-center flex flex-col" key={key}>
          <img src={item.image} alt={item.title} />
          <div className="w-full py-px">
            {isTitle ? <p className="text-xl">{item.title}</p> : null}
            {isExplanation ? <p>{item.text}</p> : null}
            {isValue ? <p>￥{item.price}</p> : null}
          </div>
        </a>)
      }
    </div>);
}