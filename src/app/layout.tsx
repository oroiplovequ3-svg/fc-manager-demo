import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "한끼분식 본부 — 프랜차이즈 관리 시스템",
  description:
    "가맹점 계약·QSC 현장 점검·점주 서류 취합·본사 자료 배포를 한 화면에서 관리하는 외식 프랜차이즈 본부 데모 시스템",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d111a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
