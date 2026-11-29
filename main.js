// Synco launch site: interactive trackpad demo, feature tabs, film, live release downloads.
'use strict';

const OWNER = 'AKmahim';
const REPO = 'synco-desktop';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============================================================ nav
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const menuBtn = $('#menu-btn');
const navLinks = $('#nav-links');
menuBtn.addEventListener('click', () => {
  const open = !navLinks.classList.contains('open');
  navLinks.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
});
$$('a', navLinks).forEach((a) => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}));

const githubMenu = $('.nav-github');
document.addEventListener('click', (event) => {
  if (githubMenu.open && !githubMenu.contains(event.target)) githubMenu.open = false;
});
githubMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !githubMenu.open) return;
  githubMenu.open = false;
  $('summary', githubMenu).focus();
});

$('#year').textContent = new Date().getFullYear();

// ============================================================ reveal on scroll
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
$$('.reveal').forEach((el, i) => {
  // stagger siblings that enter together
  el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
  io.observe(el);
});

// ============================================================ interactive trackpad demo
(() => {
  const demo = $('#demo');
  const desk = $('#desk');
  const pad = $('#pad');
  const cursor = $('#cursor');
  const ring = $('#click-ring');
  const touch = $('#touch');
  const ctx = $('#ctx');
  const player = $('#player');
  const progress = $('#progress');
  const time = $('#time');
  const clock = $('#clock');

  const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, ''); };
  tick(); setInterval(tick, 20000);

  // Cursor position in desk percentages.
  const cur = { x: 46, y: 46 };
  const place = () => { cursor.style.left = cur.x + '%'; cursor.style.top = cur.y + '%'; };
  place();

  const deskPoint = () => {
    const r = desk.getBoundingClientRect();
    return { x: r.left + (cur.x / 100) * r.width, y: r.top + (cur.y / 100) * r.height };
  };

  const showRing = () => {
    ring.style.left = cur.x + '%'; ring.style.top = cur.y + '%';
    ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go');
  };

  // ---- player
  const video = $('#player-video');
  let playing = false, played = 22, lastT = 0;
  const setPlaying = (on) => {
    playing = on; player.classList.toggle('playing', on);
    if (on) video.play().catch(() => {}); else video.pause();
  };
  const loop = (t) => {
    if (playing && lastT) {
      played = (played + (t - lastT) / 600) % 100;
      progress.style.width = played + '%';
      const s = Math.floor(97 + played * 2.4);
      time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }
    lastT = t;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // ---- clicking whatever is under the cursor
  const click = (right = false) => {
    showRing();
    const p = deskPoint();
    cursor.style.visibility = 'hidden';
    const el = document.elementFromPoint(p.x, p.y);
    cursor.style.visibility = '';
    if (!ctx.hidden && !right) { ctx.hidden = true; return; }
    if (right) {
      ctx.hidden = false;
      ctx.style.left = Math.min(cur.x + 0.6, 78) + '%';
      ctx.style.top = Math.min(cur.y + 0.6, 62) + '%';
      return;
    }
    const hit = el && el.closest('[data-hit]');
    if (!hit) return;
    const kind = hit.dataset.hit;
    if (kind === 'play') setPlaying(!playing);
    if (kind === 'folder') { $$('.folder', desk).forEach((f) => f.classList.toggle('sel', f === hit)); }
    if (kind === 'dock') { hit.classList.remove('bounce'); void hit.offsetWidth; hit.classList.add('bounce'); }
  };

  // ---- finger on the pad moves the cursor
  let drag = null;
  const SPEED = 2.1;
  const showTouch = (e) => {
    const r = pad.parentElement.getBoundingClientRect();
    touch.style.left = ((e.clientX - r.left) / r.width) * 100 + '%';
    touch.style.top = ((e.clientY - r.top) / r.height) * 100 + '%';
  };
  const engage = () => { demo.classList.add('touched'); stopAuto(); };

  pad.addEventListener('pointerdown', (e) => {
    engage();
    pad.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() };
    showTouch(e); touch.classList.add('on');
  });
  pad.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dr = desk.getBoundingClientRect();
    cur.x = Math.max(0.5, Math.min(98.5, cur.x + ((e.clientX - drag.x) * SPEED / dr.width) * 100));
    cur.y = Math.max(5.5, Math.min(97, cur.y + ((e.clientY - drag.y) * SPEED / dr.height) * 100));
    drag.x = e.clientX; drag.y = e.clientY;
    place(); showTouch(e);
  });
  const end = () => {
    if (!drag) return;
    const moved = Math.hypot(drag.x - drag.sx, drag.y - drag.sy);
    if (moved < 6 && performance.now() - drag.t < 300) click();
    drag = null; touch.classList.remove('on');
  };
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
  // two-finger scroll on a laptop trackpad / mouse wheel over the phone pad nudges the pointer too
  pad.addEventListener('wheel', (e) => {
    e.preventDefault(); engage();
    cur.y = Math.max(5.5, Math.min(97, cur.y + e.deltaY * 0.05));
    cur.x = Math.max(0.5, Math.min(98.5, cur.x + e.deltaX * 0.05));
    place();
  }, { passive: false });

  for (const [id, right] of [['#mb-left', false], ['#mb-right', true]]) {
    const b = $(id);
    b.addEventListener('click', () => { engage(); click(right); });
  }

  // ---- idle autoplay: a ghost finger shows what to do until the visitor touches it
  let autoTimer = null, stopped = reduceMotion;
  function stopAuto() { stopped = true; clearTimeout(autoTimer); touch.classList.remove('on'); }
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const glide = (to, ms) => new Promise((done) => {
    const from = { ...cur }, t0 = performance.now();
    const padFrom = { x: 30 + Math.random() * 20, y: 40 + Math.random() * 15 };
    const step = (t) => {
      if (stopped) return done();
      const k = Math.min(1, (t - t0) / ms), e = ease(k);
      cur.x = from.x + (to.x - from.x) * e; cur.y = from.y + (to.y - from.y) * e; place();
      touch.style.left = padFrom.x + (to.x - from.x) * e * 0.5 + '%';
      touch.style.top = padFrom.y + (to.y - from.y) * e * 0.5 + '%';
      k < 1 ? requestAnimationFrame(step) : done();
    };
    touch.classList.add('on');
    requestAnimationFrame(step);
  });
  const wait = (ms) => new Promise((r) => { autoTimer = setTimeout(r, ms); });
  const target = (sel) => {
    const d = desk.getBoundingClientRect(), r = $(sel, desk).getBoundingClientRect();
    return { x: ((r.left + r.width / 2 - d.left) / d.width) * 100, y: ((r.top + r.height / 2 - d.top) / d.height) * 100 };
  };
  async function autoplay() {
    await wait(1800);
    while (!stopped) {
      await glide(target('.big-play'), 1300); if (stopped) break;
      touch.classList.remove('on'); await wait(250); click(); await wait(1600); if (stopped) break;
      await glide(target('.folder:nth-child(4)'), 1200); if (stopped) break;
      touch.classList.remove('on'); await wait(250); click(); await wait(1400); if (stopped) break;
      await glide(target('.dock-app:nth-child(3)'), 1100); if (stopped) break;
      touch.classList.remove('on'); await wait(250); click(); await wait(1500); if (stopped) break;
      await glide(target('.ctl'), 1200); if (stopped) break;
      touch.classList.remove('on'); await wait(250); click(); await wait(2200);
    }
  }
  // start once the demo is on screen
  const demoIO = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !stopped && !autoTimer) autoplay();
  }, { threshold: 0.4 });
  demoIO.observe(demo);
})();

