import { sanitizeCart } from "./model";

export const cartStorageKey = "kaia-cart";
export const cartStorageVersion = 2;

export function decodeCartStorage(raw: string | null) {
  if (raw === null) return null;
  try {
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || !("state" in saved)) return null;
    const version = "version" in saved ? saved.version : undefined;
    if (version !== undefined && version !== 0 && version !== 1 && version !== cartStorageVersion) return null;
    return { state: sanitizeCart(saved.state), version: cartStorageVersion };
  } catch {
    return null;
  }
}
