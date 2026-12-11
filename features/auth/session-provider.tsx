"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { AuthState, SignedIn } from "./model";
import { getCurrentSession, logout } from "./repository";

import { useAddressSession } from "../addresses/store";
import { clearSupportSession } from "../support/store";
import { useReviewSession } from "../reviews/store";
import { normalizeDisplayName } from "../profile/service";

const SessionContext = createContext<{
  auth: AuthState;
  signedIn: (session: SignedIn) => void;
  signOut: () => boolean;
  updateDisplayName: (name: string) => boolean;
} | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ status: "initializing" });

  useEffect(() => {
    let mounted = true;
    function restore() {
      if (!mounted) return;
      let next: AuthState;
      try {
        next = getCurrentSession(sessionStorage, Date.now());
      } catch {
        next = { status: "anonymous", issue: "storage" };
      }
      setAuth((previous) => previous.status === "authenticated" && next.status === "authenticated" &&
        previous.session.sessionId === next.session.sessionId && previous.session.expiresAt === next.session.expiresAt &&
        previous.user.id === next.user.id ? previous : next);
    }

    queueMicrotask(restore);
    window.addEventListener("focus", restore);
    document.addEventListener("visibilitychange", restore);
    return () => {
      mounted = false;
      window.removeEventListener("focus", restore);
      document.removeEventListener("visibilitychange", restore);
    };
  }, []);

  useEffect(() => {
    if (auth.status !== "authenticated") return;
    const { sessionId, expiresAt } = auth.session;
    const timer = window.setTimeout(() => {
      setAuth((current) => current.status === "authenticated" && current.session.sessionId === sessionId ? { status: "expired" } : current);
    }, Math.max(0, expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [auth]);

  const sessionId = auth.status === "authenticated" ? auth.session.sessionId : undefined;
  useEffect(() => {
    if (useAddressSession.getState().data?.sessionId !== sessionId) useAddressSession.setState({ data: undefined });
    if (useReviewSession.getState().data?.sessionId !== sessionId) useReviewSession.setState({ data: undefined });
    clearSupportSession(sessionId);
  }, [sessionId]);

  function updateDisplayName(value: string) {
    const displayName = normalizeDisplayName(value);
    if (!displayName || auth.status !== "authenticated" || auth.session.expiresAt <= Date.now()) return false;
    setAuth((current) => current.status === "authenticated" && current.session.sessionId === sessionId
      ? { ...current, user: { ...current.user, displayName } } : current);
    return true;
  }

  function signOut() {
    try {
      logout(sessionStorage);
      clearSupportSession();
      setAuth({ status: "anonymous" });
      return true;
    } catch {
      return false;
    }
  }

  return <SessionContext.Provider value={{ auth, signedIn: setAuth, signOut, updateDisplayName }}>{children}</SessionContext.Provider>;
}

const subscribeToHydration = () => () => {};
const initializing: AuthState = { status: "initializing" };

export function useAuthSession() {
  // A streamed header can hydrate after the provider has restored the browser session.
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const session = useContext(SessionContext);
  if (!session) throw new Error("Missing auth session provider");
  return hydrated ? session : { ...session, auth: initializing };
}
