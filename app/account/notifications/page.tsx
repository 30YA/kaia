import type { Metadata } from "next";
import { NotificationsView } from "@/features/notifications/views";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "اطلاع‌رسانی‌ها | کایا" };

export default function Page() {
  return <NotificationsView />;
}
