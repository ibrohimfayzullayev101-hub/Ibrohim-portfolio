(() => {
  const canvas = document.getElementById('hny-snow');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { canvas.style.display = 'none'; return; }
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  // One pre-rendered glowing dot, stamped with drawImage.
  // This replaces ctx.shadowBlur + save/restore per flake, which was the heaviest part of the page.
  const SPRITE = 32, HALF = SPRITE / 2;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = SPRITE;
  const sctx = sprite.getContext('2d');
  const grad = sctx.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
  grad.addColorStop(0, 'rgba(235,246,255,1)');
  grad.addColorStop(0.35, 'rgba(220,239,255,.85)');
  grad.addColorStop(0.6, 'rgba(185,227,255,.25)');
  grad.addColorStop(1, 'rgba(185,227,255,0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, SPRITE, SPRITE);

  let width = 0, height = 0, flakes = [], raf = 0, resizeTimer = 0;
  let lastW = window.innerWidth, lastH = window.innerHeight;

  const resize = () => {
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width; canvas.height = height;
    const count = Math.min(80, Math.max(30, Math.round(width * height / 12000)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: 0.7 + Math.random() * 2.1,
      vy: 0.35 + Math.random() * 1.25, vx: (Math.random() - 0.5) * 0.45,
      phase: Math.random() * 6.28, alpha: 0.38 + Math.random() * 0.2
    }));
  };

  const draw = () => {
    raf = requestAnimationFrame(draw);
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += 0.012;
      f.x += f.vx + Math.sin(f.phase) * 0.22;
      f.y += f.vy;
      if (f.y > height + 8) { f.y = -8; f.x = Math.random() * width; }
      if (f.x < -8) f.x = width + 8; else if (f.x > width + 8) f.x = -8;
      const size = f.r * 5.7;
      ctx.globalAlpha = f.alpha + Math.sin(f.phase * 4) * 0.08;
      ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };

  // Mobile browsers fire "resize" when the address bar hides while scrolling.
  // Rebuilding the canvas then causes jank, so ignore small height-only changes.
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 150) return;
      lastW = window.innerWidth; lastH = window.innerHeight;
      resize();
    }, 200);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) draw();
  });

  resize();
  draw();
})();
