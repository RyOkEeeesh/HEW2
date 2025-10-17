"use client"
import { useEffect } from "react";
import MainNavgation from "./lib/@MainNavgation/page";
import Slider from "./lib/@slider/page";
import { createSlider } from "./types/slider";
import { itemview } from "./types/item";
import { ItemViewPoint } from "./lib/@ItemViewStyle/page";
export default function Home() {
  // localhost/ ←の場所

  const testData: itemview[] = [...Array(10)].map((_, i) => (
    { title: `item${i}`, price: 500 + i, text: `item${i}の要素`, image: `${i}.png`, userid: `${i * 20}`, itemid: `is${i}` }
  ))


  useEffect(() => {
    const t = async () => {
      try {
        const response = await fetch(`/api/items/aaasfijafa`);
        if (!response.ok)
          throw new Error('データの取得に失敗しました。');
        const result = await response.json();
        console.log(result);
      } catch (err: any) { console.error(err.message); }
    };
    t();
  }, []);
  return (
    <MainNavgation>
      <div className="size-full ">
        <Slider className="w-full h-96 bg-amber-500" time={2} viewItems={[createSlider({ url: "/ad1.png" }), createSlider({ url: "/ad2.png" })]}></Slider>
        <div className="pt-2">
          <ItemViewPoint items={testData} />
        </div>
      </div>
    </MainNavgation>

  );
}
