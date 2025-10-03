import { slider } from "@/app/types/slider";
import { ArrowLeft, ArrowRight, Dot } from "lucide-react";
import Image from "next/image";
export default function Slider({ className = "", viewItems }: { className: string, viewItems: slider[] }) {
  return <div className={className}>

    <div className="size-full flex items-center justify-between relative p-5">
      <div className=" absolute bg-blue-300 size-full top-0 left-0 z-10">
        {
          viewItems.map((i, k) => <Image key={k} src={i.url} alt="" sizes="100vw" fill className="object-cover"></Image>)
        }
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