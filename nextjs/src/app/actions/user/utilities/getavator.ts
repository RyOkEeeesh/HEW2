"use server";
import "server-only";
import { getAuth } from "./authentication";
import { getImage } from "./getImage";

export async function getAvatar(avatar: number) {
  const d = await getImage(["default", "userIcon" + avatar + ".jpg"]);
  if (d.error) {
    return (await getImage(["default", "userIcon2.png"])).data;
  }
  return d.data;
}

export async function getAvatarAndAuth() {
  const au = await getAuth(true);
  const d = await getImage(["default", "userIcon" + au.data + ".jpg"]);
  if (d.error) {
    return (await getImage(["default", "userIcon2.png"])).data;
  }
  return d.data;
}
