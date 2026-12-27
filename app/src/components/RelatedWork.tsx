import { Link } from 'react-router-dom';
import { orderedProjects, totalShippedCount, type Project } from '../content/projects';
import { caseStudyForProject } from '../content/caseStudies';
import type { RelatedWorkBlock } from '../content/relatedWork';
import { frameClasses, thumbnailSrc } from '../lib/projectImages';

const inter = "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" as const;

function firstLine(value: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

/** Compact "related work" band for the service pages: real projects with one
 *  thumbnail, the case-study result (or the project's first business-impact
 *  line), and a link to the case study or the matching /work filter. */
export default function RelatedWork({ heading, intro, projectSlugs }: RelatedWorkBlock) {
  const items = projectSlugs
    .map((slug) => orderedProjects.find((project) => project.slug === slug))
    .filter((project): project is Project => Boolean(project));

  if (items.length === 0) return null;

  // A lone project spans the whole row and lays out horizontally from `sm`
  // up (image left, text right) instead of a half-width card with an empty
  // column beside it. Phones use the horizontal layout for every count.
  const single = items.length === 1;
  const listColumns = single ? '' : `sm:grid-cols-2 ${items.length >= 3 ? 'lg:grid-cols-3' : ''}`;

  return (
    <section className="relative py-14 md:py-20" style={{ background: 'var(--lf-surface-2)' }}>
      <div className="mx-auto px-6" style={{ maxWidth: '1200px' }}>
        <span
          className="block"
          style={{
            fontFamily: "'Space Mono', 'Courier New', ui-monospace, monospace",
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--lf-muted)',
          }}
        >
          RELATED WORK
        </span>
        <h2
          className="mt-3"
          style={{
            fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
            fontWeight: 600,
            fontSize: 'clamp(1.75rem, 3.5vw, 2.35rem)',
            color: 'var(--lf-ink)',
            letterSpacing: '-0.01em',
            lineHeight: 1.12,
          }}
        >
          {heading}
        </h2>
        <p
          className="mt-3"
          style={{ fontFamily: inter, fontSize: '1rem', color: 'var(--lf-body)', lineHeight: 1.65, maxWidth: '640px' }}
        >
          {intro}
        </p>

        <ul className={`mt-8 grid grid-cols-1 gap-4 md:gap-5 ${listColumns}`}>
          {items.map((project) => {
            const study = caseStudyForProject(project.slug);
            const result = study?.highlight ?? firstLine(project.details.value);
            const href = project.detailUrl ?? `/work?type=${project.category}`;
            const [hero] = project.images;
            const { frame } = frameClasses(project);
            // Phones: only the image is framed (vertically centred in its
            // column). sm+: the whole top band is the frame, as on /work.
            const smFrame = frame === 'bg-lf-surface' ? 'sm:bg-lf-surface' : 'sm:bg-lf-ink-surface';
            // Single item: keep the phone's framed-image layout at every width,
            // with a wider fixed share for the image from `sm` up.
            const layout = single
              ? {
                  card: '',
                  media: 'flex w-[38%] shrink-0 items-center p-2 pr-0 sm:w-[44%] sm:p-3 sm:pr-0 lg:w-[40%]',
                  frame: `w-full rounded-lg p-1 ${frame}`,
                  image: 'rounded-md',
                  text: 'p-4 sm:p-6 sm:justify-center lg:p-8',
                }
              : {
                  card: 'sm:flex-col',
                  media: `flex w-[38%] shrink-0 items-center p-2 pr-0 sm:block sm:w-auto sm:p-2 sm:pb-0 ${smFrame}`,
                  frame: `w-full rounded-lg p-1 sm:rounded-none sm:p-0 ${frame}`,
                  image: 'rounded-md sm:rounded-lg sm:rounded-b-none',
                  text: 'p-4 sm:p-5',
                };
            return (
              <li
                key={project.slug}
                className={`group relative flex overflow-hidden rounded-2xl bg-lf-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${layout.card}`}
                style={{ border: '1px solid var(--lf-line)' }}
              >
                <div className={layout.media}>
                  <div className={layout.frame}>
                    <img
                      src={thumbnailSrc(hero.src)}
                      alt={hero.alt}
                      width={640}
                      height={400}
                      loading="lazy"
                      decoding="async"
                      className={`aspect-[16/10] h-auto w-full ${layout.image} ${
                        hero.fit === 'cover' ? 'object-cover' : 'object-contain'
                      }`}
                      style={{ objectPosition: hero.position ?? 'center top' }}
                    />
                  </div>
                </div>
                <div className={`flex min-w-0 flex-1 flex-col ${layout.text}`}>
                  <h3
                    style={{
                      fontFamily: inter,
                      fontWeight: 700,
                      fontSize: '1.0625rem',
                      color: 'var(--lf-ink)',
                      letterSpacing: '-0.01em',
                      lineHeight: 1.3,
                    }}
                  >
                    <Link to={href} className="after:absolute after:inset-0 after:content-[''] hover:text-lf-accent">
                      {project.title}
                    </Link>
                  </h3>
                  <p
                    className="mt-1.5"
                    style={{
                      fontFamily: inter,
                      fontSize: '0.875rem',
                      color: 'var(--lf-body-2)',
                      lineHeight: 1.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {result}
                  </p>
                  <span
                    className={`mt-auto pt-2 text-sm font-medium transition-colors group-hover:text-lf-accent ${
                      single ? 'sm:mt-0 sm:pt-4' : ''
                    }`}
                    style={{ fontFamily: inter, color: 'var(--lf-ink)' }}
                    aria-hidden="true"
                  >
                    {project.detailUrl ? 'Read the case study →' : 'See the project →'}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-6">
          <Link
            to="/work"
            className="inline-block py-2 text-sm font-medium transition-colors hover:text-lf-accent"
            style={{ fontFamily: inter, color: 'var(--lf-ink)' }}
          >
            See all {totalShippedCount} projects →
          </Link>
        </p>
      </div>
    </section>
  );
}
