"use client";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { useForm } from "react-hook-form";
import { signIn as nextAuthSignIn } from "next-auth/react";
import { signUp } from "@/app/actions/auth/signup";

interface login {
  email: string;
  password: string;
}

export default function SignInWindow({
  isClose,
}: {
  isClose: Dispatch<SetStateAction<boolean>>;
}) {
  const [resError, setResError] = useState<string | undefined>();

  const { register, handleSubmit, getValues } = useForm<login>();

  const onLogin = async (data: login) => {
    setResError(undefined);
    const { email, password } = data;

    const res = await nextAuthSignIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (res?.error) setResError("メールアドレスかパスワードが違います");
    else isClose(false);
  };

  const onSignUp = async (data: login) => {
    setResError(undefined);
    const { email, password } = data;
    const res = await signUp({ email, password });
    if (res) setResError(res);
    else await onLogin(data);
  };

  return (
    <div
      className="absolute top-0 z-50 flex h-screen w-full flex-col items-center justify-center bg-gray-500/25 backdrop-blur-xs"
      onClick={() => {
        isClose(false);
      }}
    >
      <div
        className="min-size-96 relative flex flex-col justify-between rounded-2xl bg-[#F5F6F2] drop-shadow-2xl"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <X
          size={40}
          className="absolute top-1 right-1"
          color="#FF6868"
          onClick={() => {
            isClose(false);
          }}
        ></X>
        <div className="flex w-full flex-col items-center justify-center pt-10">
          <h2 className="text-xl">ログインまたはサインアップ</h2>
          {
            // Error message
            resError == undefined ? null : (
              <p className="px-5 text-[#fc4f4f]">{resError}</p>
            )
          }
        </div>
        <form className="loginText" onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            placeholder="メールアドレス"
            {...register("email")}
          />
          <input
            type="password"
            placeholder="パスワード"
            {...register("password")}
          />
          <div className="flex w-[90%] gap-5">
            <button
              type="button"
              className="h-10 w-[90%] rounded-full bg-[#FFAE46] text-[#F5F6F2] duration-200 ease-in-out hover:bg-[#814800]"
              onClick={handleSubmit(onSignUp)}
            >
              新規登録
            </button>
            <button
              type="button"
              className="h-10 w-[90%] rounded-full bg-[#FFAE46] text-[#F5F6F2] duration-200 ease-in-out hover:bg-[#814800]"
              onClick={handleSubmit(onLogin)}
            >
              ログイン
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
