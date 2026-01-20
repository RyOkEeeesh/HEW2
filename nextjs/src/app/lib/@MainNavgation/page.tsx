"use client";
import Link from "next/link";

import { Suspense, useState, useEffect, useRef } from "react";
import { ShoppingCart } from "lucide-react";
import SignInWindow from "../@logInWindow/page";
import { useSession } from "next-auth/react";
import HoverMenu from "./hoverMenu";
import { getAvatarAndAuth } from "@/app/actions/user/utilities/getavator";
import SearchInput from "./SearchInput";
import Image from "next/image";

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
  const [loginBtn, setloginBtn] = useState(isLoginWindow);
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
    if (status === "unauthenticated") {
      setloginBtn(true);
    }
    if (status === "authenticated") {
      setloginBtn(false);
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
      <div className="flex h-20 w-full items-center justify-between bg-[#9B9B9B] p-2 px-10">
        <Link href="/" className="flex items-center gap-2">
          <p className="w-fit text-center text-nowrap text-white">マンホール</p>
          <div className="logo size-15" />
        </Link>
        <Suspense
          fallback={
            <div className="h-[50%] w-[50%] animate-pulse rounded-2xl bg-white/20" />
          }
        >
          <SearchInput onSearch={onSearch} />
        </Suspense>
        <div className="flex items-center justify-center gap-5">
          <Link href="/open-store">
            <p>テスト出店ページ</p>
          </Link>

          <Link href="/cart">
            <ShoppingCart
              size={40}
              strokeWidth="1.25px"
              color="white"
            ></ShoppingCart>
          </Link>
          {status === "authenticated" ? (
            <div
              className="relative"
              onMouseLeave={handleMouseLeave}
              onMouseEnter={handleMouseEnter}
            >
              {image ? (
                <div className="relative size-10 overflow-hidden rounded-full">
                  <Image
                    src={image}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : (
                <></>
              )}

              {isHover ? <HoverMenu /> : null}
            </div>
          ) : (
            <button className="text-white" onClick={() => setloginBtn(true)}>
              ログイン
            </button>
          )}
        </div>
      </div>
      <main>{children}</main>
      {loginBtn ? <SignInWindow isClose={setloginBtn} /> : null}
    </div>
  );
}
