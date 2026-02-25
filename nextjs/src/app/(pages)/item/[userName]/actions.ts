"use server";
import "server-only";

import { getAvatar } from "@/app/actions/user/utilities/getavator";
import { findUserByNickname, getUserByUserName } from "@/app/actions/_sqlcall/user";

import { UserProfile } from "@/app/types/user";

export async function getProfile(params: {
  userName: string;
}): Promise<UserProfile | undefined> {
  const [av, user] = await Promise.all([
    getAvatar((await getUserByUserName({nickName: params.userName}))?.data?.avatorImage ?? undefined),
    findUserByNickname(params.userName),
  ]);
  if (!av || !user) return undefined;
  return {
    avatar: av,
    name: user.nickName,
    bio: user.introduction ?? "",
  };
}
