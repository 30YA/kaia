import type { Metadata } from "next";
import { AccountSettings } from "@/features/notifications/views";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "تنظیمات حساب | کایا" };

export default function Page() {
  return <AccountSettings />;
}
