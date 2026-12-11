"use client";

import { useAuthSession } from "../auth/session-provider";
import { getCurrentSession } from "../auth/repository";
import { getOrdersByUserId } from "../orders/account-service";
import { createTicket, addTicketMessage, closeTicket } from "./service";
import type { Ticket, TicketInput } from "./model";
import { useSupportSession } from "./store";

export function useTicketActions() {
  const { auth } = useAuthSession();

  function mutate<T extends { ok: true; ticket: Ticket } | { ok: false; message: string }>(
    action: (current: Extract<typeof auth, { status: "authenticated" }>, tickets: readonly Ticket[], now: number) => T,
  ) {
    const now = Date.now();
    let current;
    try {
      current = getCurrentSession(sessionStorage, now);
    } catch {
      return { ok: false as const, message: "دسترسی به نشست آزمایشی ممکن نشد." };
    }
    if (auth.status !== "authenticated" || current.status !== "authenticated" || current.session.sessionId !== auth.session.sessionId) {
      return { ok: false as const, message: "برای ادامه دوباره وارد حساب آزمایشی شو." };
    }
    const { sessionId } = current.session;
    const data = useSupportSession.getState().data;
    const tickets = data?.sessionId === sessionId ? data.tickets : [];
    const result = action(current, tickets, now);
    if (result.ok) {
      useSupportSession.setState({ data: { sessionId, tickets: [result.ticket, ...tickets.filter(({ id }) => id !== result.ticket.id)] } });
    }
    return result;
  }

  return {
    create: (input: TicketInput, submissionId: string) => mutate((current, tickets, now) => {
      try {
        const orders = input.orderId ? getOrdersByUserId(localStorage, current.user.id) : [];
        return createTicket(current, tickets, orders, input, submissionId, now);
      } catch {
        return { ok: false as const, message: "خواندن سفارش آزمایشی ممکن نشد. دوباره تلاش کن." };
      }
    }),
    reply: (id: string, content: string, submissionId: string) => mutate((current, tickets, now) => addTicketMessage(current, tickets, id, content, submissionId, now)),
    close: (id: string) => mutate((current, tickets, now) => closeTicket(current, tickets, id, now)),
  };
}
