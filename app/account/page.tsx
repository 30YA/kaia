import type { Metadata } from "next";
import { AccountOverview } from "@/features/account/overview";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "حساب کاربری | کایا" };

export default function Page() {
  return <AccountOverview />;
}
