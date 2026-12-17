/* Homepage v1: full-screen slides instead of a scrolling page.
   Slide 0: the hero text over the photo. Slide 1: the statement over the same photo, its letters lighting up.
   Slides 2..: one per brand. Last slide: the marquee and contact.
   One swipe, wheel turn, or arrow key moves one slide; every change is a fade. */
(function () {
  'use strict';
  var body = document.body;
  if (!body.classList.contains('page-v1')) return;
  var root = document.documentElement;
  root.classList.add('fp-on');
  window.scrollTo(0, 0);

  var st = document.querySelector('.v1-st');
  var fs = document.getElementById('work-2');
  var end = document.querySelector('.fp-end');
  var imgs = fs ? fs.querySelectorAll('.fs-img') : [];
  var names = fs ? fs.querySelectorAll('.fs-name') : [];
  var nb = imgs.length;
  var LAST = 2 + nb; // index of the contact slide
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Statement letters, so they can light up one after another.
  var letters = [];
  Array.prototype.forEach.call(document.querySelectorAll('.v1-w'), function (w) {
    var t = w.textContent; w.textContent = '';
    for (var i = 0; i < t.length; i++) { var l = document.createElement('span'); l.className = 'v1-l'; l.textContent = t[i]; w.appendChild(l); letters.push(l); }
  });
  var light = function (on) {
    for (var i = 0; i < letters.length; i++) letters[i].style.transitionDelay = on && !reduce ? (0.35 + i * 0.012).toFixed(3) + 's' : '0s';
    st.classList.toggle('is-lit', on);
  };

  var cur = -1;
  var show = function (s) {
    s = Math.max(0, Math.min(LAST, s));
    if (s === cur) return;
    cur = s;
    body.setAttribute('data-slide', String(s));
    body.classList.toggle('fp-past-st', s > 1);
    light(s === 1);
    var b = s - 2; // brand index, or out of range
    if (fs) {
      fs.classList.toggle('is-active', b >= 0 && b < nb);
      var shown = Math.max(0, Math.min(nb - 1, b));
      // Photos stack in order; everything up to the current brand is on, so going forward fades the new one in
      // over the last, and going back fades the top one away.
      for (var k = 0; k < nb; k++) { imgs[k].classList.toggle('is-in', k <= shown); names[k].classList.toggle('is-on', k === shown); }
    }
    if (end) end.classList.toggle('is-active', s === LAST);
    // Let the header pick white or dark for what's now behind it.
    [60, 400, 800].forEach(function (ms) { setTimeout(function () { window.dispatchEvent(new Event('scroll')); }, ms); });
  };

  // ---- Input: one gesture = one slide ----
  var lockUntil = 0, LOCK = reduce ? 250 : 850;
  var go = function (dir) {
    var now = Date.now();
    if (now < lockUntil) return;
    var next = Math.max(0, Math.min(LAST, cur + dir));
    if (next === cur) return;
    lockUntil = now + LOCK;
    show(next);
  };
  var menuOpen = function () {
    var p = document.querySelector('.wm-panel');
    return !!(p && p.offsetParent !== null && getComputedStyle(p).visibility !== 'hidden' && !p.hidden);
  };

  // Wheel and trackpad: a trackpad keeps sending events after the fingers lift, so a gesture only counts once,
  // and its tail can't start another.
  var acc = 0, lastWheel = 0;
  window.addEventListener('wheel', function (e) {
    if (menuOpen()) return;
    e.preventDefault();
    var now = Date.now();
    if (now - lastWheel > 220) acc = 0;
    lastWheel = now;
    if (now < lockUntil) { lockUntil = Math.max(lockUntil, now + 180); return; }
    acc += e.deltaY;
    if (Math.abs(acc) >= 30) { go(acc > 0 ? 1 : -1); acc = 0; }
  }, { passive: false });

  // Touch: a vertical swipe of 40px or more moves one slide. Taps still work (links, menu).
  var y0 = null, x0 = null;
  window.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { y0 = null; return; }
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX;
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (e.target.closest && e.target.closest('.wm-panel, .vt')) return;
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('touchend', function (e) {
    if (y0 === null || menuOpen()) return;
    var t = e.changedTouches[0], dy = y0 - t.clientY, dx = x0 - t.clientX;
    y0 = null;
    if (Math.abs(dy) >= 40 && Math.abs(dy) > Math.abs(dx)) go(dy > 0 ? 1 : -1);
  }, { passive: true });

  // Keyboard.
  window.addEventListener('keydown', function (e) {
    if (menuOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var k = e.key;
    if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) { e.preventDefault(); go(1); }
    else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { e.preventDefault(); go(-1); }
    else if (k === 'Home') { e.preventDefault(); show(0); }
    else if (k === 'End') { e.preventDefault(); show(LAST); }
  });

  // Desktop: hovering or focusing a brand name shows that brand.
  Array.prototype.forEach.call(names, function (el, i) {
    var to = function () { if (cur >= 2 && cur < 2 + nb) show(2 + i); };
    el.addEventListener('mouseenter', to);
    el.addEventListener('focus', to);
  });

  // The logo's "#top" and any in-page link back to the top go to the first slide.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#top"]');
    if (a && !a.closest('header')) { e.preventDefault(); show(0); }
  });

  show(0);
})();
