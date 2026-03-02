'use client';
import type { Slider } from '../../types/slider';
import { ArrowLeft, ArrowRight, Dot } from 'lucide-react';
import { useEffect, useState, memo, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

export function Slider({
  className = '',
  viewItems,
  time = 2,
}: {
  className?: string;
  viewItems: Slider[];
  time?: number;
}) {
  const [view, setView] = useState<number>(0);
  const [bl, setBl] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let intervalId: NodeJS.Timeout;

    if (bl) {
      // dotクリック後は300ms待ってから自動スライドを再開
      timeoutId = setTimeout(() => {
        setBl(false);
      }, 300);
    } else {
      // 通常の自動スライド
      intervalId = setInterval(() => {
        setView(prevView => (viewItems.length <= prevView + 1 ? 0 : prevView + 1));
      }, time * 1000);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [bl, time, viewItems.length]);

  useGSAP(
    () => {
      const images = gsap.utils.toArray<HTMLElement>('.slider-image');
      if (images.length === 0) return;

      images.forEach((img, index) => {
        if (index === view) {
          gsap.to(img, { opacity: 1, duration: 1, ease: 'power2.inOut', zIndex: 1 });
        } else {
          gsap.to(img, { opacity: 0, duration: 1, ease: 'power2.inOut', zIndex: 0 });
        }
      });
    },
    { dependencies: [view], scope: containerRef },
  );

  return (
    <div className={className} ref={containerRef}>
      <div className="relative flex size-full items-center justify-between p-5">
        <div className="absolute top-0 left-0 z-10 size-full">
          {viewItems.map((item, index) => (
            <div
              key={index}
              className="slider-image absolute top-0 left-0 size-full"
              style={{ opacity: index === 0 ? 1 : 0, zIndex: index === 0 ? 1 : 0 }}
            >
              <Image
                src={item.url}
                alt=""
                sizes="100vw"
                fill
                className="object-cover"
                priority={index === 0}
              ></Image>
            </div>
          ))}
        </div>
        <div
          className="z-20 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white transition-colors hover:bg-gray-100"
          onClick={() => setView(prev => (prev === 0 ? viewItems.length - 1 : prev - 1))}
        ></div>
        <div className="z-20 mt-auto flex gap-10 *:size-10">
          {viewItems.map((i, k) => (
            <div
              key={k}
              className="flex cursor-pointer items-center justify-center"
              onClick={() => {
                (setView(k), setBl(true));
              }}
            >
              <Dot
                className={`transition-all duration-300 ${k === view ? 'text-black600 scale-[2.5]' : 'scale-150 text-gray-950'}`}
              />
            </div>
          ))}
        </div>
        <div
          className="z-20 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white transition-colors hover:bg-gray-100"
          onClick={() => setView(prev => (prev + 1 >= viewItems.length ? 0 : prev + 1))}
        ></div>
      </div>
    </div>
  );
}

export default memo(Slider);
