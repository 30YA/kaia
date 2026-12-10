import { isIdentifier } from "../orders/model";

const key = "kaia-checkout-session";

export function readCheckoutSession() {
  const id = sessionStorage.getItem(key);
  return isIdentifier(id) ? id : null;
}

export function startCheckoutSession() {
  const id = readCheckoutSession() ?? crypto.randomUUID();
  sessionStorage.setItem(key, id);
  return id;
}

export function clearCheckoutSession(id: string) {
  if (readCheckoutSession() === id) sessionStorage.removeItem(key);
}
