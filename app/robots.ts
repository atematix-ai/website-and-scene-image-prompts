import type { MetadataRoute } from "next";
import { company } from "@/content/site";

export const dynamic = "force-static";

// Crawlers may read every page; each page's own robots tag keeps it out of
// search results until the site goes live (see app/[locale]/layout.tsx).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${company.url}/sitemap.xml`,
  };
}
