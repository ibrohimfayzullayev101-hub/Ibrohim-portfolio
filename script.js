const languageButton = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
const menuButton = document.querySelector('#menu');
const navigation = document.querySelector('nav');
let language = localStorage.getItem('portfolio-language') || 'uz';
const supportedLanguages = ['uz', 'ru', 'en'];
if (!supportedLanguages.includes(language)) language = 'uz';

const applyLanguage = () => {
  document.querySelectorAll('[data-uz]').forEach((element) => {
    const translation = element.dataset[language];
    if (translation !== undefined) element.innerHTML = translation;
  });
  document.querySelectorAll('[data-uz-placeholder]').forEach((element) => {
    const translation = element.dataset[`${language}Placeholder`];
    if (translation !== undefined) element.placeholder = translation;
  });
  document.documentElement.lang = language;
  if (languageButton) {
    languageButton.textContent = language.toUpperCase();
    languageButton.setAttribute('aria-label', `Current language: ${language.toUpperCase()}. Change language`);
  }
};
applyLanguage();

languageButton?.addEventListener('click', () => {
  language = language === 'uz' ? 'ru' : language === 'ru' ? 'en' : 'uz';
  localStorage.setItem('portfolio-language', language);
  applyLanguage();
});

themeButton?.addEventListener('click', () => {
  document.body.classList.toggle('light');
  themeButton.textContent = document.body.classList.contains('light') ? '☾' : '☼';
});

menuButton?.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.textContent = isOpen ? '✕' : '☰';
});

document.querySelectorAll('nav a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    if (menuButton) menuButton.textContent = '☰';
  });
});

document.addEventListener('click', (event) => {
  if (!navigation || !menuButton || !navigation.classList.contains('open')) return;
  if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '☰';
  }
});

// Reveal on scroll. Built so cards can never get "stuck" invisible during a fast scroll:
//  - reveals a bit BEFORE the card enters the screen (rootMargin),
//  - anything already scrolled past is shown immediately,
//  - a throttled scroll sweep catches cards that IntersectionObserver skipped when scrolling very fast.
(() => {
  const items = Array.from(document.querySelectorAll('.reveal'));
  if (!items.length) return;
  const show = (el) => el.classList.add('visible');
  if (!('IntersectionObserver' in window)) { items.forEach(show); return; }

  const AHEAD = 320; // px: start revealing this far below the viewport
  const pending = new Set(items);
  const done = (el) => { show(el); pending.delete(el); observer.unobserve(el); };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) done(entry.target);
    });
  }, { rootMargin: `0px 0px ${AHEAD}px 0px`, threshold: 0 });
  items.forEach((el) => observer.observe(el));

  let queued = false;
  const sweep = () => {
    queued = false;
    const limit = window.innerHeight + AHEAD;
    pending.forEach((el) => { if (el.getBoundingClientRect().top < limit) done(el); });
  };
  window.addEventListener('scroll', () => {
    if (queued || !pending.size) return;
    queued = true;
    requestAnimationFrame(sweep);
  }, { passive: true });
  window.addEventListener('load', sweep, { once: true });
})();

const filterButtons = document.querySelectorAll('.filters [data-filter]');
const projectCards = document.querySelectorAll('.project[data-cat]');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle('active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });

    projectCards.forEach((project) => {
      const shouldShow = selectedFilter === 'all' || project.dataset.cat === selectedFilter;
      project.classList.toggle('hidden', !shouldShow);
    });
  });
});

