"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { useAuthSession } from "../auth/session-provider";
import { emptyShippingForm, type ShippingForm } from "./model";

interface Draft {
  form: ShippingForm;
  payment: string;
  sessionId: string | null;
  reviewedQuote: string | null;
}

const initial: Draft = { form: emptyShippingForm, payment: "", sessionId: null, reviewedQuote: null };
const DraftContext = createContext<readonly [Draft, Dispatch<SetStateAction<Draft>>] | null>(null);

export function CheckoutDraft({ children }: { children: ReactNode }) {
  const { auth } = useAuthSession();
  return <SessionDraft key={auth.status === "authenticated" ? auth.session.sessionId : auth.status === "initializing" ? "initializing" : "guest"}>{children}</SessionDraft>;
}

function SessionDraft({ children }: { children: ReactNode }) {
  const state = useState(initial);
  return <DraftContext.Provider value={state}>{children}</DraftContext.Provider>;
}

export function useCheckoutDraft() {
  const state = useContext(DraftContext);
  if (!state) throw new Error("Missing checkout draft");
  return state;
}

export function resetCheckoutDraft() {
  return initial;
}
