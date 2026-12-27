import { Link } from 'react-router-dom';
import Stars from '../components/Stars';
import { caseStudies } from '../content/caseStudies';
import { totalShippedCount } from '../content/projects';
import { GOOGLE_REVIEW_LINK, ratingLabel, reviewCount } from '../content/reviews';

interface HeroSectionProps {
  onScrollTo: (id: string) => void;
}

const inter = "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" as const;

/** A real client site in a browser frame, with a real client app on a phone
 *  overlapping its lower corner. Static on purpose: no carousel, no JS.
 *  The browser screenshot is the desktop LCP element, so it ships in the
 *  prerendered HTML, eager, high priority, sized, and never faded in. */
function HeroVisual() {
  return (
    <figure className="lf-hero-visual mx-auto w-full" style={{ maxWidth: '600px' }}>
      <div className="relative" style={{ paddingRight: '9%', paddingBottom: '11%' }}>
        <Link
          to="/work/kings-county-water-district"
          aria-label="Kings County Water District website — read the case study"
          className="block overflow-hidden rounded-xl bg-lf-card transition-transform duration-300 hover:-translate-y-0.5"
          style={{
            border: '1px solid var(--lf-line)',
            boxShadow: '0 28px 60px -24px rgba(var(--lf-shadow-rgb), 0.45)',
          }}
        >
          <span
            className="flex items-center gap-1.5 bg-lf-surface-2 px-3"
            style={{ height: '28px', borderBottom: '1px solid var(--lf-line)' }}
            aria-hidden="true"
          >
            <span className="h-2 w-2 rounded-full bg-lf-line" />
            <span className="h-2 w-2 rounded-full bg-lf-line" />
            <span className="h-2 w-2 rounded-full bg-lf-line" />
            <span
              className="mx-auto rounded-full bg-lf-card px-3"
              style={{
                fontFamily: inter,
                fontSize: '0.6875rem',
                lineHeight: '18px',
                color: 'var(--lf-muted)',
                border: '1px solid var(--lf-line)',
              }}
            >
              kingscwd.org
            </span>
            {/* Balances the dots so the address pill sits centered. */}
            <span className="w-[30px]" />
          </span>
          <picture className="block">
            <source
              type="image/webp"
              srcSet="/projects/kcwd-home-640w.webp 640w, /projects/kcwd-home-960w.webp 960w, /projects/kcwd-home.webp 1600w"
              sizes="(min-width: 1024px) 520px, (min-width: 640px) 540px, calc(91vw - 44px)"
            />
            <img
              src="/projects/kcwd-home.jpg"
              alt="Kings County Water District homepage, rebuilt by LocalFix"
              width={1600}
              height={1000}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="block h-auto w-full"
            />
          </picture>
        </Link>

        <Link
          to="/work/the-meat-up"
          aria-label="The Meat Up staff app — read the case study"
          className="absolute bottom-0 right-0 block overflow-hidden bg-lf-ink-surface transition-transform duration-300 hover:-translate-y-0.5"
          style={{
            width: '24%',
            padding: '4px',
            borderRadius: '18px',
            border: '1px solid var(--lf-line)',
            boxShadow: '0 22px 44px -18px rgba(var(--lf-shadow-rgb), 0.55)',
          }}
        >
          <picture className="block">
            <source
              type="image/webp"
              srcSet="/projects/meatup-staff-employee-640w.webp 640w, /projects/meatup-staff-employee.webp 780w"
              sizes="(min-width: 1024px) 130px, 22vw"
            />
            <img
              src="/projects/meatup-staff-employee.png"
              alt="The Meat Up staff app on a phone, showing today’s shift and the week’s schedule"
              width={780}
              height={1688}
              loading="eager"
              decoding="async"
              className="block h-auto w-full"
              style={{ borderRadius: '14px' }}
            />
          </picture>
        </Link>
      </div>

      <figcaption
        className="mt-3 text-center lg:text-left"
        style={{ fontFamily: inter, fontSize: '0.8125rem', color: 'var(--lf-muted)', lineHeight: 1.5 }}
      >
        Client work: Kings County Water District’s website and The Meat Up’s staff app.
      </figcaption>
    </figure>
  );
}

