"use client"
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useState } from "react";
import { FaRegHeart, FaHeart } from "react-icons/fa";

type Props = {
  params: Promise<{
    userid: string;
    itemid: string;
  }>;
};

export default function FavoritePage() {
    const [favorite, setFavorite] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    // 商品情報
	const initialItems = [
		{
  		itemImage: "/manhole_osaka.png",
  		itemName: "万博マンホール",
		price: "500"
		},
		{
			itemImage: "/manhole_osaka.png",
			itemName: "万博マンホール2",
			price: "300"
		},
		{
			itemImage: "/manhole_osaka.png",
			itemName: "万博マンホール3",
			price: "700"
		},
		];
		const [favorites,setFavorites] = useState<{ [key: number]: boolean }>({});

	return(
		<MainNavgation>
      <div className="flex w-full justify-around">



		</div>
		</MainNavgation>
	);
}