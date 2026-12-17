/* Shared on every page: the work menu, the dark / light toggle, and "open every page at the top". */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var mobileMQ = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false };
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // ---------- Dark / light theme. Dark is the default. ----------
  // Header tone: white logo and links over a photo, dark ones over the white page. The logo and the links each
  // look at what is right under them; if either sits on white, the whole header goes dark.
  var PHOTO = '.hero-bg, .fs, .banner, .brand-header + div, .bt, img, picture, video';
  function underIsPhoto(el) {
    var r = el.getBoundingClientRect();
    if (!r.width) return true;
    var stack = doc.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    for (var i = 0; i < stack.length; i++) {
      var e = stack[i];
      if (e.closest('header')) continue;
      return !!e.closest(PHOTO);
    }
    return false;
  }
  var toneRaf = null;
  function tone() {
    toneRaf = null;
    var hdr = doc.querySelector('header');
    if (!hdr) return;
    var logo = hdr.querySelector(':scope > a'), nav = hdr.querySelector(':scope > nav');
    var dark = (logo && !underIsPhoto(logo)) || (nav && !underIsPhoto(nav));
    hdr.classList.toggle('tone-dark', !!dark);
  }
  function toneSoon() { if (toneRaf === null) toneRaf = window.requestAnimationFrame(tone); }
  window.addEventListener('scroll', toneSoon, { passive: true });
  window.addEventListener('resize', toneSoon);
  window.addEventListener('load', toneSoon);
  doc.addEventListener('DOMContentLoaded', toneSoon);
  setTimeout(toneSoon, 0);

  function currentTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    var btns = doc.querySelectorAll('.wm-theme');
    for (var i = 0; i < btns.length; i++) {
      var label = t === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
      btns[i].setAttribute('aria-label', label);
      btns[i].setAttribute('title', label);
    }
  }
  // The site is always shown in light mode (white background); the toggle is hidden.
  var FORCE_THEME = 'white';
  applyTheme(FORCE_THEME);
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.wm-theme');
    if (!b) return;
    var t = currentTheme() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('tsb-theme', t); } catch (err) {}
    applyTheme(t);
  });
  window.addEventListener('storage', function (e) {
    if (e.key === 'tsb-theme' && !FORCE_THEME) applyTheme(e.newValue === 'light' ? 'light' : 'dark');
  });

  // ---------- The site's side margin, measured without the scrollbar (see responsive.css) ----------
  var setSideMargin = function () {
    var w = doc.documentElement.clientWidth;
    var pad = Math.min(56, Math.max(20, w * 0.04));
    doc.documentElement.style.setProperty('--site-x', Math.round(Math.max(pad, (w - 1360) / 2)) + 'px');
  };
  setSideMargin();
  window.addEventListener('resize', setSideMargin);

  // ---------- Work menu: every brand, dropping down from the top ----------
  // Menu photos: the plain brand photos (no logos on them).
  var TILES = [
    { name: 'Tenengroup', sub: 'house of brands', href: '/work/tenengroup', img: '/assets/img/0b3c64d6acf3fa5d5bd326044d433065.jpg' },
    { name: 'Oak and Luna', sub: 'personalized jewelry', href: '/work/oak-and-luna', img: '/assets/img/d720d4a4eebf4fca036b3d2bea42a980.jpg' },
    { name: 'Theo Grace', sub: 'personalized jewelry', href: '/work/theo-grace', img: '/assets/img/cde159a4a804bb04ddc7cd4492d834f6.jpg' },
    { name: 'MYKA', sub: 'personalized jewelry', href: '/work/myka', img: '/assets/img/d9180878e3c63e866cea19f6c88b505e.jpg' },
    { name: 'AHAVA', sub: 'skincare', href: '/work/ahava', img: '/assets/img/47d8da799ccfdf02c5223dede0d322f4.jpg' },
    { name: 'SodaStream', sub: 'sparkling water brand', href: '/work/sodastream', img: '/assets/img/b7e30cb25377d00abe61c2d0e432be94.jpg' },
    { name: 'Israel Blessing', sub: 'personalized Jewish jewelry', href: '/work/israel-blessing', img: '/assets/img/43f29d94e821758cad322e51d1a56d47.jpg' },
    { name: 'Lime and Lou', sub: 'home personalization', href: '/work/lime-and-lou', img: '/assets/img/1498ce5d40c5af756836e213c9758db6.jpg' }
  ];
  // Where each menu photo is centred when it's cropped to fill the preview.
  // First two numbers: object-position (across, down). 50% 50% is the middle; a higher second
  // number shows more of the bottom, a lower one more of the top.
  // Optional third number: zoom in (1.25 = 25% closer), anchored on the point given by the first two.
  var FOCUS = {
    'Tenengroup':      '50% 50%',
    'Oak and Luna':    '50% 50%',
    'Theo Grace':      '50% 10%',
    'MYKA':            '50% 79%',
    'AHAVA':           '50% 50%',
    'SodaStream':      '50% 50%',
    'Israel Blessing': '50% 47%',
    'Lime and Lou':    '50% 14%'
  };
  var LOGO = '/assets/img/af6c41b8f47a122b3432ab1fdeab2ca6.svg';

  var triggers = doc.querySelectorAll('.wm-trigger');
  var open = false, hover = false, panelEls = null, openedAt = 0;
  // A tap fires hover, focus and click in a row: the click then lands on the freshly opened panel.
  // Closing is ignored for a moment after opening, so one tap opens the menu and keeps it open.
  var settling = function () { return Date.now() - openedAt < 450; };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  function paintTriggers() {
    for (var i = 0; i < triggers.length; i++) {
      triggers[i].setAttribute('aria-expanded', open ? 'true' : 'false');
      var dash = triggers[i].querySelector('.wm-dash');
      if (dash) dash.style.transform = (hover || open) ? 'scaleX(1)' : 'scaleX(0)';
    }
  }

  function buildPanel() {
    var m = mobileMQ.matches;
    var fontSize = m ? 14 : 15;
    var pad = m ? '14px 7px' : '12px 10px';
    var barPad = m ? '8px var(--site-x)' : '12px var(--site-x)';
    var bodyPad = m ? '0 var(--site-x) 28px' : '0 var(--site-x) 56px';
    var ARR = '<svg class="i-arr" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 15h23"/><path d="M20 8.5c.6 3.1 2.6 5.5 6 6.5-3.4 1-5.4 3.4-6 6.5"/></svg>';
    // Brand names as text. On desktop, the brand you point at shows its photo on the right.
    var names = TILES.map(function (t, i) {
      // Phones show a one-line subtitle under each brand (hidden on desktop, which has the photo preview).
      return '<a class="wm-name" href="' + t.href + '" data-wm-leave data-i="' + i + '"><span class="wm-n">' + esc(t.name) + '<span class="wm-arrow" aria-hidden="true">' + ARR + '</span></span>' + (t.sub ? '<span class="wm-sub">' + esc(t.sub) + '</span>' : '') + '</a>';
    }).join('');
    var first = TILES[0];
    var preview = m ? '' :
      '<div class="wm-preview" aria-hidden="true">' +
        '<img class="wm-pv-img" src="' + first.img + '" alt="">' +
        '<div class="wm-pv-scrim"' + (first.logo ? '' : ' hidden') + '></div>' +
        '<img class="wm-pv-logo" src="' + (first.logo || '') + '" alt=""' + (first.logo ? ' style="width: ' + first.logoW + '"' : ' hidden') + '>' +
      '</div>';
    var tiles = '<div class="wm-names" aria-label="All work">' + names + '</div>' + preview;
    var wrap = doc.createElement('div');
    wrap.className = 'wm-layer';
    wrap.innerHTML =
      '<div class="wm-backdrop" aria-hidden="true" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 99; background: rgba(17, 17, 17, 0.4)"></div>' +
      '<div class="wm-panel" id="work-menu" role="dialog" aria-label="All brands" style="position: fixed; top: 0; left: 0; right: 0; z-index: 100; max-height: 100vh; overflow-y: auto; background: #0d0d0d; color: #ffffff; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35); font-family: \'DM Sans\', Helvetica, Arial, sans-serif">' +
        '<div style="padding: ' + barPad + '; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; box-sizing: border-box">' +
          '<a href="/" data-wm-leave aria-label="Talia Sirelle Barkai, home" style="display: block; padding: 8px 0; line-height: 0"><img class="wm-logo" src="' + LOGO + '" alt="tsb" style="display: block; height: ' + (m ? 28 : 34) + 'px; width: auto"></a>' +
          '<nav class="wm-nav" aria-label="Main" style="display: flex; flex-wrap: wrap; gap: ' + (m ? '0' : '8px') + '; align-items: center; font-size: ' + fontSize + 'px">' +
            '<a href="#work-menu" data-wm-close aria-expanded="true" style="position: relative; color: #111111; text-decoration: none; padding: ' + pad + '">all work.</a>' +
            '<a href="/about" data-wm-leave style="position: relative; color: #111111; text-decoration: none; padding: ' + pad + '">about.</a>' +
            '<a href="/resume" data-wm-leave style="position: relative; color: #111111; text-decoration: none; padding: ' + pad + '">resume.</a>' +
          '</nav>' +
        '</div>' +
        '<div style="padding: ' + bodyPad + '; box-sizing: border-box">' +
          '<div style="padding-top: ' + (m ? '8px' : '56px') + '">' +
            '<div class="wm-list">' + tiles + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    var pv = wrap.querySelector('.wm-preview');
    var nameEls = wrap.querySelectorAll('.wm-name');
    var show = function (i) {
      for (var k = 0; k < nameEls.length; k++) nameEls[k].classList.toggle('is-on', k === i);
      if (!pv) return;
      var t = TILES[i];
      var im = pv.querySelector('.wm-pv-img');
      im.src = t.img;
      var f = (FOCUS[t.name] || '50% 50%').split(/\s+/);
      im.style.objectPosition = f[0] + ' ' + f[1];
      im.style.transformOrigin = f[0] + ' ' + f[1];
      im.style.transform = f[2] ? 'scale(' + f[2] + ')' : '';
      var lg = pv.querySelector('.wm-pv-logo'), sc = pv.querySelector('.wm-pv-scrim');
      if (t.logo) { lg.src = t.logo; lg.style.width = t.logoW; lg.hidden = false; sc.hidden = false; }
      else { lg.hidden = true; sc.hidden = true; }
    };
    Array.prototype.forEach.call(nameEls, function (el) {
      var i = +el.getAttribute('data-i');
      el.addEventListener('mouseenter', function () { show(i); });
      el.addEventListener('focus', function () { show(i); });
    });
    if (!m) show(0);
    var backdrop = wrap.querySelector('.wm-backdrop');
    var panel = wrap.querySelector('.wm-panel');
    backdrop.addEventListener('click', function (e) { e.preventDefault(); if (!settling()) setOpen(false); });
    backdrop.addEventListener('mouseenter', function () { if (!settling()) setOpen(false); });
    panel.addEventListener('mouseleave', function () { setOpen(false); });
    panel.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      if (a.hasAttribute('data-wm-close')) { e.preventDefault(); if (!settling()) setOpen(false); return; }
      if (a.hasAttribute('data-wm-leave')) { hover = false; setOpen(false); }
    });
    return wrap;
  }

  function setOpen(v) {
    if (v === open) { paintTriggers(); return; }
    open = v;
    if (open) {
      openedAt = Date.now();
      panelEls = buildPanel();
      // The menu sits inside the header in the original page, so it shares the header's stacking context.
      var host = (triggers[0] && triggers[0].closest('.wm')) || doc.body;
      host.appendChild(panelEls);
    } else if (panelEls) {
      if (panelEls.parentNode) panelEls.parentNode.removeChild(panelEls);
      panelEls = null;
    }
    paintTriggers();
  }

  Array.prototype.forEach.call(triggers, function (tr) {
    tr.addEventListener('click', function (e) { e.preventDefault(); setOpen(true); });
    var on = function () { hover = true; setOpen(true); };
    var off = function () { hover = false; paintTriggers(); };
    tr.addEventListener('mouseenter', on);
    tr.addEventListener('focus', on);
    tr.addEventListener('mouseleave', off);
    tr.addEventListener('blur', off);
  });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) setOpen(false); });
  // "view all work" links elsewhere on the page open this menu.
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-open-work]');
    if (!a) return;
    e.preventDefault();
    hover = false;
    setOpen(true);
  });
  // Coming back with the browser's back button: the menu always starts closed.
  window.addEventListener('pageshow', function () { hover = false; setOpen(false); });

  // The tile photos are fetched up front, so the menu opens straight away the first time.
  window.addEventListener('load', function () {
    TILES.forEach(function (t) {
      [t.img, t.logo].forEach(function (src) { if (!src) return; var im = new Image(); im.decoding = 'async'; im.src = src; });
    });
  });

  // ---------- Every page opens at the top (the footer did this on the canvas) ----------
  (function () {
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
    var free = false;
    var top = function () {
      if (free) return;
      if (window.location && window.location.hash) return; // a link to #story or #work still jumps there
      window.scrollTo(0, 0);
      if (doc.scrollingElement) doc.scrollingElement.scrollTop = 0;
      if (doc.body) doc.body.scrollTop = 0;
    };
    var release = function () { free = true; window.removeEventListener('scroll', top); };
    top();
    if (window.requestAnimationFrame) window.requestAnimationFrame(top);
    window.addEventListener('scroll', top, { passive: true });
    window.addEventListener('pageshow', function (e) {
      if (!e || !e.persisted) return;
      free = false;
      top();
      setTimeout(function () { free = true; }, 600);
    });
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, release, { passive: true, once: true }); });
    setTimeout(release, 1500);
  })();

  // ---------- LinkedIn icon dims on hover ----------
  Array.prototype.forEach.call(doc.querySelectorAll('.ft-li'), function (a) {
    a.addEventListener('mouseenter', function () { a.style.opacity = '0.6'; });
    a.addEventListener('mouseleave', function () { a.style.opacity = '1'; });
  });

  // ---------- Sections fade up as they come into view (home, about, resume) ----------
  (function () {
    if (reduceMQ.matches || typeof IntersectionObserver === 'undefined') return;
    var els = Array.prototype.slice.call(document.querySelectorAll(
      '.hs .bt, .about-body > div > *, .res-body main > *'));
    if (!els.length) return;
    els.forEach(function (el) { el.classList.add('rv'); });
    var shown = 0, reset = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.transitionDelay = (Math.min(shown, 5) * 0.1) + 's';
        shown++;
        clearTimeout(reset); reset = setTimeout(function () { shown = 0; }, 120);
        en.target.classList.add('rv-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  })();

  window.TSB = window.TSB || {};
  window.TSB.mobileMQ = mobileMQ;
  window.TSB.reduceMQ = reduceMQ;
})();

/* Hidden homepage version switch: clicking the header logo opens a small menu with v1 and v2. */
(function () {
  'use strict';
  var logo = document.querySelector('header > a');
  if (!logo) return;
  var here = location.pathname.replace(/\/$/, '') || '/';
  var menu = document.createElement('div');
  menu.className = 'vt';
  menu.hidden = true;
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', 'Homepage versions');
  menu.innerHTML = '<p>homepage</p>' +
    '<a href="/"' + (here === '/' || here === '/index' ? ' aria-current="page"' : '') + '>v1 · pinned photo</a>' +
    '<a href="/v2"' + (here === '/v2' ? ' aria-current="page"' : '') + '>v2 · statement section</a>';
  document.body.appendChild(menu);
  var place = function () {
    var r = logo.getBoundingClientRect();
    menu.style.left = Math.round(r.left) + 'px';
    menu.style.top = Math.round(r.bottom + 10) + 'px';
  };
  var close = function () { menu.hidden = true; logo.setAttribute('aria-expanded', 'false'); };
  logo.setAttribute('aria-haspopup', 'true');
  logo.setAttribute('aria-expanded', 'false');
  logo.addEventListener('click', function (e) {
    e.preventDefault();
    if (menu.hidden) { place(); menu.hidden = false; logo.setAttribute('aria-expanded', 'true'); menu.querySelector('a').focus({ preventScroll: true }); }
    else close();
  });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target) && !logo.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { close(); logo.focus(); } });
  window.addEventListener('scroll', function () { if (!menu.hidden) close(); }, { passive: true });
})();
