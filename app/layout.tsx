import type { Metadata, Viewport } from "next";
import "./globals.css";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "ChartMind AI — ИИ-ассистент трейдера на Mistral",
  description:
    "Кидай скриншот графика — ИИ на базе Mistral Pixtral определит актив, направление (LONG/SHORT) с вероятностью в %, план сделки: вход, стоп, тейки, плечо и срок удержания. Работает в браузере, совместим с GitHub Pages.",
  icons: { icon: `${BASE_PATH}/favicon.svg` },
};

export const viewport: Viewport = {
  themeColor: "#070b1c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
