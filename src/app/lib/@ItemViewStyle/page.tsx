import { ItemView } from "@/app/types/item";
import { ReactNode } from "react";

export function ItemViewPoint({
  items,
  isExplanation = true,
  isValue = true,
  isTitle = true,
}: {
  items: ItemView[] | undefined;
  isExplanation?: boolean;
  isValue?: boolean;
  isTitle?: boolean;
}): ReactNode {
  if (items == null) return;

  return (
    <div className="grid size-full grid-cols-[repeat(auto-fill,250px)] items-center justify-center justify-items-center pr-4">
      {items.map((item, key) => (
        <a
          href={`/item/${item.userName}/${item.title}`}
          className="flex h-fit w-52 flex-col items-center justify-center pt-5"
          key={key}
        >
          <img src={item.image} alt={item.title} />
          <div className="w-full py-px">
            {isTitle ? (
              <p className="w-fit max-w-52 truncate text-xl">{item.title}</p>
            ) : null}
            {isExplanation ? (
              <p className="w-fit max-w-52 truncate text-xl">{item.text}</p>
            ) : null}
            {isValue ? <p>￥{item.price}</p> : null}
          </div>
        </a>
      ))}
    </div>
  );
}
