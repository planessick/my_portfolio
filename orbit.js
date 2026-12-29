(() => {
  const stage = document.querySelector('.orbit');
  const covers = [...stage.querySelectorAll('.satellite')];
  const viewer = document.querySelector('.cover-view');
  const preview = viewer.querySelector('img');
  const caption = viewer.querySelector('p');
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const circle = new THREE.EllipseCurve(0, 0, .39, .39);
  const tilt = new THREE.Euler(.75, 0, -.15, 'ZXY');
  const point = new THREE.Vector3();
  const xy = new THREE.Vector2();
  let width, height, frame, last, visible, drag, selected;
  let phase = .06;

  // Project the same tilted ring for the path and the floating covers.
  function project(t) {
    circle.getPoint(t, xy);
    point.set(xy.x, xy.y, 0).applyEuler(tilt);
    const scale = 1 + point.z * .65;
    return { x: width * (.5 + point.x), y: height * (.47 + point.y), scale };
  }

  function draw() {
    covers.forEach((cover, i) => {
      const t = phase + i / covers.length;
      const {x, y, scale} = project(t);
      const angle = Math.cos(t * Math.PI * 2);
      cover.style.zIndex = Math.round(50 + (scale - 1) * 200);
      cover.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) perspective(500px) rotateY(${angle * 26}deg) rotate(${angle * 10}deg) scale(${scale})`;
    });
  }

  new ResizeObserver(() => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    canvas.width = width * 2;
    canvas.height = height * 2;
    ctx.scale(2, 2);
    ctx.strokeStyle = getComputedStyle(stage).color;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const {x, y} = project(i / 160);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    draw();
  }).observe(stage);

  function tick(now) {
    phase -= Math.min(60, now - last) / 34000;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || reduced.matches || drag || selected) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  reduced.addEventListener('change', sync);

  let tapped;
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    tapped = null;
    stage.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, phase, target: e.target };
    sync();
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || !e.isPrimary) return;
    phase = drag.phase - (e.clientX - drag.x) / (width * 2);
    draw();
  });
  stage.addEventListener('pointerup', e => {
    if (!drag || !e.isPrimary) return;
    if (covers.includes(drag.target) && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) {
      tapped = drag.target;
    }
  });
  stage.addEventListener('click', () => {
    if (tapped) openCover(tapped);
    tapped = null;
  });
  stage.addEventListener('lostpointercapture', () => {
    drag = null;
    sync();
  });

  function animateCover(closing) {
    const from = selected.getBoundingClientRect();
    preview.getAnimations().forEach(animation => animation.cancel());
    const to = preview.getBoundingClientRect();
    const dx = from.left - to.left + (from.width - to.width) / 2;
    const dy = from.top - to.top + (from.height - to.height) / 2;
    const small = `translate(${dx}px,${dy}px) scale(${from.width / to.width},${from.height / to.height})`;
    const duration = reduced.matches ? 0 : closing ? 280 : 430;
    caption.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1 }], {
      duration: duration / 2, delay: closing ? 0 : duration / 2,
      direction: closing ? 'reverse' : 'normal', fill: 'both'
    });
    return preview.animate({ transform: closing ? ['none', small] : [small, 'none'] },
      { duration, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'forwards' });
  }

  function openCover(cover) {
    selected = cover;
    sync();
    preview.src = cover.src;
    preview.style.aspectRatio = cover.naturalWidth + ' / ' + cover.naturalHeight;
    preview.style.width = 'min(80vw, 480px, ' + (68 * cover.naturalWidth / cover.naturalHeight) + 'dvh)';
    const [title, detail] = cover.alt.split(' · ');
    caption.querySelector('strong').textContent = title;
    caption.querySelector('span').textContent = detail;
    viewer.showModal();
    animateCover(false);
    cover.style.visibility = 'hidden';
  }

  function closeCover() {
    if (viewer.classList.contains('closing')) return;
    viewer.classList.add('closing');
    animateCover(true).onfinish = () => {
      selected.style.visibility = '';
      viewer.close();
      viewer.classList.remove('closing');
      selected = null;
      sync();
    };
  }
  viewer.addEventListener('click', closeCover);
  viewer.addEventListener('cancel', e => {
    e.preventDefault();
    closeCover();
  });
  covers.forEach(cover => {
    cover.draggable = false;
    cover.tabIndex = 0;
    cover.setAttribute('role', 'button');
    cover.setAttribute('aria-haspopup', 'dialog');
    cover.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCover(cover);
      }
    });
  });
})();
