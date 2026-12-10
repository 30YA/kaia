import { isIdentifier } from "../orders/model";

const key = (userId?: string) => userId ? `kaia-checkout-session:${userId}` : "kaia-checkout-session";

export function readCheckoutSession(userId?: string) {
  const id = sessionStorage.getItem(key(userId));
  return isIdentifier(id) ? id : null;
}

export function startCheckoutSession(userId?: string) {
  const id = readCheckoutSession(userId) ?? crypto.randomUUID();
  sessionStorage.setItem(key(userId), id);
  return id;
}

export function clearCheckoutSession(id: string, userId?: string) {
  if (readCheckoutSession(userId) === id) sessionStorage.removeItem(key(userId));
}
