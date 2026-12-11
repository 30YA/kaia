import { create } from "zustand";
import type { Ticket } from "./model";

export type SupportSessionData = { sessionId: string; tickets: readonly Ticket[] };

export const useSupportSession = create<{ data?: SupportSessionData }>(() => ({}));

export function clearSupportSession(sessionId?: string) {
  if (useSupportSession.getState().data?.sessionId !== sessionId) {
    useSupportSession.setState({ data: undefined });
  }
}
