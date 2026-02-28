import type { Metadata } from "next";
import "./globals.css";
import { NextAuthProvider } from "./NextAuthProvider";

export const metadata: Metadata = {
  title: "HEW2 Platform",
  description: "Create and customize your items",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body className="h-full w-full">
        <NextAuthProvider>{children}</NextAuthProvider>
      </body>
    </html>
  );
}
