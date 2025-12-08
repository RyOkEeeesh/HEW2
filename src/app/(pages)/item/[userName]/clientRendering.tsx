"use client";

import { getItemServerAction } from "@/app/api/itemActions/getItemServerAction";
import { ItemViewPoint } from "@/app/lib/@ItemViewStyle/page";
import { useEffect, useState } from "react";
import { ItemView } from "@/app/types/item";
import { getProfile, UserProfile } from "./actions";

function ProfileHeader({ data }: { data: UserProfile | undefined }) {
  return (
    <div className="mt-0 mb-14 flex flex-col items-center">
      <img
        src={data?.avatar}
        alt="avatar"
        className="h-24 w-24 rounded-full bg-gray-300 object-cover"
      />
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
