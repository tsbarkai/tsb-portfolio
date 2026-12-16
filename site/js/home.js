/* Homepage: hero trail, name hover, statement words, brands carousel, "view project." cursor label. */
(function () {
  'use strict';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // ---------- Cursor trail over the hero ----------
  var cv = document.querySelector('canvas[data-hero-trail]');
  if (cv && window.TSB && window.TSB.startHeroTrail) window.TSB.startHeroTrail(cv, '#statement');

  // ---------- Name letters lift toward the cursor (after the intro animation) ----------
  if (window.TSB && window.TSB.nameHover) window.TSB.nameHover(document.querySelector('#top h1'), { delay: 3500 });

  // ---------- Statement section: the words light up one by one as you scroll ----------
  (function () {
    var sec = document.getElementById('statement');
    var words = sec ? sec.querySelectorAll('.st-w') : null;
    if (!words || !words.length) return;
    var full = function () { for (var i = 0; i < words.length; i++) words[i].style.opacity = '1'; };
    if (reduce.matches) { full(); return; }
    var raf = null;
    var paint = function () {
      raf = null;
      if (window.innerHeight > 1400) { full(); return; }
      var tgt = sec.querySelector('.st-p') || sec;
      var r = tgt.getBoundingClientRect();
      var span = window.innerHeight * 0.75;
      var p = span > 0 ? (window.innerHeight - r.top) / span : 1;
      p = Math.max(0, Math.min(1, p));
      var n = words.length;
      for (var i = 0; i < n; i++) words[i].style.opacity = String(Math.max(0.14, Math.min(1, p * (n + 4) - i)));
    };
    var onScroll = function () { if (raf === null) raf = window.requestAnimationFrame(paint); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    paint();
  })();

  // ---------- Brands carousel: the page keeps scrolling down, the tiles slide sideways ----------
  (function () {
    var sec = document.getElementById('work');
    var track = sec ? sec.querySelector('.hs-track') : null;
    if (!track || !track.children.length) return;
    if (reduce.matches) { sec.classList.add('hs-static'); return; }
    var total = 0, raf = null, lastW = 0;
    var measure = function () {
      total = Math.max(0, track.scrollWidth - window.innerWidth);
      sec.style.height = (total + window.innerHeight) + 'px';
      lastW = window.innerWidth;
    };
    var paint = function () {
      raf = null;
      var r = sec.getBoundingClientRect();
      var p = total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 0;
      var x = -p * total;
      track.style.transform = 'translate3d(' + x + 'px, 0, 0)';
      // The tile in the middle is sharp and full size. The ones beside it fade and shrink.
      var tiles = track.children, vw = window.innerWidth;
      var step = tiles.length > 1 ? (tiles[1].offsetLeft - tiles[0].offsetLeft) : (tiles[0].offsetWidth || 1);
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        var c = t.offsetLeft + t.offsetWidth / 2 + x;
        var f = Math.max(0, 1 - Math.abs(c - vw / 2) / step);
        var e = f * f * (3 - 2 * f);
        // Tiles sit edge to edge at full height, so only the fade marks the one in the middle (no shrinking).
        t.style.opacity = (0.12 + 0.88 * e).toFixed(3);
      }
    };
    var onScroll = function () { if (raf === null) raf = window.requestAnimationFrame(paint); };
    // Phones fire resize while the address bar slides in and out; only re-measure when the width changes
    // or the height changes a lot, so the page does not jump while scrolling.
    var lastH = window.innerHeight;
    var onResize = function () {
      if (window.innerWidth !== lastW || Math.abs(window.innerHeight - lastH) > 140) { lastH = window.innerHeight; measure(); }
      onScroll();
    };
    measure();
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', function () { measure(); paint(); });
  })();

  // ---------- "view project." label that follows the cursor over the brand tiles ----------
  (function () {
    var lbl = document.createElement('div');
    lbl.className = 'tile-cursor';
    lbl.setAttribute('aria-hidden', 'true');
    lbl.textContent = 'view project.';
    document.body.appendChild(lbl);
    var on = false;
    document.addEventListener('pointermove', function (e) {
      var over = !!(e.target && e.target.closest && e.target.closest('.tile')) && (!e.pointerType || e.pointerType === 'mouse');
      if (over !== on) { on = over; lbl.style.opacity = over ? '1' : '0'; }
      if (over) lbl.style.transform = 'translate3d(' + (e.clientX + 20) + 'px, ' + (e.clientY + 16) + 'px, 0)';
    }, { passive: true });
    var off = function () { on = false; lbl.style.opacity = '0'; };
    document.addEventListener('pointerleave', off);
    window.addEventListener('blur', off);
  })();
})();
