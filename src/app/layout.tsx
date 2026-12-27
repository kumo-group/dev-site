import "@kumo-group/docs-ui/search.css";
import { UnifiedSearchProvider } from "@kumo-group/docs-ui/components/unified-search";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type React from "react";
import { Geist_Mono, Inter, Sora } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteChrome } from "@/components/site-chrome";
import { siteConfig } from "@/lib/config";
import { createSiteStructuredData } from "@/lib/structured-data";
import { getBaseUrl } from "@/lib/url";
import { SITE_HOME_DESCRIPTION, SITE_HOME_TITLE } from "@/lib/site-metadata";
import { JsonLd } from "@kumo-group/docs-ui/components/json-ld";
import { FontAwesomeScript as WebFA } from "@kumo-group/eclipse";
import "./globals.css";

// The 2026-rebrand shell (Sora/Inter, redesign Header/Footer) with site
// structured data. FontAwesome stays mounted while pages that still use fa-*
// glyphs are being rebuilt in the new system.

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

// A true monospace for terminal transcripts (the homepage comparison), where
// columns have to line up; --font-mono stays Inter for inline code chips.
// Not preloaded: only pages that render it fetch it.
const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-terminal",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  title: {
    default: SITE_HOME_TITLE,
    template: `%s | Kumo`,
  },
  description: SITE_HOME_DESCRIPTION,
  openGraph: {
    title: SITE_HOME_TITLE,
    description: SITE_HOME_DESCRIPTION,
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [siteConfig.ogImage],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_HOME_TITLE,
    description: SITE_HOME_DESCRIPTION,
    images: [siteConfig.ogImage],
  },
};

const siteStructuredData = createSiteStructuredData();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // `data-scroll-behavior` is what lets Next temporarily force
    // `scroll-behavior: auto` during route transitions. Without it, the
    // unlayered `html { scroll-behavior: smooth }` in globals.css makes every
    // client-side navigation *animate* its scroll-to-top instead of snapping.
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${sora.variable} ${inter.variable} ${geistMono.variable}`}
    >
      <head>
        <Script
          id="fontawesome"
          src={WebFA}
          crossOrigin="anonymous"
          data-auto-add-css="false"
          strategy="afterInteractive"
        />
        <JsonLd id="site-structured-data" data={siteStructuredData} />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <UnifiedSearchProvider>
            <a href="#content" className="skip-link">
              Skip to content
            </a>
            {/* The campaign landing pages under /lp carry their own header and
                footer (app/lp/layout.tsx); SiteChrome drops the site's for them. */}
            <SiteChrome>
              <Header />
            </SiteChrome>
            <main id="content" className="min-h-screen">
              {children}
            </main>
            <SiteChrome>
              <Footer />
            </SiteChrome>
          </UnifiedSearchProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
