import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { getSite } from "@/content/site";
import { LostPage } from "@/components/pages/LostPage";

export async function generateMetadata(): Promise<Metadata> {
  const t = getSite(await getLocale());
  return { title: `${t.notFound.title} | ${t.company.name}`, description: t.notFound.text };
}

export default async function NotFound() {
  return <LostPage t={getSite(await getLocale())} />;
}
