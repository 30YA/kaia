import { Suspense } from "react";
import { AccountSkeleton } from "@/features/account/ui";
import { NewTicket } from "@/features/support/views";

type Query = Promise<{ orderId?: string | string[]; category?: string | string[] }>;

async function TicketRoute({ searchParams }: { searchParams: Query }) {
  const { orderId, category } = await searchParams;
  return <NewTicket orderId={typeof orderId === "string" ? orderId : undefined} category={typeof category === "string" ? category : undefined} />;
}

export default function NewSupportTicketPage({ searchParams }: { searchParams: Query }) {
  return <Suspense fallback={<AccountSkeleton view="support" />}><TicketRoute searchParams={searchParams} /></Suspense>;
}
