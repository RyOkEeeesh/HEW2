"use client"

import { useState } from "react";
import { ShoppingCart, Search } from "lucide-react";
import Navgation from "./@nav/page";
import { SignIn } from "../@logInWindow/page";
import { useSession } from "next-auth/react";

export default function MainNavgation({ children }: { children: React.ReactNode }) {
  const [loginBtn, setloginBtn] = useState(false)
  const { data: session, status } = useSession()
  return <div className="size-full relative ">
    <div className="bg-[#9B9B9B] w-full h-20 flex items-center fixed top-0 z-30 justify-between p-2 px-10">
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
        <a href="/cart"><ShoppingCart size={40} strokeWidth="1.25px" color="white"></ShoppingCart></a>
        {
          status === "loading" ? <div></div>
            : <button className="text-white" onClick={() => setloginBtn(true)}>ログイン</button>
        }
      </div>
    </div>
    <Navgation>
      {children}
    </Navgation>
    {
      loginBtn ? <SignIn isClose={setloginBtn} />
        : ''
    }
  </div>
}