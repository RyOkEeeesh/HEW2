import "./globals.css";
import { NextAuthProvider } from "./NextAuthProvider";
import { Provider } from "@/components/ui/provider";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="h-full w-full">
        <NextAuthProvider>
          <Provider>{children}</Provider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
