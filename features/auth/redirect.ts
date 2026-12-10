const allowed = new Set(["/", "/products", "/cart", "/checkout", "/account"]);
export const accountPath = "/account";

export function safeReturnUrl(input: string | null) {
  if (!input || input.length > 1024) return accountPath;
  try {
    const decoded = decodeURIComponent(input);
    if (/[\\\u0000-\u0020\u007f]/.test(decoded)) return accountPath;
    const pathname = decoded.split(/[?#]/, 1)[0];
    return allowed.has(pathname) ? pathname : accountPath;
  } catch {
    return accountPath;
  }
}

export const authForAccount = "/auth?returnTo=%2Faccount";
