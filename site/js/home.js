/* Homepage: hero trail, name hover, statement words, brands carousel, "view project." cursor label. */
(function () {
  'use strict';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // ---------- Cursor trail over the hero ----------
  var cv = document.querySelector('canvas[data-hero-trail]');
  if (cv && window.TSB && window.TSB.startHeroTrail) window.TSB.startHeroTrail(cv, '#statement');

  // ---------- Name letters lift toward the cursor (after the intro animation) ----------
  if (window.TSB && window.TSB.nameHover) window.TSB.nameHover(document.querySelector('#top h1'), { delay: 3500 });

  // ---------- Phones: "tsb" sits in a row, then the words glide onto their own lines as they open ----------
  (function () {
    var h1 = document.querySelector('#top h1');
    if (!h1) return;
    var words = Array.prototype.slice.call(h1.children);
    var done = false;
    var stack = function (animate) {
      if (done) return; done = true;
      if (!animate || reduce.matches) { h1.classList.add('stacked'); return; }
      var before = words.map(function (w) { return w.getBoundingClientRect(); });
      h1.classList.add('stacked');
      words.forEach(function (w, i) {
        var a = w.getBoundingClientRect();
        w.style.transition = 'none';
        w.style.transform = 'translate(' + (before[i].left - a.left) + 'px,' + (before[i].bottom - a.bottom) + 'px)';
      });
      h1.getBoundingClientRect();
      words.forEach(function (w, i) {
        w.style.transition = 'transform 1s cubic-bezier(.2,.7,.2,1) ' + (i * 0.06) + 's';
        w.style.transform = '';
      });
    };
    var mq = window.matchMedia('(max-width: 700px)');
    if (!mq.matches) return;
    var rest = h1.querySelector('.rest');
    var cs = rest ? window.getComputedStyle(rest) : null;
    if (!cs || cs.animationName === 'none' || reduce.matches) { stack(false); return; }
    h1.addEventListener('animationstart', function (e) { if (/^rest-in/.test(e.animationName)) stack(true); });
    setTimeout(function () { stack(true); }, 3200);
  })();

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
    var stp = document.querySelector('#statement .st-p');
    var measure = function () {
      // The first tile lines up with the statement's first letter, and the last one ends at its right edge.
      if (stp) sec.style.setProperty('--hs-l', Math.max(16, Math.round(stp.getBoundingClientRect().left)) + 'px');
      total = Math.max(0, track.scrollWidth - window.innerWidth);
      sec.style.height = (total + window.innerHeight) + 'px';
      lastW = window.innerWidth;
      // Phones: a snap point for each brand, so a swipe lands on one whole image.
      Array.prototype.forEach.call(sec.querySelectorAll('.hs-snap'), function (m) { m.remove(); });
      if (window.matchMedia('(max-width: 700px)').matches && track.children.length > 1) {
        var step = track.children[1].offsetLeft - track.children[0].offsetLeft;
        for (var i = 0; i < track.children.length; i++) {
          var m = document.createElement('div');
          m.className = 'hs-snap';
          m.setAttribute('aria-hidden', 'true');
          m.style.top = Math.min(i * step, total) + 'px';
          sec.appendChild(m);
        }
      }
    };
    var paint = function () {
      raf = null;
      var r = sec.getBoundingClientRect();
      var p = total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 0;
      var x = -p * total;
      track.style.transform = 'translate3d(' + x + 'px, 0, 0)';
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

  // ---------- Brands, version 2: names swap the full-width photo ----------
  (function () {
    var sec = document.getElementById('work-2');
    if (!sec) return;
    var imgs = sec.querySelectorAll('.fs-img'), names = sec.querySelectorAll('.fs-name');
    var cur = 0;
    var show = function (i) {
      if (i === cur) return;
      cur = i;
      for (var k = 0; k < imgs.length; k++) { imgs[k].classList.toggle('is-on', k === i); names[k].classList.toggle('is-on', k === i); }
    };
    Array.prototype.forEach.call(names, function (el, i) {
      el.addEventListener('mouseenter', function () { show(i); });
      el.addEventListener('focus', function () { show(i); });
    });
    // Phones (and touch screens): the section stays put while you scroll, and each stretch of scrolling
    // moves to the next brand. Desktop keeps a normal one-screen section.
    var mq = window.matchMedia('(max-width: 700px), (hover: none)');
    var STEP = 0.7; // of a screen height per brand
    var raf = null;
    var paint = function () {
      raf = null;
      if (!mq.matches) return;
      var r = sec.getBoundingClientRect(), vh = window.innerHeight;
      var i = Math.floor(Math.max(0, -r.top) / (vh * STEP));
      show(Math.max(0, Math.min(names.length - 1, i)));
    };
    var size = function () {
      sec.style.height = mq.matches ? Math.round(window.innerHeight * (1 + STEP * (names.length - 1))) + 'px' : '';
      paint();
    };
    var lastW = window.innerWidth;
    size();
    window.addEventListener('scroll', function () { if (raf === null) raf = window.requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; size(); } });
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
