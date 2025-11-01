"use server";
import "server-only";
import { getUserEmailToUserID } from "../../(sqlcall)/user";
import { auth } from "@/auth";
import { readFile } from "fs/promises";
import { join } from "path";

/**
 * 現在ログイン中のユーザーのアバター画像を取得するServer Action
 * @returns Base64エンコードされた画像データまたはエラー
 */
export async function getAvatar() {
  try {
    // セッションチェック(認証済みユーザーのみ)
    const session = await auth();

    if (!session || !session.user) {
      return { error: "認証が必要です", data: null };
    }

    if (session.user && session.user.email) {
      const userid = await getUserEmailToUserID({ email: session.user.email });

      // ユーザーIDに基づいて画像パスを決定
      // 本番環境では userid を使って個別の画像を取得
      const imagePath = join(
        process.cwd(),
        "public",
        "userIcon",
        "userIcon.jpg",
      );

      try {
        // 画像ファイルを読み込む
        const imageBuffer = await readFile(imagePath);

        // 画像の拡張子から MIME タイプを判定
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
          userId: userid,
        };
      } catch (fileError) {
        console.error("画像ファイル読み込みエラー:", fileError);
        return { error: "画像が見つかりません", data: null };
      }
    }

    return { error: "ユーザー情報が見つかりません", data: null };
  } catch (err) {
    console.error("アバター取得エラー:", err);
    return { error: "サーバーエラー", data: null };
  }
}
