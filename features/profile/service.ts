export function normalizeDisplayName(value: string) {
  const name = value.trim().replace(/ +/g, " ");
  return name.length >= 2 && name.length <= 48 && /^[\p{L}\p{M}‌ -]+$/u.test(name) ? name : undefined;
}
