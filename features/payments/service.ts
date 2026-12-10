import { isMoney } from "../cart/model";
import { isIdentifier, isMockOrder, type MockOrder } from "../orders/model";
import { readPayments, writePayments, type CheckoutStorage } from "../orders/repository";
import type { PaymentOutcome } from "./model";

export function initiatePayment(storage: CheckoutStorage, sessionId: string, fingerprint: string, amount: number) {
  if (!isIdentifier(sessionId) || !isMoney(amount)) throw new Error("Invalid payment request");
  const records = readPayments(storage);
  const previous = records.find(({ attempt }) => attempt.sessionId === sessionId && attempt.status === "success")
    ?? records.find(({ attempt }) =>
      attempt.sessionId === sessionId && attempt.status === "pending" && attempt.fingerprint === fingerprint && attempt.amount === amount);
  if (previous) return previous.attempt;

  const attempt = { id: crypto.randomUUID(), sessionId, amount, fingerprint, currency: "toman", status: "pending", createdAt: Date.now() } as const;
  writePayments(storage, [...records, { attempt }]);
  return attempt;
}

export function completeMockPayment(storage: CheckoutStorage, id: string, sessionId: string, outcome: PaymentOutcome, confirmation?: { fingerprint: string; order: MockOrder }) {
  const records = readPayments(storage);
  const record = records.find(({ attempt }) => attempt.id === id && attempt.sessionId === sessionId);
  if (!record) return undefined;
  const previous = records.find(({ attempt }) => attempt.sessionId === sessionId && attempt.status === "success");
  if (previous) return previous;
  if (record.attempt.status !== "pending") return record;
  if (outcome === "success" && (
    !confirmation || confirmation.fingerprint !== record.attempt.fingerprint ||
    !isMockOrder(confirmation.order) || confirmation.order.pricing.finalTotal !== record.attempt.amount
  )) return undefined;

  const updated = {
    attempt: { ...record.attempt, status: outcome },
    ...(outcome === "success" && confirmation ? { order: confirmation.order } : {}),
  };
  writePayments(storage, records.map((entry) => entry === record ? updated : entry));
  return updated;
}

export function cancelPayment(storage: CheckoutStorage, id: string, sessionId: string) {
  return completeMockPayment(storage, id, sessionId, "cancelled");
}

export function getPaymentResult(storage: CheckoutStorage, id: string | null) {
  if (!isIdentifier(id)) return undefined;
  return readPayments(storage).find(({ attempt }) => attempt.id === id && attempt.status !== "pending");
}

export function completedPayment(storage: CheckoutStorage, sessionId: string) {
  return readPayments(storage).find(({ attempt }) => attempt.sessionId === sessionId && attempt.status === "success")?.attempt;
}

export async function withCheckoutLock<T>(task: () => T | Promise<T>): Promise<T> {
  if (navigator.locks) return navigator.locks.request("kaia-checkout", task);
  return task();
}
