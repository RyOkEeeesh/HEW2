"use server";
import "server-only";
import {
  getBuyHistory_sql,
  getIntroduction_sql,
  getPrefecture_sql,
  updateUserNickname_sql,
} from "../../_sqlcall/user";
import { readFile } from "fs/promises";
import { join } from "path";
import { getAuth } from "../utilities/authentication";
import { signOut } from "@/auth";
import { sales } from "@/app/lib/_sql/_schema";

export async function info() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;

  const [avatar, introduction] = await Promise.all([
    getAvatar(),
    getIntroduction_sql({ id: au.data }),
  ]);

  return {
    avatar: avatar
      ? {
          error: avatar.error ? avatar.error : null,
          data: avatar.error ? null : avatar.data,
        }
      : null,
    introduction: introduction?.introduction ?? null,
  };
}

export async function getAvatar() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: "/" });
  if (au.error != null) return null;

  const getAVa = async (
    imagePath: string,
    imageBuffer: Buffer<ArrayBufferLike>,
  ) => {
    const ext = imagePath.split(".").pop()?.toLowerCase();
    const mimeType =
      ext === "png"
        ? "image/png"
        : ext === "jpg" || ext === "jpeg"
        ? "image/jpeg"
        : ext === "gif"
        ? "image/gif"
        : ext === "webp"
        ? "image/webp"
        : "image/jpeg";

    // Base64エンコード
    const base64Image = imageBuffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    return {
      error: null,
      data: dataUrl,
    };
  };

  try {
    // ユーザーIDに基づいて画像パスを決定
    // 本番環境では userid を使って個別の画像を取得
    const imagePath = join(
      process.cwd(),
      "public",
      "userIcon",
      `userIcon${au.data}.jpg`,
    );

    try {
      // 画像ファイルを読み込む
      const imageBuffer = await readFile(imagePath);

      return getAVa(imagePath, imageBuffer);
    } catch (fileError) {
      const imagePath = join(
        process.cwd(),
        "public",
        "userIcon",
        "userIcon2.png",
      );
      const imageBuffer = await readFile(imagePath);
      return getAVa(imagePath, imageBuffer);
    }
  } catch (err) {
    console.error("アバター取得エラー:", err);
    return { error: "サーバーエラー", data: null };
  }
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
