'use client'
import { PiGoogleLogoBold, } from "react-icons/pi";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";
import { FaInstagram } from "react-icons/fa";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { useForm } from "react-hook-form";
import { signIn as nextAuthSignIn } from "next-auth/react";
import { signUp } from "@/app/actions/auth/[...nextauth]/route";

interface login {
  email: string
  password: string
}

export default function SignInWindow({ isClose }: { isClose: Dispatch<SetStateAction<boolean>> }) {

  const [resError, setResError] = useState<string | undefined>();

  const {
    register,
    handleSubmit,
    getValues
  } = useForm<login>()

  const onLogin = async (data: login) => {
    setResError(undefined);
    const { email, password } = data;

    const res = await nextAuthSignIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (res?.error)
      setResError("メールアドレスかパスワードが違います");
    else
      isClose(false);
  };

  const onSignUp = async (data: login) => {
    setResError(undefined);
    const { email, password } = data;
    const res = await signUp({ email, password });
    if (res)
      setResError(res);
    else
      await onLogin(data);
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
        <form className="loginText" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="メールアドレス"   {...register("email")} />
          <input type="password" placeholder="パスワード"   {...register("password")} />
          <div className="flex gap-5 w-[90%]">
            <button
              type="button"
              className=" w-[90%] rounded-full bg-[#FFAE46] text-[#F5F6F2] h-10 hover:bg-[#814800] duration-200 ease-in-out"
              onClick={handleSubmit(onSignUp)}
            >
              新規登録
            </button>
            <button
              type="button"
              className=" w-[90%] rounded-full bg-[#FFAE46] hover:bg-[#814800] duration-200 ease-in-out text-[#F5F6F2] h-10"
              onClick={handleSubmit(onLogin)}
            >
              ログイン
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
                { pv: "twitter", dom: <FaXTwitter size={30} /> }].map((e, k) => <button key={k} onClick={() => {
                  // signIn(e.pv, { callbackUrl: "/" })

                }}>
                  {e.dom}
                </button>)
            }
          </div>
        </div>

      </div>
    </div>

  )
}