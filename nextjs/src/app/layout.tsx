import "./globals.css";
import { NextAuthProvider } from "./NextAuthProvider";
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
