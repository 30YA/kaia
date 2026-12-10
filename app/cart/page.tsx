import type { Metadata } from "next";
import { CartPage } from "@/features/cart/cart-page";
import { CartShell } from "@/features/cart/cart-shell";
import { getCartCatalog } from "@/features/cart/service";

export const metadata: Metadata = {
  title: "سبد خرید | کایا",
  description: "محصولات انتخاب‌شده و خلاصهٔ سبد خرید کایا",
  robots: { index: false, follow: false },
  openGraph: null,
};

export default function Page() {
  return <CartShell><CartPage catalog={getCartCatalog()} /></CartShell>;
}
