import type { Metadata } from "next";
import { ReviewsView } from "@/features/reviews/view";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "نظرات من | کایا" };

export default function Page() {
  return <ReviewsView />;
}
