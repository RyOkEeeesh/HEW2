"use client"

import { chengeProfile, getBuyHistory, info } from "@/app/api/user/userInfo/route";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { Session } from "next-auth";
import { useSession } from "next-auth/react"
import { Dispatch, SetStateAction, useEffect, useState } from "react";
type chNMI = {
  NMI: boolean,
  pref: null,
  paym: null
}
type chPref = {
  NMI: null,
  pref: boolean,
  paym: null
}
type chPaym = {
  NMI: null,
  pref: null,
  paym: boolean
}
type chenge = chNMI | chPref | chPaym;

export default function Info() {
  const { data: session, status } = useSession();
  const [chAMI, setChAMI] = useState<chenge>();

  return (
    <MainNavgation isLoginWindow={true}>
      {
        (status === "authenticated") ?
          <div className="w-full min-h-screen bg-gray-100 py-8 px-4">
            <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm">
              <Prof session={session} status={status} setChAMI={setChAMI} chAMI={chAMI} />
              <Pref />
              <Paym />
              <Hist session={session} status={status} />
            </div>
          </div>
          :
          <></>
      }
    </MainNavgation>
  )
}

function Prof({ session, status, setChAMI, chAMI }:
  { session: Session, status: string, setChAMI: Dispatch<SetStateAction<chenge | undefined>>, chAMI: chenge | undefined }) {
  const [image, setImage] = useState<string | undefined>();
  const [intr, setIntr] = useState<{ p: string | undefined, d: string | undefined }>();
  const [user, setUser] = useState<string | null | undefined>();
  const [emal, setEmal] = useState<string | null | undefined>();
  useEffect(() => {
    // Server Actionを直接呼び出す
    if (status === "authenticated") {
      setUser(session.user?.name);
      setEmal(session.user?.email);
      info().then((result) => {
        if (!result)
          return;
<<<<<<< HEAD
        if (result.avatar?.data)
          setImage(result.avatar.data)
=======
        if (result.avatar)
          setImage(result.avatar)
>>>>>>> origin/development_branch
        if (result.introduction)
          setIntr({ p: result.introduction, d: result.introduction })
      });
    }
  }, [status]);
  const submit = () => {
    setChAMI(prev => ({ NMI: false, pref: null, paym: null }));
    if (user !== session.user?.name && (user != null || user != undefined)) {
      chengeProfile({ user: user });
    }
    if (emal !== session.user?.email && (emal != null || emal != undefined)) {
      chengeProfile({ mail: emal })
    }
    if (intr !== undefined && intr.p !== intr.d && intr.d != undefined) {
      chengeProfile({ intrd: intr.d })
    }

  }

  return (
    <div className="flex items-start gap-4 p-6 border-b border-gray-200">
      <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 bg-gray-300">
        <img
          src={image}
          alt="アバター"
          className="w-full h-full object-cover object-center"
        />
      </div>
      <div className="flex-1">
        <div>
          <div className="text-sm text-gray-600 mb-1">アカウント名</div>
          <div className="font-medium">{session?.user?.name}</div>
        </div>
        <div className="mb-3">
          <div className="text-sm text-gray-600 mb-1">メールアドレス</div>
          <div className="text-gray-800">{session?.user?.email}</div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">自己紹介</div>
          <div className="text-gray-800">{intr?.d || "自己紹介文がここに表示されます"}</div>
        </div>
      </div>

      {
        chAMI?.NMI == true ?
          <button onClick={submit} className="px-4 py-2 font-medium text-sm drop-shadow-gray-300 text-[#FF6868] rounded bg-gray-50 drop-shadow-xl">完了</button>
          : null
      }
      <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition-colors"
        onClick={() => setChAMI(prev => ({ NMI: prev?.NMI ? false : true, pref: null, paym: null }))}>
        {
          chAMI?.NMI == true ? "キャンセル" : "変更"
        }
      </button>
    </div>
  )
}
function Pref() {
  return (
    < div className="flex items-center gap-4 p-6 border-b border-gray-200" >
      <div className="flex-1">
        <div className="text-sm font-medium mb-2">住所</div>
        <div className="text-gray-600">〒000-0001　東京都千代区</div>
      </div>
      <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition-colors">
        変更
      </button>
    </ div>
  )
}
function Paym() {
  return (
    <div className="flex items-center gap-4 p-6 border-b border-gray-200">
      <div className="flex-1">
        <div className="text-sm font-medium mb-2">支払方法</div>
        <div className="text-gray-600">************</div>
      </div>
      <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition-colors">
        変更
      </button>
    </div>

  );
}
function Hist({ session, status }: { session: Session, status: string }) {
  const [his, setHis] = useState<{
    salesID: number;
    saleDate: string;
    status: number | null;
    deliveryID: number | null;
    totalAmount: number;
  }[] | null>();
  useEffect(() => {
<<<<<<< HEAD
    if (status === "authenticated")
      getBuyHistory(0, 5).then((result) => {
        setHis(result)
      });
=======
    // if (status === "authenticated")
    // getBuyHistory(0, 5).then((result) => {
    //   setHis(result)
    // });
>>>>>>> origin/development_branch
  }, []);

  return (<div className="p-6">
    <h2 className="text-lg font-bold mb-4">
      注文履歴　<span className="text-sm font-normal text-gray-600">（もっと見るをクリックで別の履歴ページへ遷移）</span>
    </h2>

    <div className="space-y-4">
      {his?.map((order, key) => (
        <div key={key} className="flex gap-4 p-4 border border-gray-200 rounded hover:bg-gray-50 transition-colors cursor-pointer">
          {/* 商品画像プレースホルダー */}
          <div className="w-20 h-20 bg-gray-300 rounded shrink-0"></div>

          {/* 注文情報 */}
          <div className="flex-1">
            <div className="text-sm text-gray-600 mb-2">{order.deliveryID}</div>
            <div className="font-medium mb-1">{order.status}</div>
            <div className="text-sm text-gray-600">{order.totalAmount}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
  )
}