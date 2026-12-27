import { COOKIE_NAME, parseVariant, type Variant } from "./homepage-experiment";

declare global {
  interface Window {
    /** The homepage variant this page load was shown, once the homepage reported it. */
    __prismaHomeHeroVariant?: Variant;
  }
}

/**
 * Keeps the variant for the rest of the page load. It lives on `window`, not
 * in this module, so the homepage component can read the same value whichever
 * bundle it ends up in.
 */
export function rememberHomepageVariant(variant: Variant) {
  window.__prismaHomeHeroVariant = variant;
}

/** The variant in a `document.cookie` string, if the proxy wrote one. */
export function variantFromCookies(cookies: string): Variant | null {
  for (const pair of cookies.split(";")) {
    const [name, value] = pair.trim().split("=");
    if (name !== COOKIE_NAME) continue;
    // Only the full keys are ever written, as in `assignVariant`.
    return value === "control" || value === "test" ? parseVariant(value) : null;
  }
  return null;
}

/**
 * The version this browser was given: the one this page load showed, or else
 * the proxy's cookie, which lasts across pages and visits.
 */
export function readHomepageVariant(): Variant | null {
  if (typeof window === "undefined") return null;
  return window.__prismaHomeHeroVariant ?? variantFromCookies(document.cookie);
}
