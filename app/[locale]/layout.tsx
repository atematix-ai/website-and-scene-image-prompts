import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Manrope, JetBrains_Mono, IBM_Plex_Sans_Arabic, Kalam, Aref_Ruqaa } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { company, getSite } from "@/content/site";
import { RouteTide } from "@/components/motion/RouteTide";
import { shareCard } from "@/lib/meta";
import { GPU_CHECK } from "@/lib/film";
import "../globals.css";

const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", preload: false });
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});
// Handwriting for the logbook's ink. Only fetched once someone writes in it.
const hand = Kalam({ subsets: ["latin"], weight: "400", variable: "--font-kalam", display: "swap", preload: false });
const handArabic = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-ruqaa",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Only the two languages exist: any other first segment is a 404.
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: "#02030A",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = getSite(locale);
  return {
    // Share cards and alternates point at the address the site is served
    // from (NAWWA_SITE_URL, e.g. its GitHub Pages address), else its domain.
    metadataBase: new URL(process.env.NAWWA_SITE_URL || company.url),
    title: t.meta.title,
    description: t.meta.description,
    // The site stays out of search engines until it goes live.
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    openGraph: {
      type: "website",
      siteName: t.company.name,
      title: t.meta.title,
      description: t.meta.description,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: shareCard(locale).openGraph,
    },
    twitter: { ...shareCard(locale).twitter, title: t.meta.title, description: t.meta.description },
  };
}

// Runs before the first paint on every page: skip the threshold for return
// visitors, keep motion paused if they paused it, and judge the GPU. (The home
// page lays itself out as a film with its own script: see FilmBoot.)
const boot = `(function(){var d=document.documentElement;try{if(localStorage.getItem("nawwa:visited"))d.dataset.returning="1";if(localStorage.getItem("nawwa:still"))d.dataset.still="1"}catch(e){}${GPU_CHECK}})()`;

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = getSite(locale);

  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: t.company.name,
    url: company.url,
    email: company.email,
    address: { "@type": "PostalAddress", addressLocality: t.company.cityShort, addressCountry: "EG" },
  };

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${instrument.variable} ${manrope.variable} ${mono.variable} ${arabic.variable} ${hand.variable} ${handArabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <noscript>
          {/* Without scripts: no entry screen, the city already drained so its
              projects show, the lever, logbook and simple form (which
              need scripts) give way to plain email and WhatsApp links, the
              scene counter, menu and sound (all scripts) are not shown, and
              the language switch stays in the header on phones too. The
              [hidden] override sits in Tailwind's base layer: an !important
              rule in a layer outranks an unlayered one. */}
          <style>{`.threshold,.copy-websites-surface .button-row,.copy-websites-city .raise,.simple-link,.logbook,.scene-counter,.header-menu,.sound-toggle{display:none!important}.site-header .lang-switch{display:inline-flex!important}.scene-websites{--tide:1!important}@layer base{.copy-websites-city[hidden]{display:block!important}}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        <NextIntlClientProvider>
          {children}
          <RouteTide />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
