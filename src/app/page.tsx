"use client"
import { useEffect } from "react";
import MainNavgation from "./lib/@MainNavgation/page";
import Slider from "./lib/@slider/page";
import { createSlider } from "./types/slider";
import { ItemView } from "./types/item";
import { ItemViewPoint } from "./lib/@ItemViewStyle/page";
export default function Home() {
  // localhost/ ←の場所

  const testData: ItemView[] = [...Array(100)].map((_, i) => (
    { title: `item${i}`, price: 500 + i, text: `item${i}の要素`, image: `${i}.png`, userid: `${i * 20}`, itemid: `is${i}` }
  ))

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`/api/items/aaasfijafa`);
        if (!response.ok) throw new Error('データの取得に失敗しました。');
        const result = await response.json();
        console.log(result);
      } catch (err: unknown) {
        console.error(err instanceof Error ? err.message : 'Unknown error');
      }
    })();
  }, []);

  return (
    <MainNavgation>
      <div className="w-full h-fit">
        <Slider className="w-full h-96 " time={2} viewItems={[createSlider({ url: "/ad1.png" }), createSlider({ url: "/ad2.png" })]}></Slider>
        <div className="pt-2">
          <ItemViewPoint items={testData} />
        </div>
      </div>
    </MainNavgation>

  );
}
