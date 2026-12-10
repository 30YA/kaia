import type { Metadata } from "next";
import { AddressesView } from "@/features/addresses/views";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "آدرس‌های من | کایا" };

export default function Page() {
  return <AddressesView />;
}