// ============================================================ feature tabs
(() => {
  const list = $('#feature-list');
  const tabs = $$('.feature', list);
  const imgs = $$('#feature-screen > img');
  let idx = 0, timer = null, auto = !reduceMotion;

  const select = (i, user) => {
    idx = i;
    tabs.forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
    const name = tabs[i].dataset.screen;
    imgs.forEach((im) => im.classList.toggle('on', im.dataset.name === name));
    if (user) { auto = false; list.classList.remove('auto'); clearTimeout(timer); }
    else if (auto) { list.classList.remove('auto'); void list.offsetWidth; list.classList.add('auto'); }
  };
  const next = () => { if (!auto) return; select((idx + 1) % tabs.length); timer = setTimeout(next, 5000); };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, true));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = (i + (e.key === 'ArrowDown' ? 1 : tabs.length - 1)) % tabs.length;
        tabs[n].focus(); select(n, true);
      }
    });
  });

  const fio = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && auto && !timer) { select(0); timer = setTimeout(next, 5000); }
  }, { threshold: 0.35 });
  fio.observe(list);
})();

// ============================================================ film
(() => {
  const film = $('.film');
  const video = $('#film-video');
  const play = $('#film-play');
  let withSound = false;

  // silent preview loops while visible
  const vio = new IntersectionObserver(([e]) => {
    if (withSound) return;
    if (e.isIntersecting && !reduceMotion) video.play().catch(() => {}); else video.pause();
  }, { threshold: 0.3 });
  vio.observe(video);

  const startFilm = () => {
    withSound = true;
    film.classList.add('sound');
    video.loop = false;
    video.muted = false;
    video.controls = true;
    video.src = 'media/synco-film.mp4';
    video.play().catch(() => {});
  };
  play.addEventListener('click', startFilm);
  $('#hero-film').addEventListener('click', () => {
    $('#film').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    startFilm();
  });
})();

