"use client";

import localFont from "next/font/local";
import { ErrorState } from "@/components/layout/error-state";
import "./globals.css";

const vazir = localFont({
  src: [
    { path: "../assets/fonts/Vazir-Regular.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/Vazir-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-vazir",
  display: "swap",
  adjustFontFallback: false,
});

export default function GlobalError({ retry }: { retry: () => void }) {
  return <html lang="fa" dir="rtl" className={vazir.variable} data-theme="dark">
    <body>
      <title>خطا در نمایش صفحه | کایا</title>
      <main className="grid min-h-dvh items-center"><ErrorState retry={retry} /></main>
    </body>
  </html>;
}
