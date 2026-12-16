/* About: hero trail, and the white menu fades out once the text block reaches the top. */
(function () {
  'use strict';
  var cv = document.querySelector('canvas[data-hero-trail]');
  if (cv && window.TSB && window.TSB.startHeroTrail) window.TSB.startHeroTrail(cv, '.about-body');
  var hdr = document.querySelector('header');
  var body = document.querySelector('.about-body');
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
