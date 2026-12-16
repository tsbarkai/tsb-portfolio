/* Shared on every page: the work menu, the dark / light toggle, and "open every page at the top". */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var mobileMQ = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false };
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // ---------- Dark / light theme. Dark is the default. ----------
  // Header tone: white logo and links over a photo, dark ones over the white page. The logo and the links each
  // look at what is right under them; if either sits on white, the whole header goes dark.
  var PHOTO = '.hero-bg, .banner, .brand-header + div, .bt, img, picture, video';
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

  // ---------- Work menu: every brand, dropping down from the top ----------
  var TILES = [
    { name: 'Tenengroup', href: '/work/tenengroup', img: '/assets/img/0b3c64d6acf3fa5d5bd326044d433065.jpg', logo: '/assets/img/ca5920783b929d009dd9a2c059326af9.svg', logoW: '26%' },
    { name: 'Oak and Luna', href: '/work/oak-and-luna', img: '/assets/img/910671decd08237dd14112b6b3cf3c6a.jpg' },
    { name: 'Theo Grace', href: '/work/theo-grace', img: '/assets/img/cde159a4a804bb04ddc7cd4492d834f6.jpg', logo: '/assets/img/d9dcfedfcef6ffc4825643b3b0de0a07.svg', logoW: '42%' },
    { name: 'MYKA', href: '/work/myka', img: '/assets/img/ea31a39cacd0a44148ff9187cf6b54d8.jpg' },
    { name: 'AHAVA', href: '/work/ahava', img: '/assets/img/5dfc35ba172e1815487667a2b92cb068.jpg' },
    { name: 'SodaStream', href: '/work/sodastream', img: '/assets/img/2d227e98b9c8d226a0ef08d80b8dc732.jpg' },
    { name: 'Israel Blessing', href: '/work/israel-blessing', img: '/assets/img/43f29d94e821758cad322e51d1a56d47.jpg', logo: '/assets/img/e3fecfe6519358b41250d2904c099e97.svg', logoW: '60%' },
    { name: 'Lime and Lou', href: '/work/lime-and-lou', img: '/assets/img/1498ce5d40c5af756836e213c9758db6.jpg', logo: '/assets/img/24364ea55d78f4355204328f2a2178c5.svg', logoW: '66%' }
  ];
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
    var barPad = m ? '8px 20px' : '12px max(32px, calc((100% - 1376px) / 2))';
    var bodyPad = m ? '0 20px 28px' : '0 max(32px, calc((100% - 1376px) / 2)) 40px';
    var tiles = TILES.map(function (t) {
      return '<a class="wm-tile" href="' + t.href + '" data-wm-leave aria-label="' + esc(t.name) + '" style="display: block; text-decoration: none; color: #111111; min-width: 0">' +
        '<div style="position: relative; aspect-ratio: 4 / 5; background: #dddddd; overflow: hidden">' +
        '<div class="wm-zoom" style="position: absolute; top: 0; left: 0; right: 0; bottom: 0">' +
        '<img src="' + t.img + '" alt="" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block">' +
        (t.logo ? '<div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.45)"></div>' +
          '<img src="' + t.logo + '" alt="" style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: ' + t.logoW + '; height: auto; display: block">' : '') +
        '</div></div></a>';
    }).join('');
    var wrap = doc.createElement('div');
    wrap.className = 'wm-layer';
    wrap.innerHTML =
      '<div class="wm-backdrop" aria-hidden="true" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 99; background: rgba(17, 17, 17, 0.4)"></div>' +
      '<div class="wm-panel" id="work-menu" role="dialog" aria-label="All brands" style="position: fixed; top: 0; left: 0; right: 0; z-index: 100; max-height: 100vh; overflow-y: auto; background: #0d0d0d; color: #ffffff; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35); font-family: \'DM Sans\', Helvetica, Arial, sans-serif">' +
        '<div style="padding: ' + barPad + '; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; box-sizing: border-box">' +
          '<a href="/" data-wm-leave aria-label="Talia Sirelle Barkai, home" style="display: block; padding: 8px 0; line-height: 0"><img class="wm-logo" src="' + LOGO + '" alt="tsb" style="display: block; height: ' + (m ? 28 : 34) + 'px; width: auto"></a>' +
          '<nav class="wm-nav" aria-label="Main" style="display: flex; flex-wrap: wrap; gap: ' + (m ? '0' : '8px') + '; align-items: center; font-size: ' + fontSize + 'px">' +
            '<a href="#work-menu" data-wm-close aria-expanded="true" style="position: relative; color: #111111; text-decoration: none; padding: ' + pad + '">work.</a>' +
            '<a href="/about" data-wm-leave style="position: relative; color: #111111; text-decoration: none; padding: ' + pad + '">about.</a>' +
            '<a href="/resume" data-wm-leave style="position: relative; color: #111111; text-decoration: none; padding: ' + pad + '">resume.</a>' +
          '</nav>' +
        '</div>' +
        '<div style="padding: ' + bodyPad + '; box-sizing: border-box">' +
          '<div style="padding-top: ' + (m ? '8px' : '16px') + '; max-width: 1440px; margin: 0 auto">' +
            '<div class="wm-grid" style="display: grid; gap: 4px">' + tiles + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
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

  // ---------- Hero photos scroll away at a slower pace (parallax) ----------
  (function () {
    if (reduceMQ.matches) return;
    var layers = [];
    var hero = document.querySelector('#top.hero-bg');
    if (hero) {
      var cs = window.getComputedStyle(hero);
      // The section's photo sits under a dark wash: both move together on their own layer.
      var bg = document.createElement('div');
      bg.className = 'px-bg';
      bg.setAttribute('aria-hidden', 'true');
      bg.style.backgroundImage = cs.backgroundImage;
      bg.style.backgroundPosition = cs.backgroundPosition;
      bg.style.backgroundColor = cs.backgroundColor;
      hero.insertBefore(bg, hero.firstChild);
      hero.classList.add('px-on');
      layers.push({ box: hero, el: bg, rate: 0.4 });
      var content = Array.prototype.filter.call(hero.children, function (c) { return c.tagName === 'DIV' && c !== bg; })[0];
      if (content) layers.push({ box: hero, el: content, rate: 0.18, fade: true });
    }
    var banner = document.querySelector('.banner');
    if (banner) {
      var img = banner.querySelector(':scope > img:first-child, :scope > picture:first-child img');
      if (img) layers.push({ box: banner, el: img, rate: 0.35 });
    }
    if (!layers.length) return;
    var raf = null;
    var paint = function () {
      raf = null;
      layers.forEach(function (l) {
        var r = l.box.getBoundingClientRect();
        var s = Math.max(0, -r.top);
        if (s > r.height) return;
        l.el.style.transform = 'translate3d(0,' + (s * l.rate).toFixed(1) + 'px,0)';
        if (l.fade) l.el.style.opacity = String(Math.max(0, 1 - s / (r.height * 0.75)).toFixed(3));
      });
    };
    var on = function () { if (raf === null) raf = window.requestAnimationFrame(paint); };
    paint();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on, { passive: true });
  })();

  // ---------- Sections fade up as they come into view (home, about, resume) ----------
  (function () {
    if (reduceMQ.matches || typeof IntersectionObserver === 'undefined') return;
    var els = Array.prototype.slice.call(document.querySelectorAll(
      '#statement .st-p, .hs .bt, .about-body > div > *, .res-body main > *'));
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
