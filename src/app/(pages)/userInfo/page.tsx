"use client"

import { chengeProfile, getBuyHistory, info } from "@/app/api/user/userInfo/route";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { JapaneseYen } from "lucide-react";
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
    if (status === "authenticated") {
      // Initialize with session data as fallback
      setUser(session.user?.name);
      setEmal(session.user?.email);

      info().then((result) => {
        if (!result) return;
        if (result.avatar) setImage(result.avatar);

        // Use DB data if available
        if (result.nickName) setUser(result.nickName);
        if (result.email) setEmal(result.email);

        // Initialize introduction
        const introText = result.introduction || "";
        setIntr({ p: introText, d: introText });
      });
    }
  }, [status]);

  const submit = async () => {
    setChAMI(prev => ({ NMI: false, pref: null, paym: null }));

    const updates: { user?: string; mail?: string; intrd?: string } = {};

    // Always send current input values if they exist
    if (user) updates.user = user;
    if (emal) updates.mail = emal;
    if (intr?.d !== undefined) updates.intrd = intr.d;

    if (Object.keys(updates).length > 0) {
      const result = await chengeProfile(updates);
      // @ts-ignore
      if (result && result.success === false) {
        // @ts-ignore
        alert("更新に失敗しました: " + result.error);
        window.location.reload();
      } else {
        window.location.reload();
      }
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
          {chAMI?.NMI ? (
            <input
              type="text"
              value={user || ""}
              onChange={(e) => setUser(e.target.value)}
              className="w-full p-2 border rounded"
            />
          ) : (
            <div className="font-medium">{user || session?.user?.name}</div>
          )}
        </div>
        <div className="mb-3">
          <div className="text-sm text-gray-600 mb-1">メールアドレス</div>
          {chAMI?.NMI ? (
            <input
              type="email"
              value={emal || ""}
              onChange={(e) => setEmal(e.target.value)}
              className="w-full p-2 border rounded"
            />
          ) : (
            <div className="text-gray-800">{emal || session?.user?.email}</div>
          )}
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">自己紹介</div>
          {chAMI?.NMI ? (
            <textarea
              value={intr?.d || ""}
              onChange={(e) =>
                setIntr((prev) => ({ ...prev, d: e.target.value } as any))
              }
              className="w-full p-2 border rounded"
            />
          ) : (
            <div className="text-gray-800">
              {intr?.d || "自己紹介文がここに表示されます"}
            </div>
          )}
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
    img: string;
    salesID: number;
    saleDate: string | null;
    status: string;
    deliveryID: string;
    deliveryCompany: string | null;
    totalAmount: number;
  }[] | null>();
  useEffect(() => {
    if (status === "authenticated")
      getBuyHistory(0, 5).then((result) => {
        setHis(result)
      });
  }, []);

  return (<div className="p-6">
    <h2 className="text-lg font-bold mb-4">
      注文履歴　<span className="text-sm font-normal text-gray-600">（もっと見るをクリックで別の履歴ページへ遷移）</span>
    </h2>

    <div className="space-y-4">
      {his?.map((order, key) => (
        <div key={key} className="flex gap-4 p-4 border border-gray-200 rounded hover:bg-gray-50 transition-colors cursor-pointer">
          {/* 商品画像プレースホルダー */}
          <div className="w-20 h-20 bg-gray-300 rounded shrink-0"><img className="w-full h-full object-contain" src={order.img} alt="" /></div>

          {/* 注文情報 */}
          <div className="flex-1">
            <div className="text-sm text-gray-600 mb-2 flex gap-5">
              <p>{order.saleDate}</p>
              <p>注文ID:{order.deliveryID}</p>
            </div>
            <div className="font-medium mb-1">{order.status}</div>
            <div className="font-medium">{order.deliveryCompany}</div>
            <div className=" text-gray-600 flex items-end-safe"><JapaneseYen />{order.totalAmount}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
  )
}