export const recentLimit = 8;
export const recentStorageKey = "kaia-recently-viewed";

export function recentProductIds(value: unknown, currentId?: string): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string =>
    typeof id === "string" && id.length <= 64 && /^[a-z0-9-]+$/u.test(id) && id !== currentId,
  ))].slice(0, recentLimit);
}

export function recordProductView(value: unknown, id: string) {
  return [id, ...recentProductIds(value, id)].slice(0, recentLimit);
}
