"use server";
import "server-only";
import { getAuth } from "./authentication";
import { getImage } from "./getImage";
import { getUserByUserId, getUserNameByUserId } from "../../_sqlcall/user";

export async function getAvatar(avatar: string | undefined) {
  const d = await getImage([ avatar??  "default/userIcon2.png"]);
  if (d.error) {
    return (await getImage(["default", "userIcon2.png"])).data;
  }
  return d.data;
}

export async function getAvatarAndAuth() {
  const au = await getAuth(true);
  if (!au.data) return;
  const q = await getUserByUserId({ userId: au.data });
  if(q == undefined || !q.error || !q.data?.avatorImage) return (await getImage(["default", "userIcon2.png"])).data;
  const d = await getImage([q.data.avatorImage ]);
  if (d.error) {
    return (await getImage(["default", "userIcon2.png"])).data;
  }
  return d.data;
}
