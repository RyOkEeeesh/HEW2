import "./globals.css";
import { NextAuthProvider } from "./NextAuthProvider";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <NextAuthProvider>
        <body className="w-full h-full" >
          {children}
        </body>
      </NextAuthProvider >
    </html>
  );
}
