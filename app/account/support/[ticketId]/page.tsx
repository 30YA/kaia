import { Suspense } from "react";
import { AccountSkeleton } from "@/features/account/ui";
import { TicketDetail } from "@/features/support/views";

async function TicketRoute({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  return <TicketDetail ticketId={ticketId} />;
}

export default function SupportTicketPage({ params }: { params: Promise<{ ticketId: string }> }) {
  return <Suspense fallback={<AccountSkeleton view="support" />}><TicketRoute params={params} /></Suspense>;
}
