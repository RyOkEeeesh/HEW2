"use server";
import "server-only";
import { signOut } from "@/auth";
import { getAuth } from "./authentication";
import { getImage } from "./getImage";

export async function getAvatar(avatar: number) {
  const d = await getImage(["public", "userIcon", `userIcon${avatar}.jpg`]);
  if (d.error) {
    return (await getImage(["public", "userIcon", "userIcon2.png"])).data;
  }
  return d.data;
}

export async function getAvatarAndAuth() {
  const au = await getAuth(true);
  const d = await getImage(["public", "userIcon", `userIcon${au.data}.jpg`]);
  if (d.error) {
    return (await getImage(["public", "userIcon", "userIcon2.png"])).data;
  }
  return d.data;
}
