import { createContext } from 'react';

export type SeoData = {
  title: string;
  description: string;
  /** Absent on pages without a real fetchable URL (e.g. the 404 page). */
  canonical?: string;
  robots: string;
  /** Site-relative link-preview image (1200x630), e.g. "/og/pirata-goods.jpg".
   *  Absent: the site-wide default image is used. */
  image?: string;
  /** Alt text for `image`. */
  imageAlt?: string;
};

/** Link-preview image used on every page without its own (1200x630). */
export const DEFAULT_OG_IMAGE = '/og-image.png';
export const DEFAULT_OG_IMAGE_ALT = 'LocalFix — Better websites. Less busywork.';
export const SITE_ORIGIN = 'https://localfix.now';

export type SeoCollector = { current: SeoData | null };

/**
 * During build-time prerendering, entry-server.tsx provides a collector
 * through this context. RouteSeo writes the active route's SEO data into it
 * so the prerender script can build a complete <head>.
 *
 * In the browser the provider is absent (value stays null) and RouteSeo
 * updates the document head imperatively instead.
 */
export const SeoContext = createContext<SeoCollector | null>(null);
