'use server'
import 'server-only'
import { handlers } from "@/auth"
import { createUser, validateUserLogin } from '@/app/actions/_sqlcall/user';
export const { GET, POST } = handlers;


export async function signUp(req: {email:string,password:string}) :Promise<string|undefined> {
  const { email, password } = await req;

  console.log("Received data:", await req);
  console.log("Email:", email);
  console.log("Password:", password);

  if (!email || !password) 
    return "メールアドレスとパスワードを入力してください";
  try {
    const t = await createUser({ password, email });
    if (!t)
      return "ユーザー登録に失敗しました";
    return;
  } catch (error) {
    console.error("Error creating user:", error);
    if (error instanceof Error) {
      console.log(error.message);
      if (
        error.message === "Email already exists" ||
        error.message === "Nickname already exists"
      ) 
        return "このメールアドレスは既に登録されています";
    }
    // その他のエラー
    return "ユーザー登録に失敗しました";
  }
}

