import type { Metadata } from "next";
import { getSite, locales } from "@/content/site";

/**
 * Metadata for one page: a title that leads with what is unique to it, a
 * description, the address of each language's version, and the share card.
 * `path` is the page's address after the language, e.g. "/work/korsi".
 */
/** The share card for each language: the hero scene with its headline,
 *  drawn by scripts/og-image.mjs. */
export function shareCard(locale: string) {
  const t = getSite(locale);
  // The card carries the headline, so its description does too.
  const alt = `${t.hero.title} ${t.alts.hero}`;
  return {
    openGraph: [{ url: `/og/${locale}.jpg`, width: 1200, height: 630, type: "image/jpeg", alt }],
    twitter: { card: "summary_large_image" as const, images: [{ url: `/og/${locale}.jpg`, alt }] },
  };
}

export function pageMeta(locale: string, path: string, title: string, description: string): Metadata {
  const t = getSite(locale);
  const card = shareCard(locale);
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
      images: card.openGraph,
    },
    twitter: { ...card.twitter, title, description },
  };
}
