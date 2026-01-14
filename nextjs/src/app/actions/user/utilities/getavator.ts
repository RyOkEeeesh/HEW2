"use server";
import "server-only";
import { getAuth } from "./authentication";
import { getImage } from "./getImage";

export async function getAvatar(avatar: number) {
  const d = await getImage(["default", `default${avatar}.jpg`]);
  if (d.error) {
    return (await getImage(["default", "default2.png"])).data;
  }
  return d.data;
}

export async function getAvatarAndAuth() {
  const au = await getAuth(true);
  const d = await getImage(["default", `default${au.data}.jpg`]);
  if (d.error) {
    return (await getImage(["default", "default2.png"])).data;
  }
  return d.data;
}
