import type { Metadata } from "next";
import { getSite, locales } from "@/content/site";

/**
 * Metadata for one page: a title that leads with what is unique to it, a
 * description, the address of each language's version, and the share card.
 * `path` is the page's address after the language, e.g. "/work/korsi".
 */
export function pageMeta(locale: string, path: string, title: string, description: string): Metadata {
  const t = getSite(locale);
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries([...locales.map((l) => [l, `/${l}${path}`]), ["x-default", `/en${path}`]]),
    },
    openGraph: {
      type: "website",
      siteName: t.company.name,
      title,
      description,
      url: `/${locale}${path}`,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: "/scenes/hero.webp", width: 2560, height: 1440 }],
    },
  };
}
