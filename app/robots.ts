import type { MetadataRoute } from "next";
import { siteIndexing } from "@/config/site-metadata";

export default function robots(): MetadataRoute.Robots {
  const { url, index } = siteIndexing;
  if (!index || !url) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", url).href };
}
