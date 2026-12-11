"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { orderStorageKey } from "../orders/repository";
import { getOrdersByUserId } from "../orders/account-service";
import { useSupportSession } from "../support/store";
import { getTicketsByUserId } from "../support/service";
import type { Ticket } from "../support/model";
import type { MockOrder } from "../orders/model";
import { defaultPreferences, getNotifications, markNotificationsRead, notificationStorageKey, readNotificationState, type Notification, type NotificationType } from "../notifications/service";

const AccountContext = createContext<{
  orders: readonly MockOrder[];
  tickets: readonly Ticket[];
  ordersReady: boolean;
  orderError: boolean;
  refresh: () => void;
  notifications: readonly Notification[];
  preferences: typeof defaultPreferences;
  markRead: (rows: readonly Notification[]) => void;
  setPreference: (type: NotificationType, enabled: boolean) => void;
  notificationError: boolean;
} | null>(null);

export function AccountData({ userId, sessionId, children }: { userId: string; sessionId: string; children: ReactNode }) {
  const support = useSupportSession(({ data }) => data?.sessionId === sessionId ? data : undefined);
  const [supportReceipts, setSupportReceipts] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState<{ orders: readonly MockOrder[]; error: boolean }>();
  const [notificationState, setNotificationState] = useState(() => readNotificationState(null));
  const [notificationError, setNotificationError] = useState(false);
  const key = notificationStorageKey(userId);

  function refresh() {
    try { setLoaded({ orders: getOrdersByUserId(localStorage, userId), error: false }); }
    catch { setLoaded({ orders: [], error: true }); }
  }

  useEffect(() => {
    function restore(event?: StorageEvent) {
      if (!event || !event.key || event.key === orderStorageKey) {
        try { setLoaded({ orders: getOrdersByUserId(localStorage, userId), error: false }); }
        catch { setLoaded({ orders: [], error: true }); }
      }
      if (!event || !event.key || event.key === key) {
        try { setNotificationState(readNotificationState(localStorage.getItem(key))); }
        catch { setNotificationError(true); }
      }
    }
    queueMicrotask(() => restore());
    window.addEventListener("storage", restore);
    return () => window.removeEventListener("storage", restore);
  }, [key, userId]);

  function update(updateState: (current: typeof notificationState) => typeof notificationState) {
    try {
      const current = readNotificationState(localStorage.getItem(key));
      const next = updateState(current);
      localStorage.setItem(key, JSON.stringify({ version: 1, ...next }));
      setNotificationState(next);
      setNotificationError(false);
    } catch { setNotificationError(true); }
  }
  const orders = loaded?.orders ?? [];
  const tickets = getTicketsByUserId(support?.tickets ?? [], userId);
  const notifications = loaded ? getNotifications(userId, orders, notificationState.preferences, { ...notificationState.receipts, ...supportReceipts }, tickets) : [];
  return <AccountContext.Provider value={{
    orders, tickets, ordersReady: Boolean(loaded), orderError: loaded?.error ?? false, refresh,
    notifications, preferences: notificationState.preferences, notificationError,
    markRead: (rows) => {
      const owned = rows.filter((row) => row.userId === userId);
      const supportRows = owned.filter(({ type }) => type === "support");
      const storedRows = owned.filter(({ type }) => type !== "support");
      const now = Date.now();
      if (supportRows.length) setSupportReceipts((current) => markNotificationsRead(current, supportRows, now));
      if (storedRows.length) update((state) => ({ ...state, receipts: markNotificationsRead(state.receipts, storedRows, now) }));
    },
    setPreference: (type, enabled) => update((state) => ({ ...state, preferences: { ...state.preferences, [type]: enabled } })),
  }}>{children}</AccountContext.Provider>;
}

export function useAccountData() {
  const data = useContext(AccountContext);
  if (!data) throw new Error("Missing customer account data");
  return data;
}
