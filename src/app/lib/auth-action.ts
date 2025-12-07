import { auth } from "@/auth";
import { redirect } from "next/navigation";

// 認証済みユーザーのみ実行できる関数を作るためのラッパー
export async function authenticatedAction(
  action: (session: any, formData: FormData) => Promise<void>,
  formData: FormData,
) {
  const session = await auth();

  if (!session) {
    redirect("/api/auth/signin");
  }

  return action(session, formData);
}
