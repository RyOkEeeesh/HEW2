"use client";
import Link from "next/link";

import { useState, useEffect, useRef } from "react";
import { ShoppingCart } from "lucide-react";
import Navgation from "./@nav/page";
import { SignIn } from "../@logInWindow/page";
import { useSession, signOut } from "next-auth/react";
import HoverMenu from "./hoverMenu";
import { getAvatarAndAuth } from "@/app/api/user/utilities/getavator";
import SearchInput from "./SearchInput";

export default function MainNavgation({
  children,
  isLoginWindow = false,
  onSearch,
}: {
  children: React.ReactNode;
  isLoginWindow?: boolean;
  onSearch?: (query: string) => void;
}) {
  const [isHover, setIsHover] = useState(false);
  const [loginBtn, setloginBtn] = useState(false);
  const { status } = useSession();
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
      getAvatarAndAuth().then(async (result) => {
        if (result) {
          setImage(result);
          return;
        }
      });
    }
  }, [status]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  return (
    <div className="relative size-full">
      <div className="fixed top-0 z-30 flex h-20 w-full items-center justify-between bg-[#9B9B9B] p-2 px-10">
        <Link href="/" className="flex items-center gap-2">
          <p className="w-fit text-center text-nowrap text-white">マンホール</p>
          <div className="logo size-15" />
        </Link>
        <SearchInput onSearch={onSearch} />
        <div className="flex items-center justify-center gap-5">
          <Link href="/open-store">
            <p>テスト出店ページ</p>
          </Link>

          <a href="/cart">
            <ShoppingCart
              size={40}
              strokeWidth="1.25px"
              color="white"
            ></ShoppingCart>
          </a>
          {status === "authenticated" ? (
            <div
              className="relative"
              onMouseLeave={handleMouseLeave}
              onMouseEnter={handleMouseEnter}
            >
              <img
                src={image}
                alt=""
                className="size-10 rounded-full object-center"
              />

              {isHover ? <HoverMenu /> : null}
            </div>
          ) : (
            <button className="text-white" onClick={() => setloginBtn(true)}>
              ログイン
            </button>
          )}
        </div>
      </div>
      <Navgation>{children}</Navgation>
      {loginBtn ? <SignIn isClose={setloginBtn} /> : ""}
    </div>
  );
}
