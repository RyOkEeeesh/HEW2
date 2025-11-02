"use server";
import "server-only";
import { getIntroduction, getUserEmailToUserID } from "../../(sqlcall)/user";
import { auth, signOut } from "@/auth";
import { readFile } from "fs/promises";
import { join } from "path";

export async function info() {
  // セッションチェック(認証済みユーザーのみ)
  const session = await auth();

  if (!session || !session.user) {
    return { error: "認証が必要です", data: null };
  }

  if (session.user && session.user.email) {
    const userid = await getUserEmailToUserID({
      email: session.user.email,
    });
    if (!userid) {
      console.log(`signOUT${userid} ${session.user.email}`);
      await signOut();
      return null;
    }

    async function Introduction() {
      if (!userid) return null;
      const intr = getIntroduction({ id: userid.id });

      return intr;
    }
    const av = getAvatar();
    const inf = Introduction();
    return { avatar: await av, introduction: await inf };
  }
  return null;
}

export async function getAvatar() {
  const session = await auth();

  if (!session || !session.user) {
    return { error: "認証が必要です", data: null };
  }

  if (session.user && session.user.email) {
    const userid = await getUserEmailToUserID({
      email: session.user.email,
    });
    if (!userid) {
      console.log(`signOUT${userid} ${session.user.email}`);
      await signOut();
      return null;
    }
    const getAVa = async (imagePath: string, imageBuffer: NonSharedBuffer) => {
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
        `userIcon${userid.id}.jpg`,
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
}
