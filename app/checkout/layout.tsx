import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CheckoutDraft } from "@/features/checkout/draft";

export const metadata: Metadata = {
  title: "تکمیل سفارش | کایا",
  description: "تکمیل آزمایشی سفارش در فروشگاه کایا",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return <CheckoutDraft>{children}</CheckoutDraft>;
}
