"use client"

import { getAvatar } from "@/app/api/user/avatar/route";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react";

export default function Info() {
  const { data: session, status } = useSession();
  const [image, setImage] = useState<string | undefined>();

  useEffect(() => {
    // Server Actionを直接呼び出す
    if (status === "authenticated") {
      getAvatar().then((result) => {
        if (result.error) {
          console.error("アバター取得エラー:", result.error);
        } else if (result.data) {
          setImage(result.data);
        }
      });
    }
  }, [status]);

  return (<MainNavgation>
    {/* <div>{status}
      {session?.user?.email}
      {session?.user?.id}
      {session?.user?.image}
      {session?.user?.name}</div> */}
    <div className="size-full items-center justify-center flex flex-col bg-blue-200">
      <div className="size-[50%]">
        <div className="w-full flex justify-between items-center p-10">
          <img src={image} alt="アバター" />

          <div className="size-full">
            <div>アカウント名</div>
            <div>紹介文</div>

          </div>
          <button>変更</button>
        </div>
        <div>住所</div>
        <div>支払い情報</div>
        <div>注文履歴</div>

      </div>
    </div>
  </MainNavgation>)
}