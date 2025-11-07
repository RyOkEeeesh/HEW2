"use server";
import "server-only";
import { auth, signOut } from "@/auth";
import { getUserIdByEmail_sql } from "../../_sqlcall/user";

export async function getAuth(): Promise<AuthType> {
  const session = await auth();

  if (!session || !session.user || !session.user.email)
    return {
      error: 1,
      errorMessage: "セッションが見つかりません",
      data: null,
    };

  const getid = await getUserIdByEmail_sql({ email: session.user.email });
  if (getid.error != null) {
    if (getid.data == null) {
      console.error("IDが見つかりません、dbを確認してください。");
      return {
        error: 2,
        errorMessage: "ユーザーIDが見つかりません",
        data: null,
      };
    }
    console.error(getid.error);
    return { error: 3, errorMessage: getid.error, data: null };
  }
  return { error: null, errorMessage: null, data: getid.data };
}

// 成功時の型
type AuthSuccess = {
  error: null;
  errorMessage: null;
  data: number;
};

// エラー時の型
type AuthError = {
  error: number;
  errorMessage: string;
  data: null;
};

// Discriminated Union型
type AuthType = AuthSuccess | AuthError;
