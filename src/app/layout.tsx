import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { NextAuthProvider } from "./NextAuthProvider";
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <NextAuthProvider>
        <body className="h-full w-full">{children}</body>
      </NextAuthProvider>
    </html>
  );
}
