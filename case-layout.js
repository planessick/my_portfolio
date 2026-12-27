(() => {
  const root = document.documentElement;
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
      '.screens:not(.cover) > *, .call, .demo, .image-open, .results, .creation, footer'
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
  routes.querySelectorAll('details').forEach(route => {
    route.addEventListener('toggle', event => {
      if (!route.open || event.oldState === 'open' || !route.contains(document.activeElement)) return;
      const target = matchMedia('(min-width: 981px)').matches ? routes : route;
      const top = target.getBoundingClientRect().top;
      if (top < 76 || top > innerHeight / 3) {
        window.scrollBy({ top: top - 76, behavior: motion.matches ? 'instant' : 'smooth' });
      }
    });
  });
  const toggle = document.querySelector('nav button');
  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.title = dark ? 'Светлая тема' : 'Тёмная тема';
    toggle.querySelector('img').src = dark ? 'assets/case-sun.svg' : 'assets/case-moon.svg';
  }
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    syncTheme();
  });
  syncTheme();
})();
