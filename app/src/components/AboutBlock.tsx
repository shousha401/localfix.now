export default function AboutBlock() {
  return (
    <section id="about" className="relative py-20 md:py-28" style={{ background: 'var(--lf-card)' }}>
      <div className="mx-auto px-6" style={{ maxWidth: '1120px' }}>
        <div className="grid items-center gap-12 lg:grid-cols-[0.4fr_0.6fr] lg:gap-16">
          <div className="flex justify-center lg:justify-start">
            {/* founder.jpg is 800x1000; width/height give the same 4:5 ratio so the box is reserved before it loads.
                WebP versions from scripts/optimize-images.mjs (640px and the full 800px); the photo is never shown
                wider than 280 CSS px. The JPEG stays as the fallback. */}
            <picture className="contents">
              <source
                srcSet="/projects/founder-640w.webp 640w, /projects/founder.webp 800w"
                sizes="280px"
                type="image/webp"
              />
              <img
                src="/projects/founder.jpg"
                alt="Eslam Shousha, founder of LocalFix — Fresno web developer"
                width={280}
                height={350}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full max-w-[280px] rounded-2xl object-cover object-center shadow-sm"
                style={{ border: '1px solid var(--lf-line)' }}
              />
            </picture>
          </div>

          <div>
            <span
              className="block"
              style={{
                fontFamily: "'Space Mono', 'Courier New', ui-monospace, monospace",
                fontSize: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--lf-slate)',
              }}
            >
              WHO BUILDS YOUR SITE
            </span>

            <h2
              className="mt-4"
              style={{
                fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
                fontWeight: 600,
                fontSize: 'clamp(2rem, 4vw, 2.25rem)',
                color: 'var(--lf-ink)',
                letterSpacing: '-0.01em',
                lineHeight: 1.15,
                maxWidth: '620px',
              }}
            >
              Built by one person who actually answers the phone.
            </h2>

            <p
              className="mt-5"
              style={{
                fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                fontSize: '1.125rem',
                color: 'var(--lf-body)',
                lineHeight: 1.75,
                maxWidth: '540px',
              }}
            >
              Hi — LocalFix is run by one developer, not an agency. I've spent the last three years building production software for a regional food-service company: internal tools, dashboards, and the mobile tools drivers use every day. LocalFix is where I bring the same engineering to local businesses — without the agency price tag. You'll work directly with me from the first message to launch. No account managers, no offshore handoffs, no "we'll get back to you next week."
            </p>

            <p
              className="mt-6 italic"
              style={{
                fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
                // 19px, not 20px: the weight-only italic file (see index.css) is about 5% wider than the old one, so this keeps the line the width it was and on one line on 360px phones.
                // The 32px line height is what 20px text had, so nothing below moves.
                fontSize: '1.1875rem',
                lineHeight: '2rem',
                color: 'var(--lf-ink)',
              }}
            >
              — Eslam Shousha, LocalFix Web Design
            </p>

            <div
              className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2"
              style={{
                fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                fontSize: '0.9375rem',
                color: 'var(--lf-slate)',
              }}
            >
              <a href="sms:+15593898850" className="transition-colors hover:text-lf-accent">
                (559) 389-8850
              </a>
              <span aria-hidden="true">·</span>
              <a href="mailto:eshousha@localfix.now" className="transition-colors hover:text-lf-accent">
                Email: eshousha@localfix.now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
