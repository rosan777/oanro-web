import { cookies } from "next/headers";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Barlow_Condensed,
  Geist,
  Hind_Siliguri,
  Instrument_Serif,
  JetBrains_Mono,
  Parisienne,
  Space_Grotesk,
} from "next/font/google";
import { TrustBar } from "@/components/trust-bar";
import { authConfigured } from "@/lib/auth";
import { currentSession } from "@/lib/access";
import { publicRules } from "@/lib/public-rules";
import { Experience, Intro } from "@/components/experience";
import { Header, Footer } from "@/components/shell";
import { QuickViewHost, ToastHost, WishlistSync } from "@/components/product-card";
import { LocaleProvider } from "@/components/locale";
import { getSiteConfig } from "@/lib/site-config";
import "./globals.css";
import "./v2.css";
// The approved OANRO design system; loaded after the older sheets so it decides shared styles.
import "./oanro.css";
import "./dot-print.css";
import { CustomCursor, FloatingHelp } from "@/components/site-extras";
import { PrivacyCenter } from "@/components/privacy-center";
import { AssistantLoader } from "@/components/assistant-loader";
import { assistantEnvEnabled } from "@/lib/assistant/config";
import { publicConfig } from "@/lib/assistant/server";
import { storefrontCached } from "@/lib/storefront-cache";
import { activeBanners, listBanners } from "@/lib/banner-store";
import { contactLinks, getSiteContent } from "@/lib/site-content";
import { mediaUrl } from "@/lib/site-content-data";
import { SiteContentProvider } from "@/components/site-content-context";
import { storeLive } from "@/lib/seo";
import { getApprovedPulseStories, getSectionState } from "@/lib/website-sections";
import { PlacedPulse } from "@/components/global-pulse";
import { BottomBar } from "@/components/bottom-bar";
import { MetaPixel } from "@/components/meta-pixel";
import { ProductsProvider } from "@/components/products-context";
import {
  catalogDb,
  getStoreCollections,
  getStoreProducts,
  getStoreServices,
} from "@/lib/store-products";
import { siteUrl } from "@/lib/site-url";
import { popularSlugs } from "@/lib/product-views";
import { JsonLd } from "@/components/json-ld";
import { requestLocale, alternatesFor } from "@/lib/request-locale";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_DESCRIPTION_BN,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  DEFAULT_TITLE_BN,
  SITE_NAME,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

// Fonts (self-hosted by next/font). Each sets a CSS variable used by the stylesheets; fonts with
// preload: false only download when a page actually uses them.

const sans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});
// Bangla glyphs: Geist has none, so Bangla text falls through to Hind Siliguri.
const bangla = Hind_Siliguri({
  variable: "--font-bangla",
  subsets: ["bengali"],
  weight: ["400", "500", "600"],
  display: "swap",
});
// New brand fonts (I1 design): condensed headings, grotesk body, mono labels, handwritten signature.
const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const body = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});
const mono = JetBrains_Mono({
  variable: "--font-label",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});
const script = Parisienne({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});
// Accent serif for the brand words only (italic).
const accent = Instrument_Serif({
  variable: "--font-accent",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});
export async function generateMetadata(): Promise<Metadata> {
  const { locale, path } = await requestLocale();
  // Default link-share picture: the owner's upload (Admin → Website content → Images), else the built-in one.
  const shared = mediaUrl(await getSiteContent(), "share");
  const ogImage = shared
    ? { url: shared, width: 1200, height: 630, alt: SITE_NAME }
    : DEFAULT_OG_IMAGE;
  const bn = locale === "bn";
  const alternates = alternatesFor(path, locale);
  const title = bn ? DEFAULT_TITLE_BN : DEFAULT_TITLE,
    description = bn ? DEFAULT_DESCRIPTION_BN : DEFAULT_DESCRIPTION;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: "%s | OANRO" },
    description,
    applicationName: SITE_NAME,
    icons: { icon: "/logo.svg" },
    // Every page gets its canonical URL and EN/BN hreflang links here unless it sets its own.
    alternates,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      // The shared link points at the page itself (same address as its canonical).
      url: alternates.canonical,
      locale: bn ? "bn_BD" : "en_BD",
      alternateLocale: [bn ? "en_BD" : "bn_BD"],
      title,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}
