"use server";
import "server-only";

import { getAvatar } from "@/app/actions/user/utilities/getavator";
import { findUserByNickname } from "@/app/actions/_sqlcall/user";

export interface UserProfile {
  avatar: string;
  name: string;
  bio: string;
}
export async function getProfile(params: {
  userName: string;
}): Promise<UserProfile | undefined> {
  const [av, user] = await Promise.all([
    getAvatar(2),
    findUserByNickname(params.userName),
  ]);
  if (!av || !user) return undefined;
  return {
    avatar: av,
    name: user.nickName,
    bio: user.introduction ?? "",
  };
}
