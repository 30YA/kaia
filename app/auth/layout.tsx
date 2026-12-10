import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthShell } from "@/features/auth/shell";

export const metadata: Metadata = {
  title: "ورود و ثبت‌نام | کایا",
  description: "ورود و ساخت حساب آزمایشی کایا با شماره نمونه",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
