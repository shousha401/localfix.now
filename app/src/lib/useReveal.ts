import { useEffect, type RefObject } from 'react';

type RevealItem = {
  ref: RefObject<HTMLElement | null>;
  /** Direction the element moves in from: 'up' rises 30px, 'left'/'right' slide 30px. */
  from: 'up' | 'left' | 'right';
};

type RevealOptions = {
  /** Trigger line as a fraction of the viewport height from the top: the items
   *  reveal once the trigger element's top crosses it (0.75 = "top 75%"). */
  start: number;
  /** Seconds per item. */
  duration: number;
  /** Seconds between consecutive items. */
  stagger?: number;
};

const OFFSET = { up: ['0px', '30px'], left: ['-30px', '0px'], right: ['30px', '0px'] } as const;

/**
 * Fade-and-rise as a section scrolls into view (CSS in index.css, `[data-reveal]`).
 *
 * The prerendered markup and the first client render carry no hidden state:
 * after mount, this effect hides only the items that are entirely below the
 * viewport at that moment (so nothing visible blinks out), via a `data-reveal`
 * attribute set on the DOM node (React never renders it, so re-renders keep
 * it). They reveal once, when the trigger's top crosses the start line or when
 * focus moves into the trigger. Nothing is hidden with reduced motion or
 * without IntersectionObserver. Unmount disconnects and restores everything.
 */
export function useReveal(trigger: RefObject<HTMLElement | null>, items: RevealItem[], options: RevealOptions) {
  const { start, duration, stagger = 0 } = options;

  useEffect(() => {
    const root = trigger.current;
    if (!root || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const viewportHeight = window.innerHeight;
    // Trigger line already passed (reload mid-page, hash jump): nothing to animate.
    if (root.getBoundingClientRect().top < viewportHeight * start) return;

    const pending: { el: HTMLElement; from: RevealItem['from'] }[] = [];
    for (const item of items) {
      const el = item.ref.current;
      if (el && el.getBoundingClientRect().top >= viewportHeight) pending.push({ el, from: item.from });
    }
    if (pending.length === 0) return;

    for (const { el, from } of pending) {
      el.style.setProperty('--lf-reveal-x', OFFSET[from][0]);
      el.style.setProperty('--lf-reveal-y', OFFSET[from][1]);
      el.setAttribute('data-reveal', 'pending');
    }

    let done = false;
    let cleanupTimer = 0;
    const restore = () => {
      for (const { el } of pending) {
        el.removeAttribute('data-reveal');
        for (const prop of ['--lf-reveal-x', '--lf-reveal-y', '--lf-reveal-duration', '--lf-reveal-delay']) {
          el.style.removeProperty(prop);
        }
      }
    };
    const reveal = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      root.removeEventListener('focusin', reveal);
      pending.forEach(({ el }, index) => {
        el.style.setProperty('--lf-reveal-duration', `${duration}s`);
        el.style.setProperty('--lf-reveal-delay', `${index * stagger}s`);
        el.setAttribute('data-reveal', 'in');
      });
      // Once played, drop the attributes so the elements are back to plain markup.
      cleanupTimer = window.setTimeout(restore, (duration + (pending.length - 1) * stagger) * 1000 + 100);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { rootMargin: `0px 0px -${Math.round((1 - start) * 100)}% 0px` },
    );
    observer.observe(root);
    // Keyboard focus can land inside before the trigger line is crossed.
    root.addEventListener('focusin', reveal);

    return () => {
      observer.disconnect();
      root.removeEventListener('focusin', reveal);
      window.clearTimeout(cleanupTimer);
      restore();
    };
    // The refs and options are fixed for the lifetime of the section.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
