"use client"
import type { Slider } from "../../types/slider";
import { ArrowLeft, ArrowRight, Dot } from "lucide-react";
import { useEffect, useState, memo, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

export function Slider({ className = "", viewItems, time = 2 }: { className?: string, viewItems: Slider[], time?: number }) {
  const [view, setView] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setView((prevView) => (viewItems.length <= prevView + 1) ? 0 : prevView + 1);
    }, time * 1000);

    return () => clearInterval(intervalId);
  }, [time, viewItems.length]);

  useGSAP(() => {
    const images = gsap.utils.toArray<HTMLElement>('.slider-image');
    if (images.length === 0) return;

    images.forEach((img, index) => {
      if (index === view) {
        gsap.to(img, { opacity: 1, duration: 1, ease: "power2.inOut", zIndex: 1 });
      } else {
        gsap.to(img, { opacity: 0, duration: 1, ease: "power2.inOut", zIndex: 0 });
      }
    });
  }, { dependencies: [view], scope: containerRef });

  return <div className={className} ref={containerRef}>
    <div className="size-full flex items-center justify-between relative p-5">
      <div className="absolute bg-blue-300 size-full top-0 left-0 z-10">
        {viewItems.map((item, index) => (
          <div
            key={index}
            className="slider-image absolute top-0 left-0 size-full"
            style={{ opacity: index === 0 ? 1 : 0, zIndex: index === 0 ? 1 : 0 }}
          >
            <Image src={item.url} alt="" sizes="100vw" fill className="object-cover" priority={index === 0}></Image>
          </div>
        ))}
      </div>
      <div
        className="rounded-full bg-white size-10 items-center flex justify-center z-20 cursor-pointer hover:bg-gray-100 transition-colors"
        onClick={() => setView((prev) => (prev === 0 ? viewItems.length - 1 : prev - 1))}
      >
        <ArrowLeft />
      </div>
      <div className="mt-auto flex *:size-10 gap-10 z-20">
        {
          viewItems.map((i, k) => (
            <div key={k} className="cursor-pointer flex items-center justify-center" onClick={() => setView(k)}>
              <Dot className={`transition-all duration-300 ${k === view ? "scale-[2.5] text-white" : "scale-150 text-white/50"}`} />
            </div>
          ))
        }
      </div>
      <div
        className="rounded-full bg-white size-10 items-center flex justify-center z-20 cursor-pointer hover:bg-gray-100 transition-colors"
        onClick={() => setView((prev) => (prev + 1 >= viewItems.length ? 0 : prev + 1))}
      >
        <ArrowRight />
      </div>
    </div>
  </div>;
}

export default memo(Slider);