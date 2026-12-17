/* Homepage: hero trail, name hover, statement words, brands carousel. */
(function () {
  'use strict';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // ---------- Cursor trail over the hero ----------
  var cv = document.querySelector('canvas[data-hero-trail]');
  if (cv && window.TSB && window.TSB.startHeroTrail) window.TSB.startHeroTrail(cv, '#statement');

  // ---------- Name letters lift toward the cursor (after the intro animation) ----------
  if (window.TSB && window.TSB.nameHover) window.TSB.nameHover(document.querySelector('#top h1'), { delay: 3500 });

  // ---------- Statement section: the letters start pink and turn black one by one as you scroll ----------
  (function () {
    var sec = document.getElementById('statement');
    var words = sec ? sec.querySelectorAll('.st-w') : null;
    if (!words || !words.length) return;
    // Split each word into letters, so the colour runs through the sentence letter by letter.
    var letters = [];
    Array.prototype.forEach.call(words, function (w) {
      var t = w.textContent;
      w.textContent = '';
      w.setAttribute('aria-label', t);
      for (var i = 0; i < t.length; i++) {
        var l = document.createElement('span');
        l.className = 'st-l';
        l.setAttribute('aria-hidden', 'true');
        l.textContent = t[i];
        w.appendChild(l);
        letters.push(l);
      }
      w.style.opacity = '1';
    });
    var PINK = [214, 36, 110], INK = [17, 17, 17];
    var mix = function (t) {
      return 'rgb(' + PINK.map(function (c, k) { return Math.round(c + (INK[k] - c) * t); }).join(',') + ')';
    };
    var n = letters.length, SOFT = 10; // each letter blends over the width of ~10 letters
    if (reduce.matches) { letters.forEach(function (l) { l.style.color = mix(1); }); return; }
    var raf = null;
    var paint = function () {
      raf = null;
      var tgt = sec.querySelector('.st-p') || sec;
      var r = tgt.getBoundingClientRect(), vh = window.innerHeight;
      // Starts when the text's top is 80% down the screen; done when it reaches 20%.
      var p = Math.max(0, Math.min(1, (vh * 0.8 - r.top) / (vh * 0.6)));
      var head = p * (n + SOFT);
      for (var i = 0; i < n; i++) letters[i].style.color = mix(Math.max(0, Math.min(1, (head - i) / SOFT)));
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
    var phone = window.matchMedia('(max-width: 700px)');
    var measure = function () {
      // Phones: the row is swiped sideways with a finger instead of following the page scroll.
      var swipe = phone.matches;
      sec.classList.toggle('hs-swipe', swipe);
      if (swipe) {
        total = 0; lastW = window.innerWidth;
        sec.style.height = ''; track.style.transform = '';
        Array.prototype.forEach.call(sec.querySelectorAll('.hs-snap'), function (m) { m.remove(); });
        return;
      }
      // The first tile lines up with the statement's first letter, and the last one ends at its right edge.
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
      if (sec.classList.contains('hs-swipe')) return;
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

  // ---------- Select work: full-screen photos, one brand at a time ----------
  // The section stays pinned. Your scroll position picks the brand; the photo change itself is a short,
  // complete animation (the next photo fades in over the last, or fades away going back), so it never rests half way.
  // A fast swipe past several brands plays each change in turn rather than skipping any.
  (function () {
    var sec = document.getElementById('work-2');
    if (!sec || document.body.classList.contains('page-v1')) return; // v1 runs its own slides (v1.js)
    var imgs = sec.querySelectorAll('.fs-img'), names = sec.querySelectorAll('.fs-name');
    var n = imgs.length;
    if (!n) return;
    var STEP = 1;     // screens of scrolling per brand (about one swipe)
    var PICK = 0.75;  // how far into a brand's stretch the next brand is picked
    var HOLD = 700;   // ms the first brand stays put after the section arrives, so leftover momentum can't move it on
    var TAIL = 0.35;  // extra scrolling on the last brand before the section moves on
    var DUR = reduce.matches ? 0 : 550; // ms per photo change (matches the CSS transition)
    var shown = 0, target = 0, busy = false, peek = -1, raf = null, prevTop = null, holdUntil = 0;
    var label = function () {
      var on = peek >= 0 ? peek : shown;
      for (var k = 0; k < n; k++) names[k].classList.toggle('is-on', k === on);
    };
    var fade = function (i, on) { imgs[i].classList.toggle('is-in', on); };
    var stepTo = function () {
      if (busy || shown === target) return;
      busy = true;
      if (target > shown) { shown++; fade(shown, true); } else { fade(shown, false); shown--; }
      label();
      setTimeout(function () { busy = false; stepTo(); }, DUR);
    };
    var paint = function () {
      raf = null;
      var r = sec.getBoundingClientRect(), vh = window.innerHeight;
      // Arriving from above (the section's top reaches the top of the screen): hold on the first brand briefly.
      if (prevTop !== null && prevTop > 2 && r.top <= 2) { holdUntil = Date.now() + HOLD; setTimeout(go, HOLD + 20); }
      prevTop = r.top;
      var f = Math.max(0, -r.top) / (vh * STEP);
      var want = Math.max(0, Math.min(n - 1, Math.floor(f + 1 - PICK)));
      if (Date.now() < holdUntil && shown === 0) want = 0;
      target = want;
      stepTo();
    };
    var go = function () { if (raf === null) raf = window.requestAnimationFrame(paint); };
    // Desktop: hovering a name shows that brand's photo on top until the pointer leaves.
    Array.prototype.forEach.call(names, function (el, i) {
      var on = function () { peek = i; for (var k = 0; k < n; k++) imgs[k].classList.toggle('is-peek', k === i); label(); };
      var off = function () { peek = -1; for (var k = 0; k < n; k++) imgs[k].classList.remove('is-peek'); label(); };
      el.addEventListener('mouseenter', on);
      el.addEventListener('mouseleave', off);
      el.addEventListener('focus', on);
      el.addEventListener('blur', off);
    });
    var size = function () {
      sec.style.height = Math.round(window.innerHeight * (1 + STEP * (n - 1) + TAIL)) + 'px';
      paint();
    };
    var lastW = window.innerWidth;
    label();
    size();
    window.addEventListener('load', size);
    window.addEventListener('scroll', go, { passive: true });
    // Only re-measure when the width changes, so the phone's browser bar hiding never shifts the scroll.
    window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; size(); } else go(); });
  })();

})();
