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
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;
  const d = await getImage(["public", "userIcon", `userIcon${au.data}.jpg`]);
  if (d.error) {
    return (await getImage(["public", "userIcon", "userIcon2.png"])).data;
  }
  return d.data;
}
