(() => {
  const script = document.currentScript;
  const home = script.hasAttribute('data-home');
  const sections = [['experience', 'Опыт'], ['work', 'Кейсы'], ['about', 'Обо мне']];
  const initialSection = home ? 'experience' : 'work';
  const links = sections.map(([id, label]) =>
    `<a class="tab" href="${home ? '' : 'index.html'}#panel-${id}" ${id === initialSection ? 'aria-current="location"' : ''}>${label}</a>`
  );
  script.insertAdjacentHTML('beforebegin', `
  <div class="nav-slot">
    <nav class="topbar" aria-label="Навигация по портфолио">
      <a class="home-link" href="${home ? '#top' : 'index.html'}" title="На главную" aria-label="Даниил Войнов — на главную">
        <svg viewBox="-4 0 474 162" aria-hidden="true">
          <g id="voynov-wordmark">
          <defs>
            <filter id="ink" x="-10%" y="-15%" width="120%" height="130%">
              <feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" result="grain"/>
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="4" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
            <path id="round-letter" d="M0 80 C0 43 2 28 12 28 S24 43 24 80 S22 132 12 132 S0 117 0 80Z"/>
            <path id="letter-ve" d="M0 131V30 C28 18 31 73 5 78 C34 74 31 140 0 131Z"/>
            <path id="letter-en" d="M0 29V131 M0 79H22 M22 29V131"/>
            <path id="letter-i" d="M0 29V131 L23 29V131"/>
          </defs>
          <g filter="url(#ink)" transform="translate(11 0) skewX(-1.5)" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M0 149V131H36V149 M4 130Q12 111 12 30H29V131"/>
            <path d="M49 54Q49 28 61 28Q72 28 72 52V131 M72 66C67 79 49 66 49 105C49 144 69 136 72 110"/>
            <use href="#letter-en" x="85"/>
            <use href="#letter-i" x="120"/>
            <use href="#letter-i" x="156"/>
            <path d="M191 131Q200 128 200 30H216V131"/>
            <use href="#letter-ve" x="243"/>
            <use href="#round-letter" x="279"/>
            <use href="#letter-i" x="316"/>
            <path d="M317 7Q328 25 338 7"/>
            <use href="#letter-en" x="352"/>
            <use href="#round-letter" x="387"/>
            <use href="#letter-ve" x="424"/>
          </g>
          </g>
        </svg>
      </a>
      <button class="menu-toggle" type="button" aria-label="Меню" aria-expanded="false" aria-controls="nav-panel">
        <span></span><span></span><span></span><span></span>
      </button>
      <div class="nav-panel" id="nav-panel">
      <div class="mobile-themes">
        <button aria-label="Светлая тема"><img src="assets/case-sun.svg" width="19" alt=""></button>
        <button aria-label="Тёмная тема"><img src="assets/case-moon.svg" width="19" alt=""></button>
      </div>
      <div class="tabs">${links.join('')}</div>
      <div class="mobile-links"></div>
      <div class="tools">
        <details class="contacts">
          <summary>Контакты</summary>
          <div>
            <a href="https://t.me/veytwave" target="_blank" rel="noopener noreferrer">Telegram</a>
            <a href="mailto:hello@daniilvoynov.ru">Почта</a>
            <a href="${home ? '' : 'index.html'}#panel-experience">Резюме</a>
          </div>
        </details>
        <button class="theme" type="button" aria-label="Тёмная тема"><img width="19" src="assets/case-moon.svg" alt=""></button>
      </div>
      </div>
    </nav>
  `);

  const topbar = document.querySelector('.topbar');
  if (home) {
    const logo = topbar.querySelector('.home-link');
    logo.classList.add('name-hidden');
    document.addEventListener('DOMContentLoaded', () => {
      const title = document.querySelector('.profile h1');
      if (!title) return logo.classList.remove('name-hidden');
      new IntersectionObserver(([entry]) => {
        logo.classList.toggle('name-hidden', entry.isIntersecting);
      }).observe(title);
    });
  }
  function syncHeader() {
    if (scrollY > 64) topbar.classList.add('compact');
    else if (scrollY < 16) topbar.classList.remove('compact');
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('pageshow', syncHeader);
  syncHeader();
  const contacts = document.querySelector('.contacts');
  const toggle = topbar.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 700px)');
  contacts.querySelectorAll('a').forEach(link => topbar.querySelector('.mobile-links').append(link.cloneNode(true)));
  topbar.querySelectorAll('.nav-panel a').forEach((link,i) => link.style.setProperty('--i', i));
  function setMenu(open) {
    topbar.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) contacts.open = false;
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  mobile.addEventListener('change', () => setMenu(false));
  window.addEventListener('pageshow', () => setMenu(false));
  document.addEventListener('click', event => {
    if (!topbar.contains(event.target) || event.target.closest('a') || event.target.matches('.nav-panel')) setMenu(false);
    if (!event.target.closest('.contacts summary')) contacts.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contacts.open) {
      contacts.open = false;
      contacts.querySelector('summary').focus();
    } else if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  const theme = document.querySelector('.theme');
  const root = document.documentElement;
  const modes = topbar.querySelectorAll('.mobile-themes button');
  modes.forEach((button,i) => button.addEventListener('click', () => {
    if ((root.dataset.theme === 'dark') !== Boolean(i)) theme.click();
  }));
  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
    modes.forEach((button,i) => button.setAttribute('aria-pressed', String(Boolean(i) === dark)));
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Светлая тема' : 'Тёмная тема';
    theme.querySelector('img').src = dark ? 'assets/case-sun.svg' : 'assets/case-moon.svg';
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    syncTheme();
  });
  syncTheme();
  window.addEventListener('pageshow', () => {
    try { root.dataset.theme = localStorage.getItem('theme') || 'light'; } catch {}
    syncTheme();
  });
})();
