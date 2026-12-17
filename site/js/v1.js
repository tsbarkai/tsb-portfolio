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
    // 0.14 to 0.38: the statement rises to the middle of the screen; the photo dims a little behind it.
    var b = ease(clamp((p - 0.14) / 0.24));
    // 0.66 to 0.9: it drifts up and fades out the same way the hero text did, well before the photo moves on.
    var d = ease(clamp((p - 0.66) / 0.24));
    st.style.opacity = String(b * (1 - d));
    st.style.transform = 'translate3d(0,' + ((1 - b) * vh * 0.3 - d * vh * 0.35) + 'px,0)';
    dim.style.opacity = String(b * (1 - d));
    // 0.3 to 0.62: the statement's letters go from faint to white, one after another.
    var c = clamp((p - 0.3) / 0.32) * (n + SOFT);
    for (var i = 0; i < n; i++) { var k = clamp((c - i) / SOFT); letters[i].style.color = 'rgba(255,255,255,' + (0.28 + 0.72 * k).toFixed(3) + ')'; }
  };
  var go = function () { if (raf === null) raf = window.requestAnimationFrame(paint); };
  window.addEventListener('scroll', go, { passive: true });
  window.addEventListener('resize', go, { passive: true });
  window.addEventListener('load', go);
  paint();
})();