// ============================================================ downloads: detect device + latest release
(async () => {
  const FALLBACK = {
    tag: 'v1.0.0',
    assets: {
      android: { url: `https://github.com/${OWNER}/${REPO}/releases/download/v1.0.0/Synco_1.0.0_android.apk`, size: 2154808 },
      mac: { url: `https://github.com/${OWNER}/${REPO}/releases/download/v1.0.0/Synco_1.0.0_macOS_universal.dmg`, size: 3735600 },
      winx64: { url: `https://github.com/${OWNER}/${REPO}/releases/download/v1.0.0/Synco_1.0.0_windows_x64.exe`, size: 78360653 },
      winarm: { url: `https://github.com/${OWNER}/${REPO}/releases/download/v1.0.0/Synco_1.0.0_windows_arm64.exe`, size: 74548309 },
    },
  };
  const PATTERNS = {
    android: /android.*\.apk$|\.apk$/i,
    mac: /\.dmg$/i,
    winarm: /arm64.*\.exe$/i,
    winx64: /(x64|x86_64|amd64).*\.exe$/i,
  };

  // ---- which device is this?
  const ua = navigator.userAgent;
  let platform = 'unknown';
  if (/android/i.test(ua)) platform = 'android';
  else if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) platform = 'ios';
  else if (/Mac/.test(ua)) platform = 'mac';
  else if (/Win/.test(ua)) platform = 'windows';
  else if (/Linux|X11|CrOS/.test(ua)) platform = 'linux';

  let winArm = false;
  if (platform === 'windows' && navigator.userAgentData?.getHighEntropyValues) {
    try { winArm = (await navigator.userAgentData.getHighEntropyValues(['architecture'])).architecture === 'arm'; } catch { /* ignore */ }
  }

  // ---- latest release (cached for 10 minutes to stay under GitHub's API limit)
  const cached = (key, url) => {
    try {
      const c = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (c && Date.now() - c.t < 600000) return Promise.resolve(c.d);
    } catch { /* ignore */ }
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch { /* ignore */ } return d; });
  };

  let release = FALLBACK;
  try {
    const d = await cached('synco-release', `https://api.github.com/repos/${OWNER}/${REPO}/releases/latest`);
    const assets = {};
    for (const a of d.assets || []) {
      for (const [k, re] of Object.entries(PATTERNS)) {
        if (!assets[k] && re.test(a.name)) { assets[k] = { url: a.browser_download_url, size: a.size }; break; }
      }
    }
    release = { tag: d.tag_name, assets: { ...FALLBACK.assets, ...assets } };
  } catch { /* offline or rate-limited: keep the fallback links */ }

  const mb = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
  const ext = { android: '.apk', mac: '.dmg', winx64: '.exe · x64', winarm: '.exe · ARM64' };
  for (const [k, a] of Object.entries(release.assets)) {
    $$(`[data-asset="${k}"]`).forEach((el) => { el.href = a.url; });
    $$(`[data-meta="${k}"]`).forEach((el) => { el.textContent = `${ext[k]} · ${mb(a.size)}`; });
  }
  $$('[data-version]').forEach((el) => { el.textContent = release.tag; });
  $$('[data-release-line]').forEach((el) => { el.textContent = `Latest release ${release.tag}`; });

  // ---- point the hero button at the right file
  const heroBtn = $('#hero-download');
  const heroLabel = $('#hero-download-label');
  const note = $('#hero-note');
  const card = $(`.dl[data-platform="${platform === 'windows' ? 'windows' : platform}"]`);
  if (card) card.classList.add('recommended');

  const set = (label, href, sub) => {
    heroLabel.textContent = label; heroBtn.href = href;
    $('#final-download').textContent = label; $('#final-download').href = href;
    if (sub) note.innerHTML = sub;
  };
  const others = '<a href="#download">Other devices</a>';
  if (platform === 'mac') set('Download for Mac', release.assets.mac.url, `macOS 11+ · Apple silicon &amp; Intel · ${mb(release.assets.mac.size)} · ${others}`);
  else if (platform === 'windows') {
    const a = winArm ? release.assets.winarm : release.assets.winx64;
    set(`Download for Windows${winArm ? ' (ARM)' : ''}`, a.url, `Windows 10 &amp; 11 · ${mb(a.size)} · ${others}`);
  } else if (platform === 'android') set('Download for Android', release.assets.android.url, `Android 8.0+ · ${mb(release.assets.android.size)} · then install Synco on your computer · ${others}`);
  else if (platform === 'ios') { set('Get Synco for iPhone', '#ios-steps'); note.innerHTML = `iPhone uses a web app served by Synco on your computer · ${others}`; }
  else if (platform === 'linux') note.innerHTML = 'Linux isn\'t supported yet · <a href="https://github.com/AKmahim/synco-desktop">help build it on GitHub</a>';

  // open the iPhone steps when asked
  const openIos = () => { const d = $('#ios-steps'); d.open = true; };
  $('#ios-steps-btn').addEventListener('click', openIos);
  if (platform === 'ios') heroBtn.addEventListener('click', openIos);

  // ---- GitHub stars
  for (const name of ['synco-desktop', 'synco-android', 'synco-mac', 'synco-windows']) {
    cached(`synco-repo-${name}`, `https://api.github.com/repos/${OWNER}/${name}`)
      .then((d) => {
        const n = d.stargazers_count;
        const txt = n === 0 ? '' : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
        $$(`[data-stars="${name}"]`).forEach((el) => { el.textContent = txt; });
      })
      .catch(() => {});
  }
})();
