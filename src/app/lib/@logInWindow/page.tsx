'use client'
import { PiGoogleLogoBold, } from "react-icons/pi";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";
import { FiGithub } from "react-icons/fi";
import { FaFigma } from "react-icons/fa";

import { handleSignIn } from "./actions"
import { signIn } from "next-auth/react";
import { X } from "lucide-react";

export function SignIn() {

  return (
    <div className="h-screen w-full backdrop-blur-xs bg-gry-500/20 absolute top-0 z-50 flex flex-col justify-center items-center" onClick={() => { }}>
      <div className="size-96 bg-[#F5F6F2] drop-shadow-2xl rounded-2xl flex flex-col justify-between relative" onClick={() => { }}>
        <X size={40} className=" absolute top-1 right-1" color="#FF6868"></X>
        <div className="loginText">
          <input type="text" placeholder="メールアドレス" />
          <input type="text" placeholder="パスワード" />
          <button className="">ログイン</button>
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