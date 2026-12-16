const preference = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Set<Animation>();

// Content stays visible without JavaScript; each reveal runs only once.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (preference.matches) continue;
      const animation = entry.target.animate(
        [{ opacity: 0.25, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 450, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
      );
      running.add(animation);
      animation.finished.finally(() => running.delete(animation)).catch(() => {});
    }
  }, { threshold: 0.06 });

  document.querySelectorAll('.collection-card, .session-card, .project-card, .home-hero > div, .page-pad > h1, .home-work > h2, .home-inquire > h2').forEach(element => observer.observe(element));
  preference.addEventListener('change', () => {
    if (preference.matches) running.forEach(animation => animation.cancel());
  });
}
