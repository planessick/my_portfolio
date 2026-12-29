(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!motion.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      let delay = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        reveal.unobserve(el);
        el.classList.remove('pending');
        if (entry.boundingClientRect.top < 0) continue;
        el.style.setProperty('--delay', delay + 'ms');
        el.classList.add('entering');
        delay = Math.min(delay + 90, 270);
      }
    }, { rootMargin: '0px 0px -48px 0px' });
    const elements = document.querySelectorAll(
      'section > h2, section > p, .comparison tr, .priorities > *, .routes summary, ' +
      '.screens:not(.cover) > *, .call, .demo, .image-open, .results, .creation, .flow, footer'
    );
    elements.forEach(el => {
      el.classList.add('pending');
      reveal.observe(el);
    });
    motion.addEventListener('change', () => {
      reveal.disconnect();
      elements.forEach(el => el.classList.remove('pending'));
    }, { once: true });
  }

  const routes = document.querySelector('.routes');
  routes?.querySelectorAll('details').forEach(route => {
    route.addEventListener('toggle', event => {
      if (!route.open || event.oldState === 'open' || !route.contains(document.activeElement)) return;
      const target = matchMedia('(min-width: 981px)').matches ? routes : route;
      const top = target.getBoundingClientRect().top;
      const offset = document.querySelector('.nav-slot').offsetHeight + 16;
      if (top < offset || top > innerHeight / 3) {
        window.scrollBy({ top: top - offset, behavior: motion.matches ? 'instant' : 'smooth' });
      }
    });
  });
})();
