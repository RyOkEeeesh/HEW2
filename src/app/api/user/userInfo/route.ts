"use server";
import "server-only";
import {
  getBuyHistory_sql,
  getIntroduction_sql,
  getPrefecture_sql,
  updateUserNickname_sql,
} from "../../_sqlcall/user";
import { getAuth } from "../utilities/authentication";
import { signOut } from "@/auth";
import { getAvatar } from "../utilities/getavator";

export async function info() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;

  const [avatar, introduction] = await Promise.all([
    getAvatar(au.data),
    getIntroduction_sql({ id: au.data }),
  ]);

  return {
    avatar: avatar,
    introduction: introduction?.introduction ?? null,
  };
}

export async function getPrefecture() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;
  return getPrefecture_sql({ id: au.data });
}
export async function getBuyHistory(min: number, limit: number) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;
  return getBuyHistory_sql({ id: au.data, min: min, max: limit });
}
export async function chengeProfile(params: {
  user?: string;
  mail?: string;
  intrd?: string;
  pref?: string;
  paym?: string;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;
  if (params.user) {
    updateUserNickname_sql({ userId: au.data, newNickname: params.user });
  }
  if (params.mail) {
  }
  if (params.intrd) {
  }
  if (params.pref) {
    return;
  }
  if (params.paym) {
    return;
  }
}
