import type { Metadata } from "next";
import { OrderHistory } from "@/features/orders/account-views";
import { orderFilters, type OrderFilter } from "@/features/orders/account-service";

// The shared demo-session guard reveals this segment only after browser hydration.
export const instant = false;

export const metadata: Metadata = { title: "سفارش‌های من | کایا" };

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string | string[] }> }) {
  const { status } = await searchParams;
  const filter = typeof status === "string" && Object.hasOwn(orderFilters, status) ? status as OrderFilter : "all";
  return <OrderHistory filter={filter} />;
}
