import type { Metadata } from "next";
import { getBaseUrl } from "@/lib/url";
import { SITE_NAME } from "@/lib/site-metadata";
import { siteConfig } from "@/lib/config";
import { getAgentMarkdownPath, getMarkdownUrlPath } from "@/lib/agent-markdown";
import { OG_HEIGHT, OG_WIDTH, type OgAccent } from "@kumo-group/docs-ui/components/og-image";

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  /** Accepted from existing page metadata; the static site card does not use it. */
  ogKicker?: string;
  /** Accepted from existing page metadata; the static site card does not use it. */
  ogAccent?: OgAccent;
  /**
   * A page with its own social card names its image here, with alt text for
   * the platforms that read it. The default site card is skipped.
   */
  ogImage?: { path: string; alt: string };
};

/**
 * Google rewrites a title link when the title doesn't identify the site,
 * falling back to whatever inbound links call the page. Titles here are
 * inconsistent about carrying the brand, so add it where it's missing rather
 * than blanket-appending and ending up with "Kumo ORM | Kumo".
 *
 * The brand is matched as a whole word, so a title that already carries it
 * ("Kumo ORM | Type-Safe ORM…", "…with Kumo & CockroachDB") is left alone,
 * while a title that merely contains the letters ("Kumotic…") still gets it.
 */
const SITE_NAME_PATTERN = new RegExp(`\\b${SITE_NAME}\\b`);

function withSiteName(title: string): string {
  return SITE_NAME_PATTERN.test(title) ? title : `${title} | ${SITE_NAME}`;
}

export function createPageMetadata({
  title: rawTitle,
  description,
  path,
  ogImage,
}: PageMetadataOptions): Metadata {
  const title = withSiteName(rawTitle);
  const ogImagePath = ogImage?.path ?? siteConfig.ogImage;
  const pathname = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const baseUrl = getBaseUrl();
  const url = new URL(pathname, baseUrl).toString();
  const ogImageUrl = new URL(ogImagePath, baseUrl).toString();
  // A page with a Markdown rendition names it, for agents that look for one
  // before parsing the HTML, as blog posts, docs pages and the product guides
  // do. next.config.mjs sends the same URL in a Link header.
  const markdownPath = getAgentMarkdownPath(pathname);
  const markdownUrl = markdownPath
    ? new URL(getMarkdownUrlPath(markdownPath), baseUrl).toString()
    : undefined;

  return {
    // Absolute: this helper already brands the title itself (word-boundary
    // logic above), so the root layout's "%s | Kumo" template must not
    // stack a second suffix on top.
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      ...(markdownUrl && { types: { "text/markdown": markdownUrl } }),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Kumo",
      locale: "en_US",
      type: "website",
      images: [
        ogImage
          ? { url: ogImageUrl, width: OG_WIDTH, height: OG_HEIGHT, alt: ogImage.alt }
          : { url: ogImageUrl },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@prisma",
      creator: "@prisma",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}
