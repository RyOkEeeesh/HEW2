"use client";

import { getItemServerAction } from "@/app/actions/itemActions/getItemServerAction";
import ItemViewPoint from "@/app/lib/@ItemViewStyle/page";
import { useEffect, useState } from "react";
import { ItemView } from "@/app/types/item";
import { getProfile, UserProfile } from "./actions";
import Image from "next/image";

function ProfileHeader({ data }: { data: UserProfile | undefined }) {
  return (
    <div className="mt-0 mb-14 flex flex-col items-center">
      {data ? (
        <div className="relative size-24 shrink-0 overflow-hidden rounded-full bg-gray-300">
          <Image
            src={data.avatar}
            alt="avatar"
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      ) : (
        <div className="size-24 rounded-full bg-gray-300"></div>
      )}

      <p className="mt-3 text-xl font-medium text-black">{data?.name}</p>
      <p className="mt-1 text-sm text-gray-600">{data?.bio}</p>
    </div>
  );
}

export default function ClientRendering({ userName }: { userName: string }) {
  const [view, setView] = useState<ItemView[] | undefined>();
  const [data, setdata] = useState<UserProfile | undefined>();
  useEffect(() => {
    const t = async () => {
      const [GISA, GP] = await Promise.all([
        getItemServerAction(`@${userName}`, true),
        getProfile({ userName: userName }),
      ]);
      setView(GISA);
      setdata(GP);
    };
    t();
  }, [userName]);
  return (
    <div>
      <ProfileHeader data={data} />
      <ItemViewPoint items={view} />
    </div>
  );
}
