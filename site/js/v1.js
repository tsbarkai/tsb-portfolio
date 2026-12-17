/* Homepage v1: the hero photo stays; the hero text drifts up and fades, then the statement rises in over
   the same photo and its letters light up one by one; then the select work section scrolls in. */
(function () {
  'use strict';
  var stage = document.querySelector('.v1-stage');
  if (!stage) return;
  var hero = stage.querySelector('#top > div'), st = stage.querySelector('.v1-st'), dim = stage.querySelector('.v1-dim');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Letters, so the statement lights up letter by letter.
  var letters = [];
  Array.prototype.forEach.call(stage.querySelectorAll('.v1-w'), function (w, wi, all) {
    var t = w.textContent; w.textContent = '';
    for (var i = 0; i < t.length; i++) { var l = document.createElement('span'); l.className = 'v1-l'; l.textContent = t[i]; w.appendChild(l); letters.push(l); }
  });
  if (reduce) return;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  var raf = null, SOFT = 8, n = letters.length;
  var paint = function () {
    raf = null;
    var r = stage.getBoundingClientRect(), vh = window.innerHeight;
    // The photo un-pins when the stage's bottom reaches the photo's bottom, so measure against the photo itself
    // (on phones the visible height changes as the browser bar hides).
    var ph = stage.querySelector('#top').offsetHeight || vh;
    var run = Math.max(1, r.height - ph);
    var p = clamp(-r.top / run);
    // 0 to 0.22: hero text drifts up and fades out.
    var a = ease(clamp(p / 0.22));
    hero.style.transform = 'translate3d(0,' + (-a * vh * 0.35) + 'px,0)';
    hero.style.opacity = String(1 - a);
    // 0.12 to 1: the statement rises in to the bottom-left corner (where the hero text sat) and keeps drifting
    // up in one steady motion; its letters fill with white on the way, and it has faded out by about half way
    // up the photo, the same way the hero text leaves.
    var t = clamp((p - 0.12) / 0.88);
    var vis = Math.min(ease(clamp(t / 0.2)), 1 - ease(clamp((t - 0.5) / 0.3)));
    st.style.opacity = String(vis);
    st.style.transform = 'translate3d(0,' + ((0.17 - t * 0.85) * vh) + 'px,0)';
    dim.style.opacity = String(vis);
    var c = clamp((t - 0.1) / 0.38) * (n + SOFT);
    for (var i = 0; i < n; i++) { var k = clamp((c - i) / SOFT); letters[i].style.color = 'rgba(255,255,255,' + (0.28 + 0.72 * k).toFixed(3) + ')'; }
  };
  var go = function () { if (raf === null) raf = window.requestAnimationFrame(paint); };
  window.addEventListener('scroll', go, { passive: true });
  window.addEventListener('resize', go, { passive: true });
  window.addEventListener('load', go);
  paint();

  // No resting half way between the photo and select work: when scrolling stops with both showing, glide on
  // to whichever one you were heading for.
  var fs = document.getElementById('work-2');
  if (fs && 'scrollTo' in window) {
    var lastY = window.scrollY, dir = 1, touching = false, timer = null, gliding = false;
    var settle = function () {
      timer = null;
      if (touching) return;
      if (gliding) { later(200); return; }
      var top = fs.getBoundingClientRect().top, vh = window.innerHeight;
      if (top <= 1 || top >= vh - 1) return; // only one of them is showing
      var y = window.scrollY + (dir > 0 ? top : top - vh);
      gliding = true;
      window.scrollTo({ top: Math.round(y), behavior: 'smooth' });
      setTimeout(function () { gliding = false; }, 700);
    };
    var later = function (ms) { if (timer) clearTimeout(timer); timer = setTimeout(settle, ms); };
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y !== lastY && !gliding) dir = y > lastY ? 1 : -1;
      lastY = y;
      later(160);
    }, { passive: true });
    window.addEventListener('touchstart', function () { touching = true; gliding = false; if (timer) clearTimeout(timer); }, { passive: true });
    window.addEventListener('touchend', function () { touching = false; later(160); }, { passive: true });
  }
})();
