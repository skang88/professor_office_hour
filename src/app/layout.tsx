import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "이동규 교수님 1:1 논문 상담 예약",
  description:
    "12월 19일, 20일, 26일, 27일, 30일 저녁 8시 이후 이동규 교수님 1:1 논문 상담 예약 시스템",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
