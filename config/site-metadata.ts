const url = process.env.KAIA_SITE_URL;
export const siteIndexing = { url, index: Boolean(url) && process.env.KAIA_ALLOW_INDEXING === "true" };
