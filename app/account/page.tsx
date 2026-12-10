import type { Metadata } from "next";
import { AccountEntry } from "@/features/account/entry";

export const metadata: Metadata = {
  title: "حساب کاربری | کایا",
  description: "فضای حساب آزمایشی کایا",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default function AccountPage() {
  return <AccountEntry />;
}
