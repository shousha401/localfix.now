import { Link } from 'react-router-dom';
import { Image } from './ProjectShowcase';
import {
  categoryCounts,
  featuredProjects,
  systemsCollageProjects,
  totalShippedCount,
  type Project,
} from '../content/projects';
import { caseStudyForProject } from '../content/caseStudies';
import { frameClasses, HERO_SITE_IMAGE, thumbnailSrc } from '../lib/projectImages';

const inter = "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" as const;

const cardClass =
  'group relative flex flex-col overflow-hidden rounded-2xl bg-lf-card shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md';
const cardStyle = { border: '1px solid var(--lf-line)' } as const;

const titleStyle = {
  fontFamily: inter,
  fontWeight: 700,
  color: 'var(--lf-ink)',
  letterSpacing: '-0.02em',
  lineHeight: 1.2,
} as const;

/** One client result: one screenshot, the client, the case study's one-line
 *  result (from caseStudies.ts), a short description, and a link to the case
 *  study. The title link is stretched over the whole card. */
function ClientCard({ project, lead = false }: { project: Project; lead?: boolean }) {
  const study = caseStudyForProject(project.slug);
  const hero = project.images.find((image) => image.src !== HERO_SITE_IMAGE) ?? project.images[0];
  const { frame } = frameClasses(project);
  const href = project.detailUrl ?? '/work';

  return (
    <article
      className={`${cardClass} ${lead ? 'md:col-span-2 md:flex-row lg:col-span-3' : ''}`}
      style={cardStyle}
    >
      <div className={`${frame} p-2 pb-0 ${lead ? 'md:w-[58%] md:shrink-0 md:pb-2 md:pr-0' : ''}`}>
        {/* md:w-full on the lead card: with a fixed height and no width, the aspect
            ratio would set the width from the height and the image would spill
            over the text whenever the text column is the taller one (tablets). */}
        <div className={`overflow-hidden rounded-t-xl ${lead ? 'aspect-[2/1] sm:aspect-[16/9] md:h-full md:w-full md:rounded-xl' : 'aspect-[2/1] sm:aspect-[16/9]'}`}>
          <Image
            src={hero.src}
            alt={hero.alt}
            width={1200}
            height={720}
            sizes={lead ? '(min-width: 1200px) 680px, (min-width: 768px) 56vw, 100vw' : '(min-width: 1024px) 370px, (min-width: 768px) 50vw, 100vw'}
            phoneThumbnail="card"
            className={`h-full w-full ${hero.fit === 'cover' ? 'object-cover' : 'object-contain'}`}
            style={{ objectPosition: hero.position ?? 'center top' }}
          />
        </div>
      </div>

      <div className={`flex flex-1 flex-col p-4 sm:p-5 ${lead ? 'md:justify-center md:p-8 lg:p-10' : 'md:p-6'}`}>
        {study && (
          <p
            className="hidden sm:block"
            style={{
              fontFamily: "'Space Mono', 'Courier New', ui-monospace, monospace",
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--lf-muted)',
            }}
          >
            {study.industry} · {study.location}
          </p>
        )}

        <h3 className="sm:mt-2" style={{ ...titleStyle, fontSize: lead ? 'clamp(1.4rem, 2.6vw, 2rem)' : '1.25rem' }}>
          <Link to={href} className="after:absolute after:inset-0 after:content-[''] hover:text-lf-accent">
            {project.title}
          </Link>
        </h3>

        {study && (
          <p
            className="mt-2 border-l-2 border-lf-accent pl-2.5"
            style={{ fontFamily: inter, fontWeight: 600, fontSize: lead ? '1.0625rem' : '0.9375rem', color: 'var(--lf-ink)', lineHeight: 1.45 }}
          >
            {study.highlight}
          </p>
        )}

        <p
          className={`mt-2 line-clamp-2 ${lead ? 'md:line-clamp-3' : ''}`}
          style={{ fontFamily: inter, fontSize: '0.9375rem', color: 'var(--lf-body-2)', lineHeight: 1.6 }}
        >
          {project.description}
        </p>

        <span
          className="mt-auto pt-3 text-sm font-medium transition-colors group-hover:text-lf-accent"
          style={{ fontFamily: inter, color: 'var(--lf-ink)' }}
          aria-hidden="true"
        >
          {project.detailUrl ? 'Read the case study →' : 'See the project →'}
        </span>
      </div>
    </article>
  );
}

