// import "server-only";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Discord from "next-auth/providers/discord";
import Instagram from "next-auth/providers/instagram";
import Twitter from "next-auth/providers/twitter";
import Credentials from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google,
    Discord,
    Instagram,
    Twitter,
    Credentials({
      credentials: {
        email: { type: "email", label: "Email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        // サーバー専用のユーザー検証関数は動的 import する
        // これによりトップレベルで server-only なモジュールが読み込まれず、
        // middleware がこのファイルを import しても Edge ランタイムが壊れない
        const userModule = await import("@/app/api/_sqlcall/user");
        const isValid = await userModule.getuserLogInEmail_sql({
          email,
          password,
        });

        if (!isValid) {
          return null;
        }

        const user = await userModule.getUserByEmail_sql(email);

        if (!user) {
          return null;
        }

        // NextAuthに返すユーザーオブジェクト
        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name || user.nickName,
        };
      },
    }),
  ],
  pages: {
    signOut: "/", // サインアウト後にリダイレクト
  },
});
