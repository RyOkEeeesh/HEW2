"use client"
import { slider } from "@/app/types/slider";
import { ArrowLeft, ArrowRight, Dot } from "lucide-react";
import { useEffect, useMemo, useState, memo } from "react";
import Image from "next/image";
import { clearInterval } from "timers";
export function Slider({ className = "", viewItems, time = 2 }: { className: string, viewItems: slider[], time: number }) {
  // useMemo(() => { }, []);
  const [view, setView] = useState<number>(0);
  useEffect(() => {
    const intervalId = setInterval(() => {
      setView((prevView) => (viewItems.length <= prevView + 1) ? 0 : prevView + 1);
    }, time * 1000);

    return () => clearInterval(intervalId);
  }, [time, viewItems.length]);
  return <div className={className}>

    <div className="size-full flex items-center justify-between relative p-5">
      <div className=" absolute bg-blue-300 size-full top-0 left-0 z-10">
        <Image src={viewItems[view].url} alt="" sizes="100vw" fill className="object-cover"></Image>
      </div>
      <div className="rounded-full bg-white size-10 items-center flex justify-center z-10"><ArrowLeft /></div>
      <div className="mt-auto flex [&>*]:size-10 gap-10 z-10">
        {
          viewItems.map((i, k) => <div key={k}><Dot className=""></Dot></div>)
        }
      </div>
      <div className="rounded-full bg-white size-10 items-center flex justify-center z-10"><ArrowRight /></div>
    </div>
  </div>;
}
export default memo(Slider);
