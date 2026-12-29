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
      <div class="tabs">
        ${links.join('')}
      </div>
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
    </nav>
  `);

  const topbar = document.querySelector('.topbar');
  function syncHeader() {
    if (scrollY > 64) topbar.classList.add('compact');
    else if (scrollY < 16) topbar.classList.remove('compact');
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('pageshow', syncHeader);
  syncHeader();
  const contacts = document.querySelector('.contacts');
  document.addEventListener('click', event => {
    if (!event.target.closest('.contacts summary')) contacts.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contacts.open) {
      contacts.open = false;
      contacts.querySelector('summary').focus();
    }
  });
  const theme = document.querySelector('.theme');
  const root = document.documentElement;
  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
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
