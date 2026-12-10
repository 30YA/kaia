export function normalizePersian(value: string) {
  return value.normalize("NFKC").replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[\s\u200c\u200d\u0640\u064b-\u065f]/g, "").toLowerCase();
}

export function cleanSearchTerm(value: string) {
  return value.trim().replace(/\s+/gu, " ").slice(0, 100);
}
