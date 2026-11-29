/**
 * Smooth cubic ease-out scroll helper so anchor & route transitions feel calm (~950ms)
 * without conflicting with scroll-linked physics.
 */
export function smoothScrollToY(targetY: number, duration = 950): void {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced || duration <= 0) {
    window.scrollTo(0, targetY);
    return;
  }

  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 4) return;

  const startTime = performance.now();
  function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    window.scrollTo(0, startY + diff * easeOutCubic(progress));
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

export function smoothScrollToTop(duration = 800): void {
  smoothScrollToY(0, duration);
}
