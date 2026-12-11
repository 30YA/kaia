export function resolveSiteIndexing(value: string | undefined, allowIndexing: string | undefined) {
  let url: string | undefined;
  if (value) {
    try {
      const parsed = new URL(value);
      if (["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password &&
          parsed.pathname === "/" && !parsed.search && !parsed.hash) url = parsed.origin;
    } catch {
      // Invalid deployment metadata keeps demo indexing disabled.
    }
  }
  return { url, index: Boolean(url) && allowIndexing === "true" };
}

export const siteIndexing = resolveSiteIndexing(process.env.KAIA_SITE_URL, process.env.KAIA_ALLOW_INDEXING);