export const dynamic = "force-dynamic";

/**
 * Shell of every page: language, shared storefront data for client components, the top bar,
 * header and footer, and the optional extras (Global Pulse, help button, bottom bar, Meta Pixel,
 * assistant, privacy center). Admin pages add their own layout inside this one.
 */
export default async function RootLayout({ children }: { children: ReactNode }) {
  const choice = (await cookies()).get("oanro-appearance")?.value;
  const appearance = choice === "dark" || choice === "light" ? choice : "system";
  const config = getSiteConfig();
  const { locale } = await requestLocale();
  const rules = await publicRules();
  // The saved admin switch controls visibility. An explicit environment stop skips the database read.
  const assistant = assistantEnvEnabled() ? await publicConfig().catch(() => null) : null;
  const content = await getSiteContent();
  // Owner messages for the top bar (cached with the storefront; dates compared now, so they switch on and off on time).
  const custom = activeBanners(
    process.env.DATABASE_URL
      ? await storefrontCached("banners", () => listBanners(catalogDb()))().catch(() => [])
      : [],
    locale,
  );
  const sections = await getSectionState();
  // The admin Services switch hides services everywhere (rows, menu, search), on top of the environment switch.
  const site = { ...config, services: config.services && sections.services };

  // Storefront data shared with client components through ProductsProvider (skipped when switched off).

  const [stories, catalog, serviceList, lines, popular, wishlistSession] = await Promise.all([
    sections["global-pulse"] ? getApprovedPulseStories() : [],
    config.products ? getStoreProducts() : [],
    site.services ? getStoreServices() : [],
    config.products ? getStoreCollections() : [],
    config.products && process.env.DATABASE_URL ? popularSlugs() : [],
    config.products && authConfigured() ? currentSession().catch(() => null) : null,
  ]);
  return (
    <html
      lang={locale}
      data-appearance={appearance}
      data-wishlist-sync={wishlistSession ? "enabled" : undefined}
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${bangla.variable} ${accent.variable} ${display.variable} ${body.variable} ${mono.variable} ${script.variable}`}
    >
      <body>
        <JsonLd data={organizationJsonLd(content.contact)} />
        <JsonLd data={websiteJsonLd()} />
        <LocaleProvider initialLocale={locale}>
          <ProductsProvider
            products={catalog}
            services={serviceList}
            collections={lines}
            popular={popular}
          >
            <Experience>
              <SiteContentProvider value={content}>
                <a className="skip-link" href="#main-content">
                  Skip to content
                </a>
                <div id="top" />
                {content.features.intro && <Intro />}
                {/* The design-system scope (.o). JUNO, the bottom bar and the floating buttons stay outside it. */}
                <div className="o">
                  <TrustBar
                    rules={rules}
                    locale={locale}
                    live={storeLive()}
                    services={site.services}
                    custom={custom}
                  />
                  <Header config={site} />
                  {children}
                  <PlacedPulse stories={stories} where={content.contact.pulseWhere} />
                  <Footer config={site} appearance={appearance} />
                  <QuickViewHost />
                  <ToastHost />
                  {wishlistSession && <WishlistSync />}
                </div>
                {content.features.cursorRing && <CustomCursor />}
                <FloatingHelp
                  whatsappUrl={contactLinks(content).whatsappButton}
                  backToTop={sections["back-to-top"]}
                />
                {content.features.bottomBar && <BottomBar shop={config.products} />}
                {content.features.metaPixel && content.contact.pixelId && (
                  <MetaPixel pixelId={content.contact.pixelId} />
                )}
                {assistant?.enabled && <AssistantLoader config={assistant} />}
                <PrivacyCenter
                  gaId={
                    content.features.googleAnalytics ? (process.env.NEXT_PUBLIC_GA_ID ?? "") : ""
                  }
                />
              </SiteContentProvider>
            </Experience>
          </ProductsProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
