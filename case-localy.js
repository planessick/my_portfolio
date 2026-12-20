(() => {
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('[data-theme-option]');
  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeOption === theme)));
    try { localStorage.setItem('theme', theme); } catch (_) {}
  }
  themeButtons.forEach(button => button.addEventListener('click', () => setTheme(button.dataset.themeOption)));
  setTheme(root.dataset.theme);
  const control = document.querySelector('.version-switch');
  const options = [...control.querySelectorAll('[data-version-option]')];
  function selectVersion(button) {
    control.dataset.version = button.dataset.versionOption;
    options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  }
  options.forEach((button, index) => {
    button.addEventListener('click', () => selectVersion(button));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : (index + 1) % options.length;
      selectVersion(options[next]);
      options[next].focus();
    });
  });
  const viewer = document.querySelector('.image-viewer');
  const fullImage = viewer.querySelector('.viewer-image');
  const scroller = viewer.querySelector('.viewer-scroll');
  const scaleLabel = viewer.querySelector('.viewer-scale');
  let opener;
  let scale = 1;
  let slides = [];
  let slideIndex = 0;
  let imageRequest = 0;
  const navigation = viewer.querySelector('.viewer-navigation');
  const previous = viewer.querySelector('[data-slide="previous"]');
  const next = viewer.querySelector('[data-slide="next"]');
  async function showSlide(index) {
    if (index < 0 || index >= slides.length) return;
    const request = ++imageRequest;
    const source = new Image();
    source.src = slides[index];
    try { await source.decode(); } catch (_) { return; }
    if (request !== imageRequest) return;
    slideIndex = index;
    fullImage.src = source.src;
    fullImage.alt = opener.querySelector('img').alt + (slides.length > 1 ? ' — часть ' + (index + 1) : '');
    viewer.setAttribute('aria-label', fullImage.alt);
    viewer.querySelector('.viewer-counter').value = (index + 1) + ' / ' + slides.length;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    if (!viewer.open) {
      viewer.showModal();
      root.classList.add('viewer-open');
      viewer.querySelector('.viewer-close').focus();
    }
    await fullImage.decode();
    setScale(fitScale());
    scroller.scrollTo(0, 0);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fullImage.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 180 });
    }
  }
  function fitScale() {
    return Math.min(1,
      (scroller.clientWidth - 48) / (fullImage.naturalWidth || 1467),
      (scroller.clientHeight - 48) / (fullImage.naturalHeight || 3166));
  }
  function setScale(value) {
    scale = Math.max(.05, Math.min(3, value));
    fullImage.style.setProperty('--viewer-width', ((fullImage.naturalWidth || 1467) * scale) + 'px');
    scaleLabel.value = Math.round(scale * 100) + '%';
    viewer.querySelector('[data-zoom="out"]').disabled = scale <= .05;
    viewer.querySelector('[data-zoom="in"]').disabled = scale >= 3;
  }
  document.querySelectorAll('[data-image-full]').forEach(button => button.addEventListener('click', () => {
    opener = button;
    slides = button.dataset.gallery ? button.dataset.gallery.split(',') : [button.dataset.imageFull];
    navigation.hidden = slides.length < 2;
    viewer.classList.toggle('has-gallery', slides.length > 1);
    showSlide(0);
  }));
  previous.addEventListener('click', () => showSlide(slideIndex - 1));
  next.addEventListener('click', () => showSlide(slideIndex + 1));
  viewer.addEventListener('keydown', event => {
    if (slides.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showSlide(slideIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
  let touchStart;
  scroller.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 && scale <= fitScale() + .01
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  scroller.addEventListener('touchend', event => {
    if (!touchStart || slides.length < 2) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showSlide(slideIndex + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  fullImage.addEventListener('load', () => { if (viewer.open) setScale(fitScale()); });
  viewer.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.zoom;
    setScale(action === 'fit' ? fitScale() : scale + (action === 'in' ? .25 : -.25));
  }));
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    imageRequest++;
    root.classList.remove('viewer-open');
    opener.focus({ preventScroll: true });
  });
})();
