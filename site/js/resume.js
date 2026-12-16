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