/** Sixth card: one summary of the in-house business systems, with a small
 *  collage of their screenshots and a link to the filtered /work view. */
function SystemsCard() {
  const count = categoryCounts.systems;
  return (
    <article className={`${cardClass} md:col-span-2 md:flex-row`} style={cardStyle}>
      <div className="grid grid-cols-2 gap-1.5 bg-lf-ink-surface p-2 md:w-[52%] md:shrink-0 md:grid-rows-2" aria-hidden="true">
        {systemsCollageProjects.map((project) => (
          <div key={project.slug} className="aspect-[2/1] overflow-hidden rounded-md bg-lf-ink-3 md:aspect-auto md:min-h-[120px]">
            <img
              src={thumbnailSrc(project.images[0].src)}
              alt=""
              width={320}
              height={200}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              style={{ objectPosition: 'left top' }}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-1 flex-col justify-center p-4 sm:p-5 md:p-7">
        <p
          style={{
            fontFamily: "'Space Mono', 'Courier New', ui-monospace, monospace",
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--lf-muted)',
          }}
        >
          Business software
        </p>
        <h3 className="mt-2" style={{ ...titleStyle, fontSize: '1.25rem' }}>
          <Link to="/work?type=systems" className="after:absolute after:inset-0 after:content-[''] hover:text-lf-accent">
            Plus {count} in-house business systems
          </Link>
        </h3>
        <p className="mt-2" style={{ fontFamily: inter, fontSize: '0.9375rem', color: 'var(--lf-body-2)', lineHeight: 1.6 }}>
          Production boards, quality-check photo hubs, and inventory, maintenance, and field-sales tools that run
          daily operations.
        </p>
        <span
          className="mt-auto pt-3 text-sm font-medium transition-colors group-hover:text-lf-accent md:mt-4"
          style={{ fontFamily: inter, color: 'var(--lf-ink)' }}
          aria-hidden="true"
        >
          See the business systems →
        </span>
      </div>
    </article>
  );
}

/** Featured-work section for the homepage and /about: client results first,
 *  then one card summarising the in-house systems. The full collection
 *  lives on /work. */
export default function RecentWork() {
  const [lead, ...rest] = featuredProjects;
  return (
    <section id="work" className="relative py-14 md:py-28" style={{ background: 'var(--lf-surface)' }}>
      <div className="mx-auto px-6" style={{ maxWidth: '1200px' }}>
        <div style={{ maxWidth: '720px' }}>
          <span
            className="block"
            style={{
              fontFamily: inter,
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.04em',
              color: 'var(--lf-on-ink-dim)',
            }}
          >
            RECENT WORK
          </span>

          <h2
            className="mt-4"
            style={{
              fontFamily: inter,
              fontWeight: 700,
              fontSize: 'clamp(2.35rem, 5vw, 3.25rem)',
              color: 'var(--lf-ink)',
              letterSpacing: '-0.03em',
              lineHeight: 1.04,
              maxWidth: '760px',
            }}
          >
            Real projects. Real screens. Real business use.
          </h2>

          <p
            className="mt-4 md:mt-5"
            style={{
              fontFamily: inter,
              fontSize: '1.0625rem',
              color: 'var(--lf-body)',
              lineHeight: 1.65,
              maxWidth: '640px',
            }}
          >
            Websites, online stores, and apps I’ve built for clients — plus the business systems I build behind the
            scenes. No mockups or templates.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:mt-12 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {lead && <ClientCard project={lead} lead />}
          {rest.map((project) => (
            <ClientCard key={project.slug} project={project} />
          ))}
          <SystemsCard />
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 md:mt-12">
          <Link
            to="/work"
            className="inline-flex min-h-12 items-center rounded-lg px-7 py-3 font-medium text-white transition-all duration-200 hover:-translate-y-0.5"
            style={{
              background: 'var(--lf-accent)',
              fontFamily: inter,
              fontSize: '1rem',
            }}
          >
            See all {totalShippedCount} projects →
          </Link>

          <p
            className="text-center"
            style={{
              fontFamily: inter,
              fontSize: '0.9375rem',
              color: 'var(--lf-muted)',
            }}
          >
            Some work is private or under NDA, but I can show more during a call.
          </p>
        </div>
      </div>
    </section>
  );
}
