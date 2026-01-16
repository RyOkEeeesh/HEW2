"use client";

import {
  chengeProfile,
  getBuyHistory,
  info,
} from "@/app/actions/user/userInfo/action";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { JapaneseYen } from "lucide-react";
import { Session } from "next-auth";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
type chNMI = {
  NMI: boolean;
  pref: null;
  paym: null;
};
type chPref = {
  NMI: null;
  pref: boolean;
  paym: null;
};
type chPaym = {
  NMI: null;
  pref: null;
  paym: boolean;
};
type chenge = chNMI | chPref | chPaym;

export default function Info() {
  const { data: session, status } = useSession();
  const [chAMI, setChAMI] = useState<chenge>();

  return (
    <MainNavgation isLoginWindow={true}>
      {status === "authenticated" ? (
        <div className="min-h-screen w-full bg-gray-100 px-4 py-8">
          <div className="mx-auto max-w-2xl rounded-lg bg-white shadow-sm">
            <Prof
              session={session}
              status={status}
              setChAMI={setChAMI}
              chAMI={chAMI}
            />
            <Pref />
            <Paym />
            <Hist session={session} status={status} />
          </div>
        </div>
      ) : (
        <></>
      )}
    </MainNavgation>
  );
}

function Prof({
  session,
  status,
  setChAMI,
  chAMI,
}: {
  session: Session;
  status: string;
  setChAMI: Dispatch<SetStateAction<chenge | undefined>>;
  chAMI: chenge | undefined;
}) {
  const [image, setImage] = useState<string | undefined>();
  const [intr, setIntr] = useState<{
    p: string | undefined;
    d: string | undefined;
  }>();
  const [user, setUser] = useState<string | null | undefined>();
  const [emal, setEmal] = useState<string | null | undefined>();

  useEffect(() => {
    if (status === "authenticated") {
      setUser(session.user?.name ?? "??");
      setEmal(session.user?.email ?? "??");

      info().then((result) => {
        if (!result) return;
        if (result.avatar) setImage(result.avatar);
        if (result.nickName) setUser(result.nickName);
        if (result.email) setEmal(result.email);
        const introText = result.introduction || "";
        setIntr({ p: introText, d: introText });
      });
    }
  }, [status, session.user?.name, session.user?.email]);

  const submit = async () => {
    const updates: { user?: string; mail?: string; intrd?: string } = {};

    // Always send current input values if they exist
    if (user) updates.user = user;
    if (emal) updates.mail = emal;
    if (intr?.d !== undefined) updates.intrd = intr.d;

    if (Object.keys(updates).length > 0) {
      const result = await chengeProfile(updates);
      if (result && result.success === false) {
        alert("更新に失敗しました: " + result.error);
        window.location.reload();
      } else {
        window.location.reload();
      }
    }
  };

  return (
    <div className="flex items-start gap-4 border-b border-gray-200 p-6">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-gray-300">
        {image ? (
          <Image
            src={image}
            alt="アバター"
            fill
            className="object-cover object-center"
            unoptimized
          />
        ) : (
          <></>
        )}
      </div>
      <div className="flex-1">
        <div>
          <div className="mb-1 text-sm text-gray-600">アカウント名</div>
          {chAMI?.NMI ? (
            <input
              type="text"
              value={user || ""}
              onChange={(e) => setUser(e.target.value)}
              className="w-full rounded border p-2"
            />
          ) : (
            <div className="font-medium">{user || session?.user?.name}</div>
          )}
        </div>
        <div className="mb-3">
          <div className="mb-1 text-sm text-gray-600">メールアドレス</div>
          {chAMI?.NMI ? (
            <input
              type="email"
              value={emal || ""}
              onChange={(e) => setEmal(e.target.value)}
              className="w-full rounded border p-2"
            />
          ) : (
            <div className="text-gray-800">{emal || session?.user?.email}</div>
          )}
        </div>
        <div>
          <div className="mb-1 text-sm text-gray-600">自己紹介</div>
          {chAMI?.NMI ? (
            <textarea
              value={intr?.d || ""}
              onChange={(e) =>
                setIntr((prev) => {
                  if (!prev) return { p: undefined, d: e.target.value };
                  return { ...prev, d: e.target.value };
                })
              }
              className="w-full rounded border p-2"
            />
          ) : (
            <div className="text-gray-800">
              {intr?.d || "自己紹介文がここに表示されます"}
            </div>
          )}
        </div>
      </div>

      {chAMI?.NMI == true ? (
        <button
          onClick={submit}
          className="rounded bg-gray-50 px-4 py-2 text-sm font-medium text-[#FF6868] drop-shadow-xl drop-shadow-gray-300"
        >
          完了
        </button>
      ) : null}
      <button
        className="rounded bg-gray-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-300"
        onClick={() =>
          setChAMI((prev) => ({
            NMI: prev?.NMI ? false : true,
            pref: null,
            paym: null,
          }))
        }
      >
        {chAMI?.NMI == true ? "キャンセル" : "変更"}
      </button>
    </div>
  );
}
function Pref() {
  return (
    <div className="flex items-center gap-4 border-b border-gray-200 p-6">
      <div className="flex-1">
        <div className="mb-2 text-sm font-medium">住所</div>
        <div className="text-gray-600">〒000-0001　東京都千代区</div>
      </div>
      <button className="rounded bg-gray-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-300">
        変更
      </button>
    </div>
  );
}
function Paym() {
  return (
    <div className="flex items-center gap-4 border-b border-gray-200 p-6">
      <div className="flex-1">
        <div className="mb-2 text-sm font-medium">支払方法</div>
        <div className="text-gray-600">************</div>
      </div>
      <button className="rounded bg-gray-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-300">
        変更
      </button>
    </div>
  );
}
function Hist({ status }: { session: Session; status: string }) {
  const [his, setHis] = useState<
    | {
      img: string;
      salesID: number;
      saleDate: string | null;
      status: string;
      deliveryID: string;
      deliveryCompany: string | null;
      totalAmount: number;
    }[]
    | null
  >();
  useEffect(() => {
    if (status === "authenticated")
      getBuyHistory(0, 5).then((result) => {
        setHis(result);
      });
  }, [status]);

  return (
    <div className="p-6">
      <h2 className="mb-4 text-lg font-bold">
        注文履歴
        <span className="text-sm font-normal text-gray-600">
          （もっと見るをクリックで別の履歴ページへ遷移）
        </span>
      </h2>

      <div className="space-y-4">
        {his?.map((order, key) => (
          <div
            key={key}
            className="flex cursor-pointer gap-4 rounded border border-gray-200 p-4 transition-colors hover:bg-gray-50"
          >
            {/* 商品画像プレースホルダー */}
            <div className="relative h-20 w-20 shrink-0 rounded bg-gray-300">
              <Image
                fill
                className="object-contain"
                src={order.img}
                alt=""
                unoptimized
              />
            </div>

            {/* 注文情報 */}
            <div className="flex-1">
              <div className="mb-2 flex gap-5 text-sm text-gray-600">
                <p>{order.saleDate}</p>
                <p>注文ID:{order.deliveryID}</p>
              </div>
              <div className="mb-1 font-medium">{order.status}</div>
              <div className="font-medium">{order.deliveryCompany}</div>
              <div className="flex items-end-safe text-gray-600">
                <JapaneseYen />
                {order.totalAmount}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
