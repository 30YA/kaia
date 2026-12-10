import type { Metadata } from "next";
import { ProfileView } from "@/features/profile/views";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "اطلاعات حساب | کایا" };

export default function Page() {
  return <ProfileView />;
}
