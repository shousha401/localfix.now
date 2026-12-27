// Behaviour for programmatic scrolls (route changes, hash targets, the
// "jump to the form" buttons): smooth, but instant for visitors who ask for
// reduced motion. Only call it from event handlers and effects, never during
// render (it reads matchMedia).
export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}
