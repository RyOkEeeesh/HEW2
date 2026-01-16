'use client';

import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useState } from "react";
import { openStore } from "./action";

export default function OpenStorePage() {
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [category, setCategory] = useState<string[]>([]);
  const [value, setValue] = useState<number>(0);
  const [errMessage, setErrMessage] = useState<string>("");
  const [isActiveSentButton, setIsActiveSentButton] = useState<Boolean>(true);
  const submit = () => {
    setIsActiveSentButton(false);
    const t = async () => {
      await openStore({ name: name, description: description, tagsString: category, price: value }).then((e) => {
        setErrMessage(e.errMessage);
        setIsActiveSentButton(true);
      });
    } 
    t();
  }
  
  return (
    <MainNavgation>
      <div className="size-full flex flex-col items-center justify-center">
        <p>出品する商品</p>
        <div><input type="text" /></div>
        <p>商品詳細</p>
        <p>カテゴリー</p>
        <p>価格設定</p>
        <button onClick={()=>{}}>出品</button>
      </div>
    </MainNavgation>);
}