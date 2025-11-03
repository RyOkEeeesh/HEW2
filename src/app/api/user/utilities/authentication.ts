"use server";
import "server-only";
import { auth, signOut } from "@/auth";
import { getUserIdByEmail } from "../../_sqlcall/user";

export async function getAuth() {
  const session = await auth();

  if (!session || !session.user || !session.user.email)
    return { error: "認証が必要です", data: null };

  const getid = await getUserIdByEmail({ email: session.user.email });
  if (getid.error != null) {
    if (getid.data == null) {
      console.error("IDが見つかりません、dbを確認してください。");
      await signOut();
    }
    console.error(getid.error);
    return { error: "認証が必要です", data: null };
  }
  return { error: null, data: getid.data };
}
