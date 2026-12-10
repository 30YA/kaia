import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { RouteScroll } from "@/components/layout/route-scroll";
import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import { ShopProvider } from "@/components/layout/shop-provider";
import { site } from "@/config/site";
import { siteIndexing } from "@/config/site-metadata";
import { getProducts } from "@/features/products/service";
import { Providers } from "./providers";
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

const { url: siteUrl, index: isIndexable } = siteIndexing;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: site.title,
  description: site.description,
  robots: { index: isIndexable, follow: isIndexable },
  openGraph: {
    title: site.title,
    description: site.description,
    siteName: "کایا",
    type: "website",
    locale: "fa_IR",
    ...(siteUrl ? { images: [{ url: "/images/hero/v2/campaign-1440.webp", alt: "هودی مشکی کایا در کوهستان" }] } : {}),
  },
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const productIds = getProducts().map(({ id }) => id);

  return (
    <html lang="fa" dir="rtl" className={`${vazir.variable} cart-mobile:has-[[data-cart-mobile-bar]]:[scroll-padding-block-end:calc(105px+env(safe-area-inset-bottom))] checkout-mobile:has-[[data-checkout-actions]]:[scroll-padding-block-end:calc(116px+env(safe-area-inset-bottom))]`} suppressHydrationWarning>
      <body className="max-lg:has-[[data-product-detail]]:pb-[calc(4rem+env(safe-area-inset-bottom))] cart-mobile:has-[[data-cart-mobile-bar]]:pb-[calc(105px+env(safe-area-inset-bottom))] checkout-mobile:has-[[data-checkout-actions]]:pb-[calc(115px+env(safe-area-inset-bottom))]">
        <Providers>
          <ShopProvider>
            <a className="fixed start-2 top-2 z-[var(--layer-notice)] -translate-y-[150%] rounded-panel bg-primary px-5 py-2.5 text-primary-foreground focus:translate-y-0" href="#content">پرش به محتوای اصلی</a>
            <Suspense fallback={null}><StorefrontChrome><Header productIds={productIds} /></StorefrontChrome></Suspense>
            <main id="content" tabIndex={-1}>{children}</main>
            <Suspense fallback={null}><StorefrontChrome><Footer /></StorefrontChrome></Suspense>
            <Suspense fallback={null}><RouteScroll /></Suspense>
          </ShopProvider>
        </Providers>
      </body>
    </html>
  );
}
