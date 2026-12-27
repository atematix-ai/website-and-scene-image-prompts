import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Manrope, JetBrains_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { company, getSite } from "@/content/site";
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

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#02030A",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = getSite(locale);
  return {
    metadataBase: new URL(company.url),
    title: t.meta.title,
    description: t.meta.description,
    // The site stays out of search engines until it goes live.
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    alternates: { languages: { en: "/en", ar: "/ar" } },
    openGraph: {
      type: "website",
      siteName: t.company.name,
      title: t.meta.title,
      description: t.meta.description,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: "/scenes/hero.webp", width: 2560, height: 1440 }],
    },
  };
}

// Return visitors skip the threshold. Runs before the first paint.
const returning = `try{if(localStorage.getItem("nawwa:visited"))document.documentElement.dataset.returning="1"}catch(e){}`;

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
      className={`${instrument.variable} ${manrope.variable} ${mono.variable} ${arabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: returning }} />
        <noscript>
          <style>{`.threshold{display:none!important}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
