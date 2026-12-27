import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getSite, locales } from "@/content/site";

// Any address under a language that is not a page shows the 404 inside the
// site's layout. The static copy gets one such page per language (/lost/).
export function generateStaticParams() {
  return locales.map((locale) => ({ locale, rest: ["lost"] }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[...rest]">): Promise<Metadata> {
  const t = getSite((await params).locale);
  return { title: `${t.notFound.title} | ${t.company.name}`, description: t.notFound.text };
}

export default async function Rest({ params }: PageProps<"/[locale]/[...rest]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  notFound();
}
