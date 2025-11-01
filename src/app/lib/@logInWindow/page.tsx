'use client'
import { PiGoogleLogoBold, } from "react-icons/pi";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";
import { FaInstagram } from "react-icons/fa";

import { handleSignIn } from "./actions"
import { signIn, useSession } from "next-auth/react";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { useForm } from "react-hook-form";



export function SignIn({ isClose }: { isClose: Dispatch<SetStateAction<boolean>> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { data: session, status } = useSession();
  const [resError, setResError] = useState<Error>();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm()

  const handleLogin = async (data: any, page: string) => {
    const email = data.email;
    const password = data.password;
    const res = await fetch(`/api/${page}`, {
      body: JSON.stringify(data),
      headers: {
        "Content-type": "application/json",
      },
      method: "POST",
    });
    if (res.ok) {
      signIn("credentials", { email: email, password: password });
    } else {
      const resError = await res.json();
      setResError(resError.errors);
    }
  };
  return (
    <div className="h-screen w-full backdrop-blur-xs bg-gray-500/25 absolute top-0 z-50 flex flex-col justify-center items-center" onClick={() => { isClose(false) }}>
      <div className="min-size-96 bg-[#F5F6F2] drop-shadow-2xl rounded-2xl flex flex-col justify-between relative" onClick={(e) => { e.stopPropagation() }}>
        <X size={40} className=" absolute top-1 right-1" color="#FF6868" onClick={() => { isClose(false) }}></X>
        <div className="w-full items-center justify-center flex flex-col pt-10">
          <h2 className="text-xl">ログインまたはサインアップ</h2>
          {
            // Error message
            resError == undefined ? null :
              <p className="text-[#fc4f4f] px-5">{resError}</p>
          }
        </div>
        <form onSubmit={handleSubmit(handleLogin)} className="loginText">

          <input type="email" placeholder="メールアドレス"   {...register("email")} />
          <input type="password" placeholder="パスワード"   {...register("password")} />
          <div className="flex gap-5 w-[90%]">
            <button className=" w-[90%] rounded-full bg-[#FFAE46] text-[#F5F6F2] h-10 hover:bg-[#814800] duration-200 ease-in-out" onClick={async () => {
              handleSubmit((data) => handleLogin(data, "signUp"))()
            }}>新規登録
            </button>
            <button className=" w-[90%] rounded-full bg-[#FFAE46] hover:bg-[#814800] duration-200 ease-in-out text-[#F5F6F2] h-10" onClick={() => {
              handleSubmit((data) => handleLogin(data, "signIn"))()
            }}>ログイン
            </button>
          </div>
        </form>
        <div>
          <div className="line"><div></div>or<div></div></div>
          <div className="signInBtn">
            {
              [
                { pv: "google", dom: <PiGoogleLogoBold size={30} /> },
                { pv: "discord", dom: <FaDiscord size={30} /> },
                { pv: "instagram", dom: <FaInstagram size={30} /> },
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