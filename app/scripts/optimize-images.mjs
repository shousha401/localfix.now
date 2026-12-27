// Generates WebP versions of the project screenshots in public/projects/,
// plus two narrower variants of each for srcset: a 640px-wide "-640w.webp"
// (most display slots are ≤640px, so mobile never needs the full-size file)
// and a 960px-wide "-960w.webp" (full-width card images on 3x phones, and
// the homepage hero).
// Run with `npm run optimize:images` whenever you add or change a screenshot.
// The .webp files are committed and served via <picture> (see RecentWork.tsx
// and AboutBlock.tsx), with the original PNG/JPEG as the fallback.
//
// It also renders the 1200x630 link-preview image of each case study into
// public/og/<slug>.jpg (see OG_IMAGES at the bottom).
//
// Existing outputs are skipped so re-runs don't churn committed bytes; pass
// --force to regenerate everything (e.g. after replacing a source image).
import { readdir, stat, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIR = join(__dirname, '..', 'public', 'projects');
const QUALITY = 80;
const VARIANT_WIDTH = 640;
// The 960px variant is about 1:1 for a full-width card image on a 1080p
// phone (see Image in ProjectShowcase.tsx) and for the homepage hero's large
// slot (HeroSection.tsx's srcset), so neither downloads the full 1600px file.
const WIDE_VARIANT_WIDTH = 960;
const force = process.argv.includes('--force');

const files = await readdir(DIR);
const sources = files.filter((f) => /\.(png|jpe?g)$/i.test(f));

let generated = 0;
let savedBytes = 0;

for (const file of sources) {
  const input = join(DIR, file);
  const stem = basename(file, extname(file));

  const fullOutput = join(DIR, `${stem}.webp`);
  if (force || !existsSync(fullOutput)) {
    await sharp(input).webp({ quality: QUALITY }).toFile(fullOutput);
    const before = (await stat(input)).size;
    const after = (await stat(fullOutput)).size;
    savedBytes += before - after;
    console.log(
      `  ${file} -> ${basename(fullOutput)}  ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`
    );
    generated++;
  }

  // Every source gets a -640w variant (withoutEnlargement keeps already-small
  // images as-is) so the srcset in RecentWork.tsx/AboutBlock.tsx never
  // references a missing file.
  const variantOutput = join(DIR, `${stem}-${VARIANT_WIDTH}w.webp`);
  if (force || !existsSync(variantOutput)) {
    await sharp(input)
      .resize({ width: VARIANT_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(variantOutput);
    const size = (await stat(variantOutput)).size;
    console.log(`  ${file} -> ${basename(variantOutput)}  ${(size / 1024).toFixed(0)}KB`);
    generated++;
  }

  // ...and a -960w variant, for the same reason (Image in ProjectShowcase.tsx
  // derives both names from the source path).
  const wideOutput = join(DIR, `${stem}-${WIDE_VARIANT_WIDTH}w.webp`);
  if (force || !existsSync(wideOutput)) {
    await sharp(input)
      .resize({ width: WIDE_VARIANT_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(wideOutput);
    const size = (await stat(wideOutput)).size;
    console.log(`  ${file} -> ${basename(wideOutput)}  ${(size / 1024).toFixed(0)}KB`);
    generated++;
  }
}

console.log(`\nGenerated ${generated} WebP files. Saved ~${(savedBytes / 1024).toFixed(0)}KB vs originals.`);

// ---------------------------------------------------------------------------
// Case-study link previews (og:image / twitter:image), 1200x630 JPEG.
// The lead screenshot, cropped from the top, fills the frame above a navy
// band with the client name and "Case study · localfix.now".
//
// This plain .mjs file cannot import the TypeScript content, so the table is
// kept here by hand: `slug` is the case study's /work/<slug>, `source` is the
// first image of its project in src/content/projects.ts, `label` is the
// case study's `client`; optional `top` skips that many pixels (at 1200px
// width) from the top of the screenshot. src/pages/CaseStudy.tsx points og:image at
// /og/<slug>.jpg and scripts/prerender.mjs fails the build if one is missing.
// A preview is re-rendered when it is missing, older than its screenshot,
// or with --force.
// ---------------------------------------------------------------------------
const OG_DIR = join(__dirname, '..', 'public', 'og');
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const OG_BAND = 132;
const OG_IMAGES = [
  { slug: 'kings-county-water-district', source: 'kcwd-home.jpg', label: 'Kings County Water District' },
  { slug: 'avila-infrastructure', source: 'avila-home.jpg', label: 'Avila Infrastructure & Contracting' },
  { slug: 'bullard-knights-softball', source: 'bullard-home.jpg', label: 'Bullard Knights Softball' },
  { slug: 'the-meat-up', source: 'meatup-staff-schedule.png', label: 'The Meat Up' },
  { slug: 'pirata-goods', source: 'pirata-home.jpg', label: 'Pirata Goods' },
  { slug: 'refined-stitchery', source: 'stitchery-home.jpg', label: 'Refined Stitchery' },
  // Its two-line headline sits lower than the others; starting below the nav
  // bar and sky keeps it whole above the band.
  { slug: 'alhambra-guide-platform', source: 'alhambra-home.png', label: 'Alhambra Official Guide', top: 150 },
];
// Literal brand colours (sharp cannot read CSS variables); these are the
// light theme's --lf-ink, --lf-surface, --lf-accent and --lf-on-ink-muted
// values in src/index.css.
const NAVY = '#0F2A44';
const CREAM = '#FAF7F2';
const ORANGE = '#E5742B';
const MUTED = '#9FB2C4';
const SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function ogBand(label) {
  const shotHeight = OG_HEIGHT - OG_BAND;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}">
  <rect x="0" y="${shotHeight}" width="${OG_WIDTH}" height="${OG_BAND}" fill="${NAVY}"/>
  <rect x="0" y="${shotHeight}" width="${OG_WIDTH}" height="6" fill="${ORANGE}"/>
  <text x="56" y="${shotHeight + 66}" font-family="${SANS}" font-size="42" font-weight="700" fill="${CREAM}">${escapeXml(label)}</text>
  <text x="56" y="${shotHeight + 106}" font-family="${SANS}" font-size="24" font-weight="400" fill="${MUTED}">Case study · localfix.now</text>
  <text x="${OG_WIDTH - 56}" y="${shotHeight + 84}" text-anchor="end" font-family="${SERIF}" font-size="40" font-weight="700" fill="${CREAM}">LocalFix<tspan fill="${ORANGE}">.</tspan></text>
</svg>`);
}

await mkdir(OG_DIR, { recursive: true });
let ogGenerated = 0;
for (const { slug, source, label, top = 0 } of OG_IMAGES) {
  const input = join(DIR, source);
  const output = join(OG_DIR, `${slug}.jpg`);
  if (!force && existsSync(output) && (await stat(output)).mtimeMs >= (await stat(input)).mtimeMs) continue;

  const shot = await sharp(input)
    .resize({ width: OG_WIDTH })
    .extract({ left: 0, top, width: OG_WIDTH, height: OG_HEIGHT - OG_BAND })
    .toBuffer();
  await sharp({ create: { width: OG_WIDTH, height: OG_HEIGHT, channels: 3, background: CREAM } })
    .composite([
      { input: shot, left: 0, top: 0 },
      { input: ogBand(label), left: 0, top: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(output);
  const size = (await stat(output)).size;
  console.log(`  ${source} -> og/${slug}.jpg  ${(size / 1024).toFixed(0)}KB`);
  ogGenerated++;
}
console.log(`Generated ${ogGenerated} case-study preview images.`);
