"use client"
import { useEffect, useState } from "react";
import MainNavgation from "./lib/@MainNavgation/page";
import Slider from "./lib/@slider/page";
import { createSlider } from "./types/slider";
import { ItemView } from "./types/item";
import { ItemViewPoint } from "./lib/@ItemViewStyle/page";
import { getItemServerAction } from "./api/itemActions/getItemServerAction";
export default function Home() {
  // localhost/ ←の場所
  const [item, setItem] = useState<ItemView[]>();
  useEffect(() => {
    getItemServerAction().then((e) => {
      if (e == undefined)
        return;
      setItem(e);
    })
  }, []);

  return (
    <MainNavgation>
      <div className="w-full h-fit">
        <Slider className="w-full h-96 " time={2} viewItems={[createSlider({ url: "/ad1.png" }), createSlider({ url: "/ad2.png" })]}></Slider>
        <div className="pt-2">
          <ItemViewPoint items={item} />
        </div>
      </div>
    </MainNavgation>

  );
}
