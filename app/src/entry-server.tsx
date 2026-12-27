import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';
import { featuredProjects, orderedProjects, systemsCollageProjects } from './content/projects';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SITE_ORIGIN,
  SeoContext,
  type SeoCollector,
  type SeoData,
} from './seo-context';

/**
 * Renders a route to static HTML for build-time prerendering.
 * Returns the body markup plus a ready-to-inject <head> tag string.
 */
export function render(url: string): { html: string; head: string } {
  const collector: SeoCollector = { current: null };

  const html = renderToString(
    <SeoContext.Provider value={collector}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </SeoContext.Provider>
  );

  return { html, head: buildHead(collector.current) };
}

/**
 * Every screenshot of every published project, de-duplicated. The project
 * details dialog renders only after a click, so its images never appear in
 * the prerendered HTML; scripts/prerender.mjs checks these files exist instead.
 */
export const projectImageSources: string[] = [
  ...new Set(
    [...orderedProjects, ...featuredProjects, ...systemsCollageProjects].flatMap((project) =>
      project.images.map((image) => image.src)
    )
  ),
];

function escape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHead(seo: SeoData | null): string {
  if (!seo) return '';

  const title = escape(seo.title);
  const description = escape(seo.description);
  const canonical = seo.canonical ? escape(seo.canonical) : null;
  // A route's own preview image (case studies) or the site-wide default.
  // index.html carries no og:image* / twitter:image* tags, so each is emitted
  // exactly once, here.
  const image = escape(SITE_ORIGIN + (seo.image ?? DEFAULT_OG_IMAGE));
  const imageAlt = escape(seo.image ? (seo.imageAlt ?? DEFAULT_OG_IMAGE_ALT) : DEFAULT_OG_IMAGE_ALT);

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    ...(canonical ? [`<link rel="canonical" href="${canonical}" />`] : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    ...(canonical ? [`<meta property="og:url" content="${canonical}" />`] : []),
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${imageAlt}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${imageAlt}" />`,
    `<meta name="robots" content="${escape(seo.robots)}" />`,
    `<meta name="geo.region" content="US-CA" />`,
    `<meta name="geo.placename" content="Fresno, California" />`,
  ].join('\n    ');
}
