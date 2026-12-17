/* Resume: hero trail (same as About), and the menu fades out once the resume reaches the top. */
(function () {
  'use strict';
  var cv = document.querySelector('canvas[data-hero-trail]');
  if (cv && window.TSB && window.TSB.startHeroTrail) window.TSB.startHeroTrail(cv, '.res-body');
  var hdr = document.querySelector('header');
  var body = document.querySelector('.res-body');
  if (!hdr || !body) return;
  var onScroll = function () {
    var v = Math.max(0, Math.min(1, (body.getBoundingClientRect().top - 20) / 70));
    hdr.style.opacity = v;
    hdr.style.pointerEvents = v === 0 ? 'none' : '';
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
})();

// Keep "to Present" lengths current: months counted inclusively, like LinkedIn.
(function () {
  var els = document.querySelectorAll('.dur[data-start]');
  if (!els.length) return;
  var now = new Date();
  Array.prototype.forEach.call(els, function (el) {
    var p = el.getAttribute('data-start').split('-');
    var n = (now.getFullYear() * 12 + now.getMonth()) - (+p[0] * 12 + (+p[1] - 1)) + 1;
    var y = Math.floor(n / 12), m = n % 12, out = [];
    if (y) out.push(y + (y === 1 ? ' yr' : ' yrs'));
    if (m) out.push(m + (m === 1 ? ' mo' : ' mos'));
    el.textContent = ' \u00b7 ' + (out.join(' ') || '1 mo');
  });
})();
