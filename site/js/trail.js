/* Cursor trail over the hero photo (homepage and About). Same settings as the design. */
(function () {
  'use strict';
  window.TSB = window.TSB || {};
  window.TSB.startHeroTrail = function (canvas, nextSelector) {
    // ===== Settings =====
    var BRUSH_SIZE = 170;      // radius of the glow brush, in px. Bigger = wider trail.
    var TRAIL_SECONDS = 1.8;   // how long the trail takes to fade away. Bigger = longer trail.
    var BLUR = 14;             // blur on the hero glow image, in px. Bigger = dreamier.
    var GLOW_STRENGTH = 0.9;   // 0 to 1. How bright the glow gets under the cursor.
    var BRUSH_STRENGTH = 0.22; // 0 to 1. How fast the glow builds up as the mouse moves.
    var TINT_STRENGTH = 0.55;  // 0 to 1. How much the color gradient tints the hero glow.
    var TINT_COLORS = ['#6d5bff', '#ff5fa8', '#ffb36b']; // gradient-map colors, left to right
    var HERO_IMAGE = '/assets/img/e4a081c97858fcdb815167f8250816a6.jpg'; // same photo as the hero background
    var IMAGE_POS_Y = 0.55;    // matches the hero's background-position: center 55%
    // ====================

    var noop = function () {};
    if (!canvas || !window.requestAnimationFrame) return noop;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (mq && mq.matches) return noop;
    var ctx = canvas.getContext('2d');
    if (!ctx) return noop;
    var doc = document;
    var mask = doc.createElement('canvas'), mctx = mask.getContext('2d');
    var heroGlow = doc.createElement('canvas'), hctx = heroGlow.getContext('2d');
    var img = new Image(), loaded = false;
    var dpr = 1, w = 0, h = 0, raf = null, lastT = 0, lastMove = 0, prev = null, pts = [];

    function gradient(c2d, cw, ch) {
      var grad = c2d.createLinearGradient(0, 0, cw, ch);
      TINT_COLORS.forEach(function (c, i) { grad.addColorStop(TINT_COLORS.length > 1 ? i / (TINT_COLORS.length - 1) : 0, c); });
      return grad;
    }
    function buildGlow() {
      if (!loaded || !w || !h) return;
      hctx.setTransform(1, 0, 0, 1, 0, 0);
      hctx.globalCompositeOperation = 'source-over';
      hctx.globalAlpha = 1;
      hctx.clearRect(0, 0, heroGlow.width, heroGlow.height);
      var areaW = w * dpr, areaH = h * dpr; // the hero background is fixed to the window, so cover the window
      var s = Math.max(areaW / img.naturalWidth, areaH / img.naturalHeight);
      var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      var dx = (areaW - dw) / 2, dy = (areaH - dh) * IMAGE_POS_Y;
      hctx.filter = 'saturate(1.8) brightness(1.5) contrast(1.05) blur(' + (BLUR * dpr) + 'px)';
      hctx.drawImage(img, dx, dy, dw, dh);
      hctx.filter = 'none';
      hctx.globalCompositeOperation = 'color';
      hctx.globalAlpha = TINT_STRENGTH;
      hctx.fillStyle = gradient(hctx, heroGlow.width, heroGlow.height);
      hctx.fillRect(0, 0, heroGlow.width, heroGlow.height);
      hctx.globalCompositeOperation = 'source-over';
      hctx.globalAlpha = 1;
    }
    function size() {
      w = window.innerWidth; h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [canvas, mask, heroGlow].forEach(function (c) { c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr)); });
      buildGlow();
    }
    // How much of the hero is showing right now (the next block slides over it).
    function heroBottom() {
      var hero = doc.getElementById('top'), next = doc.querySelector(nextSelector);
      if (!hero) return 0;
      var b = hero.getBoundingClientRect().bottom;
      if (next) b = Math.min(b, next.getBoundingClientRect().top);
      return Math.max(0, Math.min(h, b));
    }
    function stamp(x, y) {
      var cx = x * dpr, cy = y * dpr, r = BRUSH_SIZE * dpr;
      var g = mctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, 'rgba(0,0,0,' + BRUSH_STRENGTH + ')');
      g.addColorStop(0.5, 'rgba(0,0,0,' + (BRUSH_STRENGTH * 0.45) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    function frame(t) {
      raf = null;
      var dt = lastT ? Math.min((t - lastT) / 1000, 0.1) : 1 / 60;
      lastT = t;
      // 1. Fade the mask a little each frame.
      mctx.globalCompositeOperation = 'destination-out';
      mctx.fillStyle = 'rgba(0,0,0,' + (1 - Math.pow(0.02, dt / TRAIL_SECONDS)) + ')';
      mctx.fillRect(0, 0, mask.width, mask.height);
      // 2. Paint soft circles along the mouse path since the last frame.
      mctx.globalCompositeOperation = 'source-over';
      var step = Math.max(4, BRUSH_SIZE * 0.2);
      pts.forEach(function (p) {
        if (prev) {
          var dx = p.x - prev.x, dy = p.y - prev.y, dist = Math.hypot(dx, dy);
          var n = Math.min(40, Math.floor(dist / step));
          for (var i = 1; i <= n; i++) stamp(prev.x + dx * i / (n + 1), prev.y + dy * i / (n + 1));
        }
        stamp(p.x, p.y);
        prev = p;
      });
      pts = [];
      // 3. Draw the glow over the visible part of the hero, then keep it only where the mask is.
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var hb = heroBottom() * dpr;
      if (loaded && hb > 0) {
        ctx.globalAlpha = GLOW_STRENGTH;
        ctx.drawImage(heroGlow, 0, 0, canvas.width, hb, 0, 0, canvas.width, hb);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(mask, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      // Keep animating until the trail has faded, then rest.
      if (performance.now() - lastMove < TRAIL_SECONDS * 1500) {
        raf = window.requestAnimationFrame(frame);
      } else {
        mctx.clearRect(0, 0, mask.width, mask.height);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        lastT = 0;
      }
    }
    function onMove(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return; // off on touch: cleaner than chasing a finger
      if (mq && mq.matches) return;
      if (e.clientY > heroBottom()) { prev = null; return; } // only over the hero
      pts.push({ x: e.clientX, y: e.clientY });
      lastMove = performance.now();
      if (raf === null) raf = window.requestAnimationFrame(frame);
    }
    function onLeave() { prev = null; }

    img.onload = function () { loaded = true; buildGlow(); };
    img.src = HERO_IMAGE;
    size();
    window.addEventListener('pointermove', onMove, { passive: true });
    doc.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', size);
    return function stop() {
      window.removeEventListener('pointermove', onMove);
      doc.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', size);
      if (raf !== null) window.cancelAnimationFrame(raf);
      raf = null;
      img.onload = null;
    };
  };

  // Letters that lift toward the cursor (homepage name, resume name).
  window.TSB.nameHover = function (h1, opts) {
    if (!h1) return;
    var LIFT = 52, SWELL = 0.18, TILT = 7;
    var delay = (opts && opts.delay) || 0, t0 = Date.now();
    var boxOf = (opts && opts.box) || function () { return h1; };
    var pt = null, fr = null;
    var apply = function () {
      fr = null;
      var p = pt; pt = null;
      if (!p) return;
      var chars = h1.querySelectorAll('.fl');
      var REACH = 0.75 * (parseFloat(window.getComputedStyle(h1).fontSize) || 120);
      for (var i = 0; i < chars.length; i++) {
        var c = chars[i];
        var cx = c.offsetLeft + c.offsetWidth / 2;
        var cy = c.offsetTop + c.offsetHeight / 2;
        if (c.offsetParent !== p.box) { var cr = c.getBoundingClientRect(); cx = cr.left - p.left + cr.width / 2; cy = cr.top - p.top + cr.height / 2; }
        var d = Math.hypot(p.x - cx, p.y - cy);
        var f = Math.max(0, 1 - d / REACH);
        var s = f * f * (3 - 2 * f);
        var lean = cx < p.x ? -1 : 1;
        c.style.transform = s ? 'translateY(' + (-LIFT * s) + 'px) scale(' + (1 + SWELL * s) + ') rotate(' + (lean * TILT * s) + 'deg)' : '';
      }
    };
    h1.addEventListener('pointermove', function (e) {
      // Mouse only: a finger dragging across the name would lift letters and leave them up.
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (Date.now() - t0 < delay) return;
      var box = boxOf();
      var r = box.getBoundingClientRect();
      pt = { box: box, x: e.clientX - r.left, y: e.clientY - r.top, left: r.left, top: r.top };
      if (fr == null) fr = window.requestAnimationFrame(apply);
    });
    var reset = function () {
      pt = null;
      if (fr != null) { window.cancelAnimationFrame(fr); fr = null; }
      var chars = h1.querySelectorAll('.fl');
      for (var i = 0; i < chars.length; i++) chars[i].style.transform = '';
    };
    h1.addEventListener('pointerleave', reset);
    h1.addEventListener('pointercancel', reset);
  };
})();
