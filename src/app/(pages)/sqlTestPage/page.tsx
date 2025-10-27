'use client';

import { addUser, getUsers, getProducts } from "@/app/lib/sql/page";
import { useEffect, useState } from "react";



export default function Home() {
  const [user, setUser] = useState<string>("")
  const [password, setPassword] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  useEffect(() => { console.log(getProducts()); }, [])
  const inputDatas = [
    { type: "text", text: "user", view: user, set: setUser },
    { type: "password", text: "password", view: password, set: setPassword },
    { type: "email", text: "email", view: email, set: setEmail }
  ]

  return <div>
    {
      inputDatas.map((e, k) =>
        <div key={k} className="w-52 h-20 flex gap-5 bg-stone-400">
          <p>{e.text}</p>
          <input type={e.type} className="size-full" value={e.view} onChange={(i) => e.set(i.target.value)} />
        </div>)
    }
    <button onClick={() => {
      if (user != "" && password != "" && email != "")
        addUser({ nickName: user, password: password, email: email })
    }}>aaa</button>
  </div>
}