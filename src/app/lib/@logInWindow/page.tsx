'use client'
import { PiGoogleLogoBold, } from "react-icons/pi";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";
import { FiGithub } from "react-icons/fi";
import { FaFigma } from "react-icons/fa";

import { handleSignIn } from "./actions"
import { signIn } from "next-auth/react";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";

export function SignIn({ isClose }: { isClose: Dispatch<SetStateAction<boolean>> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <div className="h-screen w-full backdrop-blur-xs bg-gry-500/20 absolute top-0 z-50 flex flex-col justify-center items-center" onClick={() => { isClose(false) }}>
      <div className="min-size-96 bg-[#F5F6F2] drop-shadow-2xl rounded-2xl flex flex-col justify-between relative" onClick={(e) => { e.stopPropagation() }}>
        <X size={40} className=" absolute top-1 right-1" color="#FF6868" onClick={() => { isClose(false) }}></X>
        <div className="loginText">
          <h2 className="text-xl">ログインまたはサインアップ</h2>
          <input type="email" placeholder="メールアドレス" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="パスワード" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="flex gap-5 w-[90%]">
            <button className=" w-[90%] rounded-full bg-[#FFAE46] text-[#F5F6F2] h-10 hover:bg-[#814800] duration-200 ease-in-out" onClick={async () => {
              const res = await signIn('credentials', { redirect: false, email, password })
              if (res?.error) {
                console.error(res.error)
              } else {
                window.location.href = res?.url ?? '/'
              }
            }}>新規登録
            </button>
            <button className=" w-[90%] rounded-full bg-[#FFAE46] hover:bg-[#814800] duration-200 ease-in-out text-[#F5F6F2] h-10" onClick={async () => {
              const res = await signIn('credentials', { redirect: false, email, password })
              if (res?.error) {
                console.error(res.error)
              } else {
                window.location.href = res?.url ?? '/'
              }
            }}>ログイン
            </button>
          </div>
        </div>
        <div>
          <div className="line"><div></div>or<div></div></div>
          <div className="signInBtn">
            {
              [
                { pv: "google", dom: <PiGoogleLogoBold size={30} /> },
                { pv: "github", dom: <FiGithub size={30} /> },
                { pv: "discord", dom: <FaDiscord size={30} /> },
                { pv: "figma", dom: <FaFigma size={30} /> },
                { pv: "twitter", dom: <FaXTwitter size={30} /> }].map((e, k) => <button key={k} onClick={() => signIn(e.pv, { callbackUrl: "/" })}>
                  {e.dom}
                </button>)
            }
          </div>
        </div>

      </div>
    </div>

  )
}