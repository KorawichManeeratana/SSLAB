import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SSLAB",
  description: "ระบบสนับสนุนการเรียนการสอนรายวิชาการพัฒนาเว็บฝั่งเซิร์ฟเวอร์",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      data-theme="light"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
