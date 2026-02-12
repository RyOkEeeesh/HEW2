import { ItemView } from "@/app/types/item";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import LikeButton from "@/app/components/LikeButton";

export default function ItemViewPoint({
  items,
  isExplanation = true,
  isValue = true,
  isTitle = true,
  userId,
  likedItems,
}: {
  items: ItemView[] | undefined;
  isExplanation?: boolean;
  isValue?: boolean;
  isTitle?: boolean;
  userId?: number;
  likedItems?: Set<number>;
}): ReactNode {
  if (items == null) return null;

  return (
    <div className="grid size-full grid-cols-[repeat(auto-fill,250px)] items-center justify-center justify-items-center pr-4">
      {items.map((item) => (
        <div key={item.id} className="relative">
          <Link
            href={`/item/${item.userName}/${item.title}`}
            className="flex h-fit w-52 flex-col items-center justify-center pt-5"
          >
            <div className="relative aspect-square w-full">
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="w-full py-px">
              {isTitle ? (
                <p className="w-fit max-w-52 truncate text-xl">{item.title}</p>
              ) : null}
              {isExplanation ? (
                <p className="w-fit max-w-52 truncate text-xl">{item.text}</p>
              ) : null}
              {isValue ? <p>￥{item.price}</p> : null}
            </div>
          </Link>
          {userId && (
            <LikeButton
              productId={item.id}
              userId={userId}
              initialLiked={likedItems?.has(item.id) ?? false}
            />
          )}
        </div>
      ))}
    </div>
  );
}