export default function HeroSection({ onScrollTo }: HeroSectionProps) {
  // Entrance motion is CSS-only (.lf-hero-rise in index.css): a short
  // fade/rise on the secondary elements. The H1, paragraph and hero image
  // are never animated from opacity 0, so LCP and no-JS visitors are unaffected.
  return (
    <section
      id="hero"
      className="lf-hero relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at center, var(--lf-surface) 0%, var(--lf-surface-2) 100%)',
      }}
    >
      <div className="lf-hero-grid relative z-10 mx-auto px-6" style={{ maxWidth: '1200px' }}>
        <div className="lf-hero-copy text-center lg:text-left">
          {/* Overline */}
          <span
            className="lf-hero-rise block"
            style={{
              fontFamily: "'Space Mono', 'Courier New', ui-monospace, monospace",
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--lf-muted)',
            }}
          >
            WEBSITES & AUTOMATION — FRESNO & REMOTE ACROSS CALIFORNIA
          </span>

          <h1
            className="lf-hero-title mt-4 sm:mt-6"
            style={{
              fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
              fontWeight: 700,
              lineHeight: 1.05,
              color: 'var(--lf-ink)',
              letterSpacing: '-0.02em',
            }}
          >
            {/* Each sentence is its own block, so the orange one always starts a
                line and is never split. As one run of text the headline broke as
                "Web design for Fresno / businesses. Less / busywork." on screens
                1024–1242px wide, and in similar ways on 360px phones, large
                phones and small tablets. The space between the two spans keeps
                the H1's text the same.
                text-balance evens out the first sentence when it needs more than
                one line ("Web design for / Fresno businesses."). It never changes
                how many lines there are.
                The max-width: from 636 to 650px wide the first sentence fits on
                one line in Newsreader (587px) but not in the fallback font
                (603px), so the headline would lose a line when the font arrived.
                In a 560px box both fonts use two lines up to 660px wide; from
                661px both fit it on one. */}
            <span
              className="block text-balance max-[660px]:mx-auto max-[660px]:max-w-[560px]"
              style={{ color: 'var(--lf-ink)' }}
            >
              Web design for Fresno businesses.
            </span>{' '}
            <span className="block" style={{ color: 'var(--lf-accent)' }}>
              Less busywork.
            </span>
          </h1>

          <p
            className="lf-hero-sub mx-auto mt-4 sm:mt-6 lg:mx-0"
            style={{
              fontFamily: inter,
              color: 'var(--lf-body)',
              maxWidth: '600px',
            }}
          >
            I'm a Fresno web designer and automation developer — I build, fix, and automate websites for local businesses across California. Flat prices, two-week turnarounds, and I'm the one who answers the phone.
          </p>

          {/* sm:flex-wrap: in the two-column layout the copy column is narrower
              than the two buttons side by side until about 1170px, so the
              second one drops to its own line instead of running under the
              screenshot. */}
          <div
            className="lf-hero-rise mt-6 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-4 lg:justify-start"
            style={{ animationDelay: '0.12s' }}
          >
            <a
              href="#contact"
              onClick={(e) => {
                if (window.location.pathname === '/') {
                  e.preventDefault();
                  onScrollTo('contact');
                }
              }}
              className="w-full whitespace-nowrap text-center font-medium text-white transition-all duration-300 hover:-translate-y-0.5 sm:w-auto"
              style={{
                fontFamily: inter,
                background: 'var(--lf-accent)',
                padding: '14px 26px',
                borderRadius: '10px',
                fontSize: '1rem',
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.background = 'var(--lf-accent-hover)';
                (e.target as HTMLElement).style.boxShadow = '0 6px 20px rgba(var(--lf-accent-rgb), 0.3)';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.background = 'var(--lf-accent)';
                (e.target as HTMLElement).style.boxShadow = 'none';
              }}
            >
              Get a Free Website Review
            </a>
            <a
              href="sms:+15593898850"
              className="w-full whitespace-nowrap text-center font-medium transition-all duration-200 hover:bg-lf-ink-btn hover:text-lf-on-ink sm:w-auto"
              style={{
                fontFamily: inter,
                background: 'transparent',
                border: '2px solid var(--lf-ink)',
                color: 'var(--lf-ink)',
                padding: '12px 24px',
                borderRadius: '10px',
                fontSize: '1rem',
              }}
            >
              Text me — (559) 389-8850
            </a>
          </div>

          {/* Proof row — numbers come from content/reviews.ts, caseStudies.ts
              and projects.ts, never typed here. */}
          <ul
            className="lf-hero-rise mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:justify-start"
            style={{ fontFamily: inter, fontSize: '0.875rem', color: 'var(--lf-body-2)', animationDelay: '0.2s' }}
          >
            <li>
              <a
                href={GOOGLE_REVIEW_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-lf-accent"
              >
                <Stars size={15} />
                <span>
                  <strong style={{ color: 'var(--lf-ink)', fontWeight: 600 }}>{ratingLabel}</strong> on Google ·{' '}
                  {reviewCount} reviews
                </span>
              </a>
            </li>
            <li>
              <Link to="/work" className="inline-flex items-center transition-colors hover:text-lf-accent">
                <span>
                  <strong style={{ color: 'var(--lf-ink)', fontWeight: 600 }}>{caseStudies.length}</strong> client case
                  studies ·{' '}
                  <strong style={{ color: 'var(--lf-ink)', fontWeight: 600 }}>{totalShippedCount}</strong> projects
                  shipped
                </span>
              </Link>
            </li>
          </ul>
        </div>

        <HeroVisual />

        <p
          className="lf-hero-trust lf-hero-rise text-center lg:text-left"
          style={{
            fontFamily: inter,
            fontSize: '0.875rem',
            color: 'var(--lf-muted)',
            animationDelay: '0.28s',
          }}
        >
          Serving Fresno, the Central Valley, and small businesses across California — remote-friendly.
        </p>
      </div>
    </section>
  );
}
