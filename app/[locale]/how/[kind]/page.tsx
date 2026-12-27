import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getSite, locales } from "@/content/site";
import { HowPage } from "@/components/pages/HowPage";
import { pageMeta } from "@/lib/meta";

const kinds = ["websites", "apps"] as const;
type Kind = (typeof kinds)[number];
const isKind = (k: string): k is Kind => (kinds as readonly string[]).includes(k);

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => kinds.map((kind) => ({ locale, kind })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/how/[kind]">): Promise<Metadata> {
  const { locale, kind } = await params;
  if (!isKind(kind)) return {};
  const t = getSite(locale);
  return pageMeta(locale, `/how/${kind}`, `${t[kind].how} | ${t.company.name}`, t.how.intro[kind]);
}

export default async function How({ params }: PageProps<"/[locale]/how/[kind]">) {
  const { locale, kind } = await params;
  if (!isKind(kind)) notFound();
  setRequestLocale(locale);
  return <HowPage t={getSite(locale)} kind={kind} />;
}
