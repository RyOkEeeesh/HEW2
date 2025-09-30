import { ShoppingCart } from "lucide-react";



export default function Hed({ login }: { login: boolean }) {

  return (
    <div className="bg-[#9B9B9B] w-full h-20 flex items-center justify-between p-2">
      <div className="flex items-center gap-2">
        <p className=" text-white w-fit text-nowrap text-center">マンホール</p>
        <div className="size-15 logo" />
      </div>
      <div className="bg-white w-[50%] h-[50%] rounded-2xl">
      </div>
      <div className=" flex items-center justify-center gap-2">
        <ShoppingCart></ShoppingCart>
        {
          login ? <div></div>
            : <button>ログイン</button>
        }
      </div>
    </div>);
}