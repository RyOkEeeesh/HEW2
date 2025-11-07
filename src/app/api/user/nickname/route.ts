import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { updateUserNickname_sql } from "../../_sqlcall/user";
import { auth } from "@/auth";

export async function PATCH(req: NextRequest) {
  try {
    // セッションチェック(認証済みユーザーのみ)
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const data = await req.json();
    const { userId, newNickname } = data;

    if (!userId || !newNickname) {
      return NextResponse.json(
        { error: "ユーザーIDと新しいニックネームを入力してください" },
        { status: 400 },
      );
    }

    // ニックネームのバリデーション
    if (newNickname.length < 3 || newNickname.length > 50) {
      return NextResponse.json(
        { error: "ニックネームは3文字以上50文字以内で入力してください" },
        { status: 400 },
      );
    }

    // 特殊文字のチェック(オプション)
    const nicknamePattern =
      /^[a-zA-Z0-9_\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]+$/;
    if (!nicknamePattern.test(newNickname)) {
      return NextResponse.json(
        { error: "ニックネームに使用できない文字が含まれています" },
        { status: 400 },
      );
    }

    const updatedUser = await updateUserNickname_sql({
      userId: parseInt(userId),
      newNickname: newNickname.trim(),
    });

    if (!updatedUser) {
      return NextResponse.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "ニックネームを更新しました",
        nickname: updatedUser.nickName,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error updating nickname:", error);

    if (error instanceof Error) {
      if (error.message === "このニックネームは既に使用されています") {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }

    return NextResponse.json(
      { error: "ニックネームの更新に失敗しました" },
      { status: 500 },
    );
  }
}
