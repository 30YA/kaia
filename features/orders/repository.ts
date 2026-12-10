import { isMoney } from "../cart/model";
import type { PaymentAttempt } from "../payments/model";
import { asRecord, isIdentifier, isMockOrder, type MockOrder } from "./model";

export const orderStorageKey = "kaia-mock-checkout";
export type CheckoutStorage = Pick<Storage, "getItem" | "setItem">;

export interface PaymentRecord {
  attempt: PaymentAttempt;
  order?: MockOrder;
}

function isPaymentRecord(value: unknown): value is PaymentRecord {
  const { attempt, order } = asRecord(value);
  const { id, sessionId, amount, currency, createdAt, fingerprint, status } = asRecord(attempt);
  if (!isIdentifier(id) || !isIdentifier(sessionId) || !isMoney(amount) || currency !== "toman" ||
      !isMoney(createdAt) || typeof fingerprint !== "string") return false;
  if (status === "success") return isMockOrder(order) && amount === order.pricing.finalTotal && order.createdAt >= createdAt;
  return (status === "pending" || status === "failed" || status === "cancelled") && order === undefined;
}

export function readPayments(storage: CheckoutStorage): PaymentRecord[] {
  const raw = storage.getItem(orderStorageKey);
  if (raw === null) return [];
  const { version, records } = asRecord(JSON.parse(raw));
  if (version !== 1 || !Array.isArray(records) || !records.every(isPaymentRecord)) throw new Error("Invalid checkout storage");
  const attempts = new Set<string>();
  const completedSessions = new Set<string>();
  for (const { attempt } of records) {
    if (attempts.has(attempt.id) || completedSessions.has(attempt.sessionId) && attempt.status === "success") {
      throw new Error("Duplicate checkout storage record");
    }
    attempts.add(attempt.id);
    if (attempt.status === "success") completedSessions.add(attempt.sessionId);
  }
  return records;
}

export function writePayments(storage: CheckoutStorage, records: PaymentRecord[]) {
  // A successful attempt and its order share one storage write.
  storage.setItem(orderStorageKey, JSON.stringify({ version: 1, records }));
}
