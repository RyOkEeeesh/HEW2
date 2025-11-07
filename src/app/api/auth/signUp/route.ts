import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { addUser_sql } from "../../_sqlcall/user";

export async function POST(req: NextRequest) {
  const data = await req.json();
  const { email, password } = data;

  console.log("Received data:", data);
  console.log("Email:", email);
  console.log("Password:", password);

  if (!email || !password) {
    return NextResponse.json(
      { error: "メールアドレスとパスワードを入力してください" },
      { status: 400 },
    );
  }

  try {
    const t = await addUser_sql({ password, email });
    if (!t)
      return NextResponse.json(
        { error: "ユーザー登録に失敗しました" },
        { status: 500 },
      );

    return NextResponse.json({ message: "Success" }, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);

    if (error instanceof Error) {
      console.log(error.message);
      if (
        error.message === "Email already exists" ||
        error.message === "Nickname already exists"
      ) {
        return NextResponse.json(
          { error: "このメールアドレスは既に登録されています" },
          { status: 400 },
        );
      }
    }

    // その他のエラー
    return NextResponse.json(
      { error: "ユーザー登録に失敗しました" },
      { status: 500 },
    );
  }
}