const glow = document.querySelector('.glow');
if (glow && window.matchMedia('(pointer: fine)').matches) {
  window.addEventListener('pointermove', (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

// Enhanced preloader: animated progress, rotating status messages, minimum display time.
const preloader = document.querySelector('#preloader');
if (preloader) {
  const progressFill = document.querySelector('#loader-progress-fill');
  const percentLabel = document.querySelector('#loader-percent');
  const statusLabel = document.querySelector('#loader-status');
  const statusMessages = ['INITIALIZING INTERFACE', 'LOADING COMPONENTS', 'PREPARING PROJECTS', 'SYSTEM READY'];
  const startTime = Date.now();
  let progress = 0;
  let pageLoaded = false;
  let dismissed = false;
  const renderProgress = (value) => {
    progress = Math.min(100, Math.max(progress, value));
    if (progressFill) progressFill.style.width = `${progress}%`;
    if (percentLabel) percentLabel.textContent = `${String(Math.round(progress)).padStart(2, '0')}%`;
    if (statusLabel) statusLabel.textContent = statusMessages[Math.min(3, Math.floor(progress / 26))];
  };
  const progressTimer = window.setInterval(() => {
    if (!pageLoaded && progress < 92) renderProgress(progress + (progress < 45 ? 2.4 : progress < 75 ? 1.1 : .45));
    if (pageLoaded && progress < 100) renderProgress(progress + 4);
    if (pageLoaded && progress >= 100 && Date.now() - startTime >= 900 && !dismissed) {
      dismissed = true;
      window.clearInterval(progressTimer);
      preloader.classList.add('is-hidden');
      window.setTimeout(() => preloader.remove(), 900);
    }
  }, 35);
  const finishLoading = () => { pageLoaded = true; renderProgress(100); };
  window.addEventListener('load', finishLoading, { once: true });
  window.setTimeout(() => { pageLoaded = true; renderProgress(100); }, 4200);
}

// Premium interaction layer: subtle 3D tilt and restrained glitch.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroVisual = document.querySelector('.visual');
  const idCard = document.querySelector('.idcard');
  document.body.classList.add('glitch-ready');
  if (!reduceMotion && heroVisual && idCard) {
    heroVisual.addEventListener('pointermove', e => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      idCard.style.transform=`perspective(900px) rotateY(${x*9}deg) rotateX(${-y*8}deg) translateZ(5px)`;
    });
    heroVisual.addEventListener('pointerleave',()=>idCard.style.transform='');
  }
})();


// Lightweight cyber particle network background.
// Optimised: no Math.hypot, ~3 draw calls per frame, paused while the page is scrolling,
// and ignores the mobile address-bar "resize" jitter that used to rebuild the canvas mid-scroll.
(() => {
  const canvas = document.getElementById('cyber-network');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const LINK = 110, LINK2 = LINK * LINK;
  const ALPHAS = [0.11, 0.07, 0.03];
  const lines = [[], [], []];
  let w = 0, h = 0, particles = [], raf = 0, scrolling = false, scrollTimer = 0, resizeTimer = 0;
  let lastW = window.innerWidth, lastH = window.innerHeight;

  const resize = () => {
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w; canvas.height = h;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    const count = Math.min(55, Math.max(22, Math.round((w * h) / 26000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.4 + 0.5
    }));
  };

  const draw = () => {
    raf = requestAnimationFrame(draw);
    if (scrolling) return; // keep the main thread free while the user scrolls
    ctx.clearRect(0, 0, w, h);
    const n = particles.length;

    ctx.fillStyle = 'rgba(0,229,255,.55)';
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();

    lines[0].length = lines[1].length = lines[2].length = 0;
    for (let i = 0; i < n; i++) {
      const a = particles[i];
      for (let j = i + 1; j < n; j++) {
        const b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < LINK2) lines[d2 < LINK2 * 0.25 ? 0 : d2 < LINK2 * 0.55 ? 1 : 2].push(a.x, a.y, b.x, b.y);
      }
    }
    ctx.lineWidth = 0.6;
    for (let k = 0; k < 3; k++) {
      const L = lines[k];
      if (!L.length) continue;
      ctx.strokeStyle = `rgba(0,229,255,${ALPHAS[k]})`;
      ctx.beginPath();
      for (let m = 0; m < L.length; m += 4) { ctx.moveTo(L[m], L[m + 1]); ctx.lineTo(L[m + 2], L[m + 3]); }
      ctx.stroke();
    }
  };

  window.addEventListener('scroll', () => {
    scrolling = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { scrolling = false; }, 140);
  }, { passive: true });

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
