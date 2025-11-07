import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getuserLogInEmail_sql } from "../../_sqlcall/user";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const { email, password } = data;
    const signIn = await getuserLogInEmail_sql({ email, password });
    if (signIn)
      return new NextResponse(JSON.stringify({ message: "Success" }), {
        status: 201,
      });
    else
      return new NextResponse(
        JSON.stringify({ error: "メールアドレスかパスワードが違います" }),
        { status: 400 },
      );
  } catch (err) {
    console.log(err);
    return new NextResponse(
      JSON.stringify({ error: "メールアドレスかパスワードが違います" }),
      { status: 400 },
    );
  }
}
