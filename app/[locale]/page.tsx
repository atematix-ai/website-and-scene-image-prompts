import { setRequestLocale } from "next-intl/server";
import { getSite } from "@/content/site";
import { Header } from "@/components/Header";
import { Threshold } from "@/components/Threshold";
import { SceneCounter } from "@/components/SceneCounter";
import { Gull } from "@/components/Gull";
import { Hero } from "@/components/scenes/Hero";
import { Passage } from "@/components/scenes/Passage";
import { Websites } from "@/components/scenes/Websites";
import { Apps } from "@/components/scenes/Apps";
import { Process } from "@/components/scenes/Process";
import { SignalDesk } from "@/components/scenes/SignalDesk";
import { Dawn } from "@/components/scenes/Dawn";
import { Director } from "@/components/motion/Director";
import { Veils } from "@/components/motion/Veils";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getSite(locale);

  return (
    <>
      <a href="#main" className="skip-link">
        {t.ui.skip}
      </a>
      <span id="top" />
      <Header t={t} />
      <main id="main" tabIndex={-1}>
        <Hero t={t} />
        <Passage t={t} />
        <Websites t={t} />
        <Apps t={t} />
        <Process t={t} />
        <SignalDesk t={t} />
      </main>
      <Dawn t={t} />
      <SceneCounter t={t} />
      <Gull t={t} />
      <Veils />
      <div className="grain" aria-hidden="true" />
      <Threshold t={t} />
      <Director />
    </>
  );
}
