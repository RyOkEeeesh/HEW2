"use client";
import { useEffect, useState } from "react";
import MainNavgation from "./lib/@MainNavgation/page";
import Slider from "./lib/@slider/page";
import { createSlider } from "./types/slider";
import { ItemView } from "./types/item";
import { ItemViewPoint } from "./lib/@ItemViewStyle/page";
import { getItemServerAction } from "./api/itemActions/getItemServerAction";
import { useSearchParams } from "next/navigation";

export default function Home() {
  // localhost/ ←の場所
  const [item, setItem] = useState<ItemView[]>();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.get("q") || "";
    getItemServerAction(query).then((e) => {
      if (e == undefined) return;
      setItem(e);
    });
  }, [searchParams]);

  return (
    <MainNavgation>
      <div className="h-fit w-full">
        <Slider
          className="h-96 w-full"
          time={2}
          viewItems={[
            createSlider({ url: "/ad1.png" }),
            createSlider({ url: "/ad2.png" }),
          ]}
        ></Slider>
        <div className="pt-2">
          {item && item.length === 0 ? (
            <div className="mt-10 w-full text-center text-gray-500">
              検索結果が見つかりませんでした
            </div>
          ) : (
            <ItemViewPoint items={item} />
          )}
        </div>
      </div>
    </MainNavgation>
  );
}
