"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AuthState, SignedIn } from "./model";
import { getCurrentSession, logout } from "./repository";

const SessionContext = createContext<{
  auth: AuthState;
  signedIn: (session: SignedIn) => void;
  signOut: () => boolean;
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

  function signOut() {
    try {
      logout(sessionStorage);
      setAuth({ status: "anonymous" });
      return true;
    } catch {
      return false;
    }
  }

  return <SessionContext.Provider value={{ auth, signedIn: setAuth, signOut }}>{children}</SessionContext.Provider>;
}

export function useAuthSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("Missing auth session provider");
  return session;
}
