import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getuserLogInEmail } from "../../(sqlcall)/user";

export async function POST(req: NextRequest) {
  const data = await req.json();
  const { email, password } = data;
  const signIn = await getuserLogInEmail({ email, password });

  try {
    console.log(signIn);
    if (signIn)
      return new NextResponse(JSON.stringify({ message: "Success" }), {
        status: 201,
      });
    else
      return new NextResponse(
        JSON.stringify({ errors: "メールアドレスかパスワードが違います" }),
        { status: 400 },
      );
  } catch {
    return new NextResponse(
      JSON.stringify({ errors: "メールアドレスかパスワードが違います" }),
      { status: 400 },
    );
  }
}
