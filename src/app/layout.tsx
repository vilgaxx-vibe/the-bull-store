import type { Metadata, Viewport } from "next";
import { Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin", "cyrillic"], variable: "--font-unbounded", display: "swap", weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  ),
  title: "The Bull — мужская одежда в Бишкеке",
  description: "Streetwear и smart-casual: наличие по филиалам Бишкека, бронь на 24 часа, доставка по Кыргызстану и Казахстану.",
  icons: { icon: "/bull-logo.jpg" },
  openGraph: { title: "The Bull — мужская одежда в Бишкеке", images: ["/bull-logo.jpg"], locale: "ru_KG" },
};

export const viewport: Viewport = {
  themeColor: "#0d0f0e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${manrope.variable} ${unbounded.variable}`}>
      <body className="min-h-dvh">
        <a href="#catalog" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-sand focus:px-4 focus:py-2 focus:text-obsidian">
          Перейти к каталогу
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
