import { isIdentifier } from "../orders/model";

const allowed = new Set(["/", "/products", "/cart", "/checkout", "/account"]);
export const accountPath = "/account";

export function safeReturnUrl(input: string | null) {
  if (!input || input.length > 1024) return accountPath;
  try {
    const decoded = decodeURIComponent(input);
    if (/[\\\u0000-\u0020\u007f]/.test(decoded)) return accountPath;
    const pathname = decoded.split(/[?#]/, 1)[0];
    if (pathname === "/account/support/new") {
      const rawQuery = decoded.slice(pathname.length).split("#", 1)[0];
      const input = new URLSearchParams(rawQuery);
      const safe = new URLSearchParams();
      const orderId = input.get("orderId");
      if (isIdentifier(orderId)) safe.set("orderId", orderId);
      if (input.get("category") === "returns") safe.set("category", "returns");
      return pathname + (safe.size ? `?${safe}` : "");
    }
    if (pathname.startsWith("/account/support/") && isIdentifier(pathname.slice("/account/support/".length))) {
      return pathname;
    }
    if (/^\/account\/orders\/[a-zA-Z0-9-]{1,80}$/.test(pathname)) {
      return pathname + (decoded.endsWith("#tracking") ? "#tracking" : "");
    }
    if (/^\/account\/(orders|wishlist|addresses|profile|reviews|notifications|settings|support)$/.test(pathname)) {
      const match = pathname === "/account/orders" && decoded.match(/\?status=(active|delivered|cancelled)$/);
      return match ? pathname + match[0] : pathname;
    }
    return allowed.has(pathname) ? pathname : accountPath;
  } catch {
    return accountPath;
  }
}
