import type { Metadata } from "next";
import { OrderDetail } from "@/features/orders/account-views";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "جزئیات سفارش | کایا" };

export default async function Page({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <OrderDetail id={orderId} />;
}
