'use strict';
/* Delikatny śnieg w motywach świątecznych.
   Efekt jest celowo lekki: kilkanaście płatków, powolne opadanie i brak
   przechwytywania kliknięć. Poza świętami canvas jest całkowicie wyłączony. */

window.Snow = (function () {
  'use strict';

  const CHRISTMAS_THEMES = new Set(['christmas', 'christmas-night', 'christmas-snow']);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let canvas = null;
  let ctx = null;
  let flakes = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let active = false;
  let running = false;
  let rafId = 0;
  let lastTime = 0;
  let color = 'rgba(255, 255, 255, .8)';

  function isChristmas() {
    return CHRISTMAS_THEMES.has(document.documentElement.getAttribute('data-theme'));
  }

  function readColor() {
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue('--snow-color')
      .trim();
    if (value) color = value;
  }

  function makeFlake(spawnAnywhere) {
    const radius = 1.1 + Math.random() * 1.9;
    return {
      x: Math.random() * width,
      y: spawnAnywhere ? Math.random() * height : -10 - Math.random() * height * 0.3,
      radius,
      speed: 7 + Math.random() * 13,
      sway: 5 + Math.random() * 14,
      swaySpeed: 0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.3,
      flake: radius > 2.15 && Math.random() < 0.55
    };
  }

  function rebuildFlakes() {
    const count = width < 600 ? 12 : width <= 900 ? 16 : 24;
    flakes = Array.from({ length: count }, () => makeFlake(true));
  }

  function resize() {
    if (!canvas || !ctx) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readColor();
    rebuildFlakes();
  }

  function drawFlake(x, y, radius) {
    ctx.beginPath();
    for (let i = 0; i < 3; i += 1) {
      const angle = (Math.PI / 3) * i;
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;
      ctx.moveTo(x - dx, y - dy);
      ctx.lineTo(x + dx, y + dy);
    }
    ctx.lineWidth = Math.max(0.55, radius * 0.2);
    ctx.stroke();
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';

    for (const flake of flakes) {
      const x = flake.drawX == null ? flake.x : flake.drawX;
      ctx.globalAlpha = flake.alpha;
      if (flake.flake) drawFlake(x, flake.y, flake.radius);
      else {
        ctx.beginPath();
        ctx.arc(x, flake.y, flake.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(time) {
    if (!active || document.hidden) {
      running = false;
      return;
    }

    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;

    for (const flake of flakes) {
      flake.y += flake.speed * dt;
      flake.phase += flake.swaySpeed * dt;
      const drift = Math.sin(flake.phase) * flake.sway;
      const x = flake.x + drift;
      if (flake.y > height + 12) {
        flake.y = -12;
        flake.x = Math.random() * width;
      }
      flake.drawX = Math.max(-12, Math.min(width + 12, x));
    }

    draw();

    rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (running || !active || document.hidden) return;
    running = true;
    lastTime = 0;
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function start() {
    if (!canvas || reducedMotion.matches) return;
    active = true;
    canvas.classList.add('on');
    resize();
    startLoop();
  }

  function stop() {
    active = false;
    stopLoop();
    if (canvas) canvas.classList.remove('on');
    if (ctx) ctx.clearRect(0, 0, width, height);
  }

  function refresh() {
    if (!canvas) return;
    if (isChristmas() && !reducedMotion.matches) start();
    else stop();
  }

  function onVisibilityChange() {
    if (document.hidden) stopLoop();
    else if (active) startLoop();
  }

  function onMotionChange() {
    refresh();
  }

  function init() {
    if (document.getElementById('snowCanvas')) return;
    canvas = document.createElement('canvas');
    canvas.id = 'snowCanvas';
    canvas.className = 'snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    if (!ctx) return;

    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    window.addEventListener('resize', () => {
      if (active) resize();
    });
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (typeof reducedMotion.addEventListener === 'function') {
      reducedMotion.addEventListener('change', onMotionChange);
    } else if (typeof reducedMotion.addListener === 'function') {
      reducedMotion.addListener(onMotionChange);
    }
    window.addEventListener('pagehide', stopLoop);
    window.addEventListener('pageshow', () => {
      if (active) startLoop();
    });

    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  return {
    refresh,
    get active() { return active; }
  };
})();
