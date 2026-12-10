import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AccountSkeleton } from "@/features/account/ui";
import { ProtectedAccount } from "@/features/account/layout";

export const metadata: Metadata = {
  title: "حساب کاربری | کایا",
  description: "فضای حساب آزمایشی کایا",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<AccountSkeleton shell />}><ProtectedAccount>{children}</ProtectedAccount></Suspense>;
}
