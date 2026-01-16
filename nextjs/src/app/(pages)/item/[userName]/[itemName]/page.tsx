import "server-only";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { PiStarFill } from "react-icons/pi";
import { FaStarHalf } from "react-icons/fa";
import LeftImage from "./ItemClient";
import { itemInfo, itemInfoType } from "./action";
import AddCart from "./addCartClient";
import ItemsLists from "./listImtes";
import { getAuth } from "@/app/actions/user/utilities/authentication";
import { isFavorite } from "@/app/actions/itemActions/favorite";
type Props = {
  params: Promise<{
    userName: string;
    itemName: string;
  }>;
};

export default async function ItemPage({ params }: Props) {
  const p = await params;
  const userName = decodeURIComponent(p.userName);
  const itemName = decodeURIComponent(p.itemName);
  const item = await itemInfo({ userName, productName: itemName });
  const session = await getAuth();
  let isLiked = false;
  let userId: number | undefined = undefined;

  if (session.data && item) {
    userId = session.data;
    const likeStatus = await isFavorite(userId, item.productID);
    isLiked = likeStatus.liked;
  }

  return (
    <MainNavgation>
      <>
        <div className="mt-5 flex w-full items-center justify-center gap-5">
          {item ? (
            <LeftImage
              bottomImage={item.itemImage}
              title={item.title}
              user={{
                userImage: item.user.userImage,
                userName: item.user.userName,
              }}
              productId={item.productID}
              userId={userId}
              initialLiked={isLiked}
            />
          ) : (
            <></>
          )}
          <RightInfo item={item} />
        </div>
        <ItemsLists />
      </>
    </MainNavgation>
  );
}

function RightInfo({ item }: { item: itemInfoType | null }) {
  const rating = "3.5";

  return (
    <div className="w-full max-w-lg rounded-2xl bg-white text-wrap wrap-anywhere">
      <p className="mb-4 text-2xl font-bold text-gray-900">{item?.title}</p>
      <Tag tag={item?.tag ?? []} rating={rating} />
      <div className="flex"></div>
      <AddCart item={item} />

      <div className="mt-6 space-y-2 leading-relaxed text-gray-700">
        <p className="text-lg font-bold text-gray-900">商品説明</p>
        <div className="h-40 overflow-hidden rounded-md border border-gray-200 bg-gray-50 p-3">
          <p className="line-clamp-6">{item?.explanation}</p>
        </div>
      </div>
    </div>
  );
}

//  星の描画
function StarRating({ rating }: { rating: number }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  const deStar = (num: number, className: string) =>
    [...Array(num)].map((_, i) => (
      <PiStarFill key={i} className={className + " text-xl"} />
    ));
  return (
    <div className="flex items-center">
      {deStar(fullStars, "text-yellow-400")}
      {hasHalfStar && (
        <span className="relative">
          <PiStarFill className="text-xl text-gray-300" />
          <FaStarHalf className="absolute top-0 z-10 overflow-hidden indent-0 text-xl text-yellow-400" />
        </span>
      )}
      {deStar(emptyStars, "text-gray-300")}
    </div>
  );
}
const Tag = ({ tag, rating }: { tag: string[]; rating: string }) => {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-4">
      <StarRating rating={parseFloat(rating)} />
      <span className="text-sm text-gray-600">({rating})</span>
      <div className="flex flex-wrap items-center gap-2">
        {tag.map((e, k) => (
          <span
            key={k}
            className="rounded-full bg-gray-300 px-2 py-1 text-sm font-medium text-gray-800 shadow-sm"
          >
            {e}
          </span>
        ))}
      </div>
    </div>
  );
};
