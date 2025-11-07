"use client"

import { useState, useEffect, useRef } from "react";
import { ShoppingCart, Search } from "lucide-react";
import Navgation from "./@nav/page";
import { SignIn } from "../@logInWindow/page";
import { useSession, signOut } from "next-auth/react";
import { getAvatar } from "@/app/api/user/userInfo/route";

export default function MainNavgation({ children, isLoginWindow = false }: { children: React.ReactNode, isLoginWindow?: boolean }) {
  const [isHover, setIsHover] = useState(false);
  const [loginBtn, setloginBtn] = useState(false)
  const { data: session, status } = useSession();
  const [image, setImage] = useState<string | undefined>();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsHover(true);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setIsHover(false);
    }, 500); // 0.5秒後に閉じる
  };
  useEffect(() => {
    if (isLoginWindow && status === "unauthenticated") {
      setloginBtn(true);
    }


    if (status === "authenticated") {
      getAvatar().then((result) => {
        if (result) {
          if (result?.error) {
            console.error("アバター取得エラー:", result.error);
          } else if (result?.data) {
            setImage(result.data);
          }
        }
      });
    }
  }, [status])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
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
          status === "authenticated" ?
            <div className="relative" onMouseLeave={handleMouseLeave} onMouseEnter={handleMouseEnter}>
              <img src={image} alt="" className=" size-10 rounded-full object-center " />

              {isHover ? <div className="w-52 bg-white border border-gray-200 shadow-lg rounded-lg absolute z-50 top-12 right-0 py-2">
                <a href="/userInfo" className="block px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors">
                  ユーザー情報
                </a>
                <a href="/history" className="block px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors">
                  注文履歴
                </a>
                <a href="/like" className="block px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors">
                  お気に入り
                </a>
                <a href="/original" className="block px-4 py-2 text-gray-800 hover:bg-gray-100 transition-colors">
                  オリジナル商品
                </a>
                <hr className="my-2" />
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100 transition-colors"
                >
                  ログアウト
                </button>
              </div> : null}
            </div>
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