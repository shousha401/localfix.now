import { useRef } from 'react';
import { useReveal } from '../lib/useReveal';

type Stat = { text: string; source: string };

type Props = {
  overline?: string;
  headline?: string;
  body?: string;
  /** Optional highlighted stat box (text plus its source). None by default. */
  stat?: Stat | null;
};

const DEFAULT_BODY =
  "Most local business owners spend hours every week on repetitive tasks — answering the same questions, scheduling appointments, chasing leads, updating spreadsheets. All while big companies use AI and automation to run circles around them. It doesn't have to be that way.";

export default function ProblemSection({
  overline = 'SOUNDS FAMILIAR?',
  headline = "You're working harder than you need to.",
  body = DEFAULT_BODY,
  stat = null,
}: Props = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const overlineRef = useRef<HTMLSpanElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const statRef = useRef<HTMLDivElement>(null);

  // Fade-and-rise as the section scrolls in (trigger: section top at 75% of
  // the viewport). Markup ships visible; see useReveal for when anything is
  // hidden at all.
  useReveal(
    sectionRef,
    [
      { ref: overlineRef, from: 'up' },
      { ref: headlineRef, from: 'up' },
      { ref: bodyRef, from: 'up' },
      { ref: statRef, from: 'up' },
    ],
    { start: 0.75, duration: 0.7, stagger: 0.15 },
  );

  return (
    <section
      ref={sectionRef}
      id="problems"
      className="relative"
      style={{
        background: 'var(--lf-surface)',
        padding: 'clamp(5rem, 12vh, 9rem) 24px',
      }}
    >
      <div className="mx-auto text-center" style={{ maxWidth: '720px' }}>
        <span
          ref={overlineRef}
          className="block"
          style={{
            fontFamily: "'Space Mono', 'Courier New', ui-monospace, monospace",
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--lf-accent)',
          }}
        >
          {overline}
        </span>

        <h2
          ref={headlineRef}
          className="mt-5"
          style={{
            fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
            fontWeight: 600,
            fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
            color: 'var(--lf-ink)',
            letterSpacing: '-0.01em',
            lineHeight: 1.15,
          }}
        >
          {headline}
        </h2>

        <p
          ref={bodyRef}
          className="mx-auto mt-5"
          style={{
            fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
            fontSize: '1.0625rem',
            color: 'var(--lf-body)',
            lineHeight: 1.7,
            maxWidth: '600px',
          }}
        >
          {body}
        </p>

        {stat && (
          <div
            ref={statRef}
            className="mx-auto mt-8"
            style={{
              background: 'rgba(var(--lf-tint-rgb), 0.04)',
              borderRadius: '12px',
              padding: '1rem 1.5rem',
              maxWidth: '480px',
            }}
          >
            <p
              style={{
                fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
                fontWeight: 600,
                fontSize: '1rem',
                color: 'var(--lf-ink)',
              }}
            >
              {stat.text}
            </p>
            <p
              className="mt-1"
              style={{
                fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                fontSize: '0.75rem',
                color: 'var(--lf-muted)',
              }}
            >
              {stat.source}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
