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
        email: { type: "Email", label: "Email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const response = await fetch("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        });
        if (!response.ok) return null;
        return (await response.json()) ?? null;
      },
    }),
  ],
});
