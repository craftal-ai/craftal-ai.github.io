// Shared animation utilities: reduced-motion detection, scroll reveals, timelines.

export const motionOK = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Scroll-linked section reveals. Progressive: elements are visible by default
 * (.reveal), and only get hidden (.reveal--pending) once JS confirms it can
 * reveal them again. No JS, no IntersectionObserver → content stays readable.
 */
export function initReveals() {
  if (!motionOK() || !('IntersectionObserver' in window)) return;
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('reveal--pending');
        entry.target.classList.add('reveal--in');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((el) => {
    const rect = el.getBoundingClientRect();
    // Never hide content already in the first viewport.
    if (rect.top > window.innerHeight) el.classList.add('reveal--pending');
    io.observe(el);
  });
}

/**
 * Tiny sequential timeline: run steps with delays, cancellable.
 * Returns a handle with cancel().
 */
export function timeline(steps) {
  let cancelled = false;
  let timer = null;
  const run = (i) => {
    if (cancelled || i >= steps.length) return;
    const [delay, fn] = steps[i];
    timer = setTimeout(() => {
      if (cancelled) return;
      fn();
      run(i + 1);
    }, delay);
  };
  run(0);
  return {
    cancel() {
      cancelled = true;
      if (timer) clearTimeout(timer);
    },
  };
}
