import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Православный Катехизис — Тест",
  description: "Проверка знаний по основам православного вероучения с комментариями на базе ИИ",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body style={{ position: "relative", zIndex: 1 }}>{children}</body>
    </html>
  );
}
