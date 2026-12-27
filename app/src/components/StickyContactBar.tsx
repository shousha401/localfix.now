import { useEffect, useState } from 'react';
import { scrollBehavior } from '../lib/navigation-state';

const inter = "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" as const;

/**
 * Slim "Text me / Get a free review" bar pinned to the bottom of the screen on
 * phones (hidden from `md` up). Rendered by ContactFooterSection, so it only
 * exists on pages that have the contact form.
 *
 * Hidden at the top of the page (the hero already shows both actions), slides
 * in once the visitor has scrolled past roughly the first screen, and hides
 * again whenever the contact section (#contact) is on screen so it never
 * covers the form, the keyboard or the footer.
 *
 * The first render (prerender and hydration) is the hidden state; while hidden
 * it is `inert` (not focusable, not announced) and ignores taps.
 *
 * Stacking: it lives inside <main> (z-10), below the fixed navbar (z-50). The
 * project details dialog is rendered into document.body (z-[60]), above
 * everything including the navbar.
 */
export default function StickyContactBar() {
  const [pastFirstScreen, setPastFirstScreen] = useState(false);
  const [contactOnScreen, setContactOnScreen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      setPastFirstScreen(window.scrollY > window.innerHeight * 0.9);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    // Initial measurement (e.g. a reload that restores a mid-page position).
    frame = requestAnimationFrame(measure);

    const contact = document.getElementById('contact');
    let observer: IntersectionObserver | undefined;
    if (contact && 'IntersectionObserver' in window) {
      // Entries arrive oldest first; the last one is the current state.
      observer = new IntersectionObserver((entries) => {
        const latest = entries[entries.length - 1];
        if (latest) setContactOnScreen(latest.isIntersecting);
      });
      observer.observe(contact);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  const visible = pastFirstScreen && !contactOnScreen;

  return (
    <div
      data-track-location="sticky_bar"
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 md:hidden motion-safe:transition-[transform,visibility] motion-safe:duration-300 motion-safe:ease-out ${
        visible ? 'visible translate-y-0' : 'pointer-events-none invisible translate-y-full'
      }`}
      style={{
        background: 'rgba(var(--lf-surface-rgb), 0.97)',
        borderTop: '1px solid var(--lf-line)',
        boxShadow: '0 -6px 20px -14px rgba(var(--lf-shadow-rgb), 0.5)',
        padding: '8px 12px calc(8px + env(safe-area-inset-bottom))',
      }}
    >
      <div className="mx-auto flex max-w-md gap-2">
        <a
          href="sms:+15593898850"
          className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-lg font-medium"
          style={{
            fontFamily: inter,
            fontSize: '0.9375rem',
            border: '2px solid var(--lf-ink)',
            color: 'var(--lf-ink)',
          }}
        >
          Text me
        </a>
        <a
          href="#review-form"
          onClick={(e) => {
            const form = document.getElementById('review-form') ?? document.getElementById('contact');
            if (form) {
              e.preventDefault();
              // Like App.tsx's hash scroll, but clear of the 64px fixed navbar
              // so the form's heading isn't hidden under it.
              const top = form.getBoundingClientRect().top + window.scrollY - 80;
              window.scrollTo({ top, behavior: scrollBehavior() });
              // The bar turns inert once the form is on screen, which would drop
              // keyboard and screen-reader focus; move it to the form (or the
              // section) itself, not an input, so no phone keyboard pops up.
              if (!form.hasAttribute('tabindex')) form.setAttribute('tabindex', '-1');
              form.focus({ preventScroll: true });
            }
          }}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-lg font-medium text-white"
          style={{
            fontFamily: inter,
            fontSize: '0.9375rem',
            background: 'var(--lf-accent)',
          }}
        >
          Get a free review
        </a>
      </div>
    </div>
  );
}
