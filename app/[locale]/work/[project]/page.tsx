import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getSite, locales } from "@/content/site";
import { CasePage, allProjects } from "@/components/pages/CasePage";
import { pageMeta } from "@/lib/meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => allProjects(getSite(locale)).map((p) => ({ locale, project: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[project]">): Promise<Metadata> {
  const { locale, project } = await params;
  const t = getSite(locale);
  const p = allProjects(t).find((x) => x.slug === project);
  if (!p) return {};
  return pageMeta(locale, `/work/${p.slug}`, `${p.name} | ${t.company.name}`, `${t.ui.concept}. ${p.type}. ${p.line}`);
}

export default async function Work({ params }: PageProps<"/[locale]/work/[project]">) {
  const { locale, project } = await params;
  setRequestLocale(locale);
  const t = getSite(locale);
  if (!allProjects(t).some((p) => p.slug === project)) notFound();
  return <CasePage t={t} slug={project} />;
}
