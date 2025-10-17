import { ShoppingCart, Search } from "lucide-react";
export default function Hed({ login }: { login: boolean }) {
  return (
    <div className="bg-[#9B9B9B] w-full h-20 flex items-center justify-between p-2 px-10">
      <a href="/" className="flex items-center gap-2">
        <p className=" text-white w-fit text-nowrap text-center">マンホール</p>
        <div className="size-15 logo" />
      </a>
      <div className="bg-white w-[50%] h-[50%] rounded-2xl items-center justify-between flex gap-5 px-2">
        <Search />
        <p>検索</p>
        <div></div>
      </div>
      <div className=" flex items-center justify-center gap-5">
        <ShoppingCart size={40} strokeWidth="1.25px" color="white"></ShoppingCart>
        {
          login ? <div></div>
            : <button className="text-white">ログイン</button>
        }
      </div>
    </div>);
}