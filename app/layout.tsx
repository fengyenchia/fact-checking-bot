import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://is-this-a-scam-demo.vercel.app/"),
  title: "星之助在線打詐｜網購防詐查證小工具",
  description:
    "在模擬 Threads 交易情境中，透過連結查證、帳號查證、對話截圖與 AI 快速對話，辨識網購詐騙線索並取得查證與通報建議。",
  openGraph: {
    title: "星之助在線打詐｜網購防詐查證小工具",
    description: "透過連結查證、帳號查證、對話截圖與快速對話，辨識網購詐騙線索。",
    locale: "zh_TW",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" className="h-full w-full overflow-x-clip antialiased">
      <body className="flex min-h-full min-w-0 w-full flex-col">
        {children}
      </body>
    </html>
  );
}
