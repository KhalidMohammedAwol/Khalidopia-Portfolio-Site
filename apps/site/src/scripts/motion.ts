// Occasional first-view delight: small, one-time opacity/position reveals.
// Hero imagery moves more slowly than the page, with a scroll fallback.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const active = new Set<Animation>();
const parallax = new Map<HTMLElement, Animation>();
const easeOut = getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim();
const isHome = document.querySelector('.category-sequence') !== null;
if ('IntersectionObserver' in window) {
  const targets = new Set<Element>(document.querySelectorAll('[data-reveal]'));
  if (!isHome) {
    document.querySelectorAll('main .breadcrumbs, main .collection-nav, main .collections-page > h1, main .collections-page > .eyebrow, main .category-card, main .photo, main .gallery-head > h1, main .gallery-head > .eyebrow, main .gallery-head > .lede, main .session-card, main .project-blocks > *, main .inquiry-intro, main .site-form, main .policy > *, main .section-split > *, main .empty-collection, main .page-pad > h1, main .page-pad > .lede').forEach(element => targets.add(element));
  }
  // Reveal a parent or its children, never both: nested fades multiply opacity.
  const elements = [...targets].filter(element => ![...targets].some(parent => parent !== element && parent.contains(element)));
  const reveal = (element: Element, delay: number) => {
    if (reducedMotion.matches) return;
    const animation = element.animate(isHome ? [
      { opacity: .15, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }
    ] : [{ opacity: 0 }, { opacity: 1 }], {
      duration: isHome ? 300 : 500, delay, easing: easeOut, fill: 'backwards'
    });
    active.add(animation);
    animation.finished.finally(() => active.delete(animation)).catch(() => {});
  };
  const observer = new IntersectionObserver(entries => {
    let index = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const delay = isHome ? 0 : Math.min(index++ * 60, 180);
      const image = entry.target.querySelector('img');
      if (image && !image.complete) {
        image.addEventListener('load', () => reveal(entry.target, delay), { once: true });
      } else reveal(entry.target, delay);
    }
  }, { threshold: .06 });
  elements.forEach(element => observer.observe(element));
}
const heroes = [...document.querySelectorAll<HTMLElement>('[data-parallax]')].flatMap(section => {
  const image = section.querySelector<HTMLElement>('[data-parallax-image]');
  return image ? [{ section, image }] : [];
});
let useFallback = false;
let frame = 0;
const updateFallback = () => {
  frame = 0;
  if (!useFallback || reducedMotion.matches) return;
  const viewport = window.innerHeight;
  // Read geometry first, then write transforms to avoid interleaved layouts.
  const positions = heroes.map(({ section, image }) => {
    const bounds = section.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (viewport - bounds.top) / (viewport + bounds.height)));
    return { image, offset: -18 + progress * 36 };
  });
  positions.forEach(({ image, offset }) => {
    image.style.transform = `translate3d(0, ${offset}%, 0)`;
  });
};
const scheduleFallback = () => {
  if (useFallback && !frame) frame = requestAnimationFrame(updateFallback);
};
const syncParallax = () => {
  useFallback = false;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  parallax.forEach(animation => animation.cancel());
  parallax.clear();
  heroes.forEach(({ image }) => {
    image.removeAttribute('data-parallax-active');
    image.style.removeProperty('transform');
  });
  if (reducedMotion.matches) return;
  heroes.forEach(({ image }) => image.setAttribute('data-parallax-active', ''));
  if ('ViewTimeline' in window) {
    try {
      const Timeline = (window as unknown as { ViewTimeline: new (options: { subject: Element; axis: string }) => AnimationTimeline }).ViewTimeline;
      heroes.forEach(({ section, image }) => {
        const animation = image.animate([
          { transform: 'translateY(-18%)' }, { transform: 'translateY(18%)' }
        ], { timeline: new Timeline({ subject: section, axis: 'block' }), fill: 'both', easing: 'linear' });
        parallax.set(image, animation);
      });
      return;
    } catch {
      parallax.forEach(animation => animation.cancel());
      parallax.clear();
    }
  }
  useFallback = true;
  updateFallback();
};
window.addEventListener('scroll', scheduleFallback, { passive: true });
window.addEventListener('resize', scheduleFallback, { passive: true });
window.addEventListener('pageshow', scheduleFallback);
syncParallax();
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) active.forEach(animation => animation.cancel());
  syncParallax();
});
