import type { MetadataRoute } from "next";
import { company, getSite, locales } from "@/content/site";

export const dynamic = "force-static";

/** Every page in both languages, each listing its other-language twin. */
export default function sitemap(): MetadataRoute.Sitemap {
  const t = getSite("en");
  const paths = [
    "",
    ...[...t.websites.projects, ...t.apps.projects].map((p) => `/work/${p.slug}`),
    "/how/websites",
    "/how/apps",
  ];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${company.url}/${locale}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${company.url}/${l}${path}`])),
      },
    })),
  );
}
