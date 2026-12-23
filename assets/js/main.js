/* 冬夜放映室 — snow, lightbox player, small niceties. */
(() => {
  'use strict';

  /* Current year in the footer */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     Film player
     ------------------------------------------------------------------------ */
  const dialog = document.getElementById('player');
  const video = document.getElementById('player-video');
  const title = document.getElementById('player-title');
  const sub = document.getElementById('player-sub');
  const closeButton = document.getElementById('player-close');
  const films = document.querySelectorAll('[data-film]');
  let lastTrigger = null;

  if (dialog && video && typeof dialog.showModal === 'function') {
    films.forEach((film) => {
      film.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();

        lastTrigger = film;
        title.textContent = film.dataset.title || '短片';
        sub.textContent = film.dataset.sub || 'Now playing';
        video.poster = film.dataset.poster || '';
        video.src = film.dataset.src || film.getAttribute('href');

        dialog.showModal();
        document.documentElement.classList.add('is-player-open');

        const attempt = video.play();
        if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
      });
    });

    if (closeButton) {
      closeButton.addEventListener('click', () => dialog.close());
    }

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('is-player-open');
      video.pause();
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    });
  }

  /* ------------------------------------------------------------------------
     Snow — a quiet, low-density canvas over the hero photograph
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('snow');

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let flakes = [];
    let frameId = 0;
    let running = false;
    let visible = true;
    let lastTime = 0;

    const random = (min, max) => min + Math.random() * (max - min);

    function makeFlake(initial) {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -10,
        radius: 0.55 + depth * 1.9,
        speed: 7 + depth * 26,
        drift: random(-7, 7),
        alpha: 0.12 + depth * 0.5,
        phase: random(0, Math.PI * 2),
        frequency: random(0.003, 0.011)
      };
    }

    function refillFlakes() {
      const count = Math.max(22, Math.min(90, Math.round(width / 22)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      refillFlakes();
      paint(0);
    }

    function paint(dt) {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 247, 233, 1)';

      for (const flake of flakes) {
        if (dt > 0) {
          flake.y += flake.speed * dt;
          flake.x += (flake.drift + Math.sin(flake.phase + performance.now() * flake.frequency) * 6) * dt;

          if (flake.y > height + 6) {
            flake.y = -6;
            flake.x = Math.random() * width;
          }
          if (flake.x < -8) flake.x = width + 8;
          if (flake.x > width + 8) flake.x = -8;
        }

        ctx.globalAlpha = flake.alpha;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    }

    function tick(now) {
      if (!running) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      paint(dt);
      frameId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (running || reduceMotion.matches || !visible) return;
      running = true;
      lastTime = 0;
      frameId = window.requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(frameId);
    }

    function applyMotionPreference() {
      stop();
      if (reduceMotion.matches) {
        paint(0);
      } else if (visible) {
        start();
      }
    }

    resize();
    applyMotionPreference();

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduceMotion.matches) paint(0);
      }, 120);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      }, { threshold: 0 }).observe(canvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (visible) start();
    });

    if (typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', applyMotionPreference);
    }
  }
})();
