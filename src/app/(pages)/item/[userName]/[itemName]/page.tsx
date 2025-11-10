import 'server-only';
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { PiStarFill, } from "react-icons/pi";
import { FaStarHalf } from "react-icons/fa";
import { LeftImage } from './ItemClient';
import { itemInfo, itemInfoType } from './action';
import { JapaneseYen } from 'lucide-react';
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
  return (
    <MainNavgation>
      <div className="flex w-full items-center justify-center">
        <LeftImage bottomImage={item?.itemImage ?? null} title={item?.title ?? "何も見つかりませんでした"}
          user={{ userImage: item?.user.userImage || null, userName: item?.user.userName ?? "このユーザーは見つかりません" }} />
        <RightInfo item={item} />
      </div>
    </MainNavgation>
  );
}

function RightInfo({ item }: { item: itemInfoType | null }) {
  const rating = '3.5';

  return (
    <div className="bg-white p-8 rounded-2xl max-w-lg w-full" >
      <p className="text-2xl font-bold text-gray-900 mb-4">{item?.title}</p>
      <Tag tag={item?.tag ?? []} rating={rating} />
      <div className='flex'>
        <JapaneseYen />
        <p className="text-xl font-bold text-gray-900 mb-3">{item?.amount}</p>
      </div>
      <button
        onClick={() => { }}
        className="bg-amber-400 hover:bg-amber-500 text-white text-2xl font-semibold px-8 py-2 rounded-full shadow-md transition mb-3"
      >
        カートに入れる
      </button>

      <div className="mt-6 space-y-2 text-gray-700 leading-relaxed">
        <p className="font-bold text-gray-900 text-lg">商品説明</p>
        <div className="h-40 overflow-hidden border border-gray-200 p-3 rounded-md bg-gray-50">
          <p className="line-clamp-6">{item?.explanation}</p>
        </div>
      </div>
    </div >
  );
}

//  星の描画
function StarRating({ rating }: { rating: number }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  const deStar = (num: number, className: string) =>
    [...Array(num)]
      .map((_, i) => <PiStarFill key={i} className={className + " text-xl"} />
      );
  return (
    <div className="flex items-center">
      {deStar(fullStars, "text-yellow-400")}
      {hasHalfStar &&
        <span className="relative">
          <PiStarFill className="text-gray-300 text-xl " />
          <FaStarHalf className=" absolute top-0 indent-0 z-10 overflow-hidden text-yellow-400 text-xl" />
        </span>
      }
      {deStar(emptyStars, "text-gray-300")}
    </div>
  );
}
const Tag = ({ tag, rating }: { tag: string[], rating: string }) => {
  return (
    <div className="flex flex-wrap items-center gap-4 mb-4" >
      <StarRating rating={parseFloat(rating)} />
      <span className="text-sm text-gray-600">({rating})</span>
      <div className="flex flex-wrap items-center gap-2">
        {tag.map((e, k) => (
          <span
            key={k}
            className="bg-gray-300 text-gray-800 px-2 py-1 rounded-full text-sm font-medium shadow-sm"
          >
            {e}
          </span>
        ))}
      </div>
    </div >
  );
}