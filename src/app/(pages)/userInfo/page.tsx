"use client"

import { info } from "@/app/api/user/userInfo/route";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react";

export default function Info() {
  const { data: session, status } = useSession();
  const [image, setImage] = useState<string | undefined>();
  const [intr, setIntr] = useState<string | undefined>();

  useEffect(() => {
    // Server Actionを直接呼び出す
    if (status === "authenticated") {
      info().then((result) => {
        if (result) {
          if (result.avatar?.error) {
            console.error("アバター取得エラー:", result.error);
          } else if (result.avatar?.data) {
            setImage(result.avatar.data);
          }
          if (result.introduction?.introduction) {
            setIntr(result.introduction?.introduction)
          }
        }
      });
    }
  }, [status]);

  return (<MainNavgation isLoginWindow={true}>
    {/* <div>{status}
      {session?.user?.email}
      {session?.user?.id}
      {session?.user?.image}
      {session?.user?.name}</div> */}
    {
      (status === "authenticated") ?
        <div className="size-full items-center justify-center flex flex-col gap-10 bg-blue-200">
          <div className="w-[50%] h-full">
            <div className="w-full flex gap-10 justify-between items-center p-10">
              <div className="size-28 rounded-full overflow-hidden shrink-0">
                <img src={image} alt="アバター" className="w-full h-full object-cover object-center" />
              </div>

              <div className="size-full">
                <p >ユーザー名<span className="pl-2">{session?.user?.name}</span></p>
                <div>紹介文 {intr}</div>

              </div>
              <button>変更</button>
            </div>
            <div>住所</div>
            <div>支払い情報</div>
            <div>注文履歴</div>

          </div>
        </div> : <></>
    }
  </MainNavgation>)
}