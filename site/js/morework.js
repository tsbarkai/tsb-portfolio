/* Brand pages: the "more work." row, the header that fades as the content rises, and the fade-up on scroll. */
(function () {
  'use strict';
  var mine = document.querySelector('section[data-morework]');
  if (!mine) return;
  var current = mine.getAttribute('data-morework');
  var mobileMQ = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false, addEventListener: null };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Same order as the homepage tiles.
  var ALL = [
    { key: 'Tenengroup', name: 'Tenengroup', href: '/work/tenengroup', img: '/assets/img/tenengroup-loupe-2.jpg', logo: '/assets/img/ca5920783b929d009dd9a2c059326af9.svg', logoW: '30%' },
    { key: 'OakLuna', name: 'Oak and Luna', href: '/work/oak-and-luna', img: '/assets/img/oak-and-luna-chain.jpg', logo: '/assets/img/9e2489d2ef85986259d875e1cfebe2f2.svg', logoW: '48%', logoWhite: true, pos: '50% 60%' },
    { key: 'TheoGrace', name: 'Theo Grace', href: '/work/theo-grace', img: '/assets/img/cde159a4a804bb04ddc7cd4492d834f6.jpg', logo: '/assets/img/d9dcfedfcef6ffc4825643b3b0de0a07.svg', logoW: '48%' },
    { key: 'MYKA', name: 'MYKA', href: '/work/myka', img: '/assets/img/ea31a39cacd0a44148ff9187cf6b54d8.jpg' },
    { key: 'IsraelBlessing', name: 'Israel Blessing', href: '/work/israel-blessing', img: '/assets/img/israel-blessing-star.jpg', logo: '/assets/img/e3fecfe6519358b41250d2904c099e97.svg', logoW: '62%', pos: '62% 50%' },
    { key: 'LimeLou', name: 'Lime and Lou', href: '/work/lime-and-lou', img: '/assets/img/lime-and-lou-living-room.jpg', logo: '/assets/img/24364ea55d78f4355204328f2a2178c5.svg', logoW: '58%', pos: '24% 50%' },
    { key: 'AHAVA', name: 'AHAVA', href: '/work/ahava', img: '/assets/img/5dfc35ba172e1815487667a2b92cb068.jpg' },
    { key: 'SodaStream', name: 'SodaStream', href: '/work/sodastream', img: '/assets/img/2d227e98b9c8d226a0ef08d80b8dc732.jpg' }
  ];
  // Start with the brand that comes after this page, and leave this page's brand out.
  var start = 0;
  for (var k = 0; k < ALL.length; k++) { if (ALL[k].key === current) { start = k; break; } }
  var base = [];
  for (var n = 1; n < ALL.length; n++) base.push(ALL[(start + n) % ALL.length]);

  var track = null, btns = [], focus = 0, touched = false;

  function render() {
    var m = mobileMQ.matches;
    // Mobile: the next brand sits in the middle. The brand before this page goes at the front,
    // so there is a card peeking on the left as well as on the right.
    var tiles = m ? [base[base.length - 1]].concat(base) : base.slice();
    focus = m ? 1 : 0;
    var itemW = m ? '76%' : 'calc((100% - ' + (4 * (tiles.length - 1)) + 'px) / ' + tiles.length + ')';
    var snap = m ? 'center' : 'start';
    var spacer = '<div aria-hidden="true" style="flex: 0 0 calc(12% - 4px); display: ' + (m ? 'block' : 'none') + '"></div>';
    mine.style.padding = m ? '40px 0 48px' : '64px 32px 72px';
    mine.innerHTML =
      '<div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 0 0 ' + (m ? '16px' : '24px') + '; padding: ' + (m ? '0 20px' : '0') + '">' +
      '<p style="margin: 0; font-size: 15px; font-weight: 700">more work.</p>' +
      (m ? '<div style="display: flex; gap: 4px">' +
        '<button type="button" class="mw-arrow" data-dir="-1" aria-label="Previous brands"><svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true"><path d="M27 15H4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10 8.5C9.4 11.6 7.4 14 4 15c3.4 1 5.4 3.4 6 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<button type="button" class="mw-arrow" data-dir="1" aria-label="Next brands"><svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true"><path d="M3 15h23" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M20 8.5c.6 3.1 2.6 5.5 6 6.5-3.4 1-5.4 3.4-6 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '</div>' : '') +
      '</div>' +
      '<div class="mw-track">' + spacer +
      tiles.map(function (t) {
        return '<a class="mw-item" href="' + t.href + '" aria-label="' + t.name + '" style="flex: 0 0 ' + itemW + '; scroll-snap-align: ' + snap + '">' +
          '<div style="position: relative; aspect-ratio: 4 / 5; background: #dddddd; overflow: hidden">' +
          '<div class="mw-zoom" style="position: absolute; top: 0; left: 0; right: 0; bottom: 0">' +
          '<img src="' + t.img + '" alt="" loading="lazy" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block' + (t.pos ? '; object-position: ' + t.pos : '') + '">' +
          (t.logo ? '<div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.45)"></div>' +
            '<img src="' + t.logo + '" alt="" style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: ' + (t.logoW || '42%') + '; height: auto; display: block' + (t.logoWhite ? '; filter: brightness(0) invert(1)' : '') + '">' : '') +
          '</div></div></a>';
      }).join('') + spacer +
      '</div>';
    track = mine.querySelector('.mw-track');
    btns = mine.querySelectorAll('.mw-arrow');
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        var it = track.querySelector('.mw-item');
        var step = it ? it.getBoundingClientRect().width + 4 : track.clientWidth / 2;
        track.scrollBy({ left: Number(b.getAttribute('data-dir')) * step, behavior: 'smooth' });
      });
    });
    touched = false;
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { track.addEventListener(ev, function () { touched = true; }, { passive: true }); });
    track.addEventListener('scroll', upd, { passive: true });
    upd();
    settleSoon();
  }

  function upd() {
    if (!track || btns.length < 2) return;
    var max = track.scrollWidth - track.clientWidth - 2;
    btns[0].disabled = track.scrollLeft <= 2;
    btns[1].disabled = track.scrollLeft >= max;
  }

  // Mobile: the next brand starts in the middle, with a card peeking in on each side.
  function center() {
    if (!track) return true;
    var items = track.querySelectorAll('.mw-item');
    if (!items.length || items[0].style.scrollSnapAlign !== 'center') return true; // desktop: nothing to line up
    if (!track.clientWidth) return false;
    var it = items[Math.min(items.length - 1, focus)];
    var a = it.getBoundingClientRect(), b = track.getBoundingClientRect();
    var delta = (a.left + a.width / 2) - (b.left + b.width / 2);
    if (Math.abs(delta) < 1) return true;
    // Snapping can undo a scroll we set ourselves, so it is off for this one move.
    var snapType = track.style.scrollSnapType;
    track.style.scrollSnapType = 'none';
    track.scrollLeft += delta;
    track.style.scrollSnapType = snapType || '';
    var a2 = it.getBoundingClientRect();
    return Math.abs((a2.left + a2.width / 2) - (b.left + b.width / 2)) < 2;
  }
  function settleSoon() {
    var tries = 0;
    var settle = function () {
      if (touched) return;
      if (center() || tries++ > 40) return;
      window.requestAnimationFrame(settle);
    };
    settle();
    setTimeout(settle, 300);
    setTimeout(settle, 900);
    setTimeout(upd, 800);
  }

  render();
  window.addEventListener('resize', upd);
  if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', render);
  else if (mobileMQ.addListener) mobileMQ.addListener(render);

  // ---------- The header fades out as the content slides up under it ----------
  var hdr = document.querySelector('header');
  var first = hdr && Array.prototype.slice.call(document.querySelectorAll('section')).filter(function (s) { return s !== mine && !s.closest('header'); })[0];
  var onScroll = function () {
    if (!hdr || !first) return;
    var v = Math.max(0, Math.min(1, first.getBoundingClientRect().top / 90));
    hdr.style.setProperty('--hv', v);
    hdr.style.pointerEvents = v === 0 ? 'none' : '';
    Array.prototype.forEach.call(hdr.querySelectorAll('a'), function (a) { if (!a.closest('.wm-layer')) a.style.pointerEvents = v === 0 ? 'none' : ''; });
    // Phones: the theme button fades with the header (CSS), so it must not catch taps once hidden.
    var tb = hdr.querySelector('.wm-theme');
    if (tb) tb.style.pointerEvents = (v === 0 && mobileMQ.matches) ? 'none' : '';
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- Text and images fade up into place as they scroll into view ----------
  if (!reduce && typeof IntersectionObserver !== 'undefined') {
    var secs = Array.prototype.slice.call(document.querySelectorAll('section')).filter(function (s) { return !s.closest('header'); });
    var items = [];
    secs.forEach(function (sec, k) {
      // Fade the heading and the row, never the whole section: its background has to stay solid,
      // otherwise the big sticky banner behind it shows through.
      if (sec === mine) { Array.prototype.forEach.call(sec.children, function (c) { items.push(c); }); return; }
      var list = k === 0 ? sec.querySelectorAll('img, p, a') : sec.querySelectorAll('figure');
      if (!list.length) list = [sec];
      Array.prototype.forEach.call(list, function (el) { if (!el.closest('figure') || el.tagName === 'FIGURE') items.push(el); });
    });
    items.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity .9s ease-out, transform .9s ease-out';
    });
    var shown = 0, reset = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.transitionDelay = (Math.min(shown, 6) * 0.12) + 's';
        shown++;
        clearTimeout(reset); reset = setTimeout(function () { shown = 0; }, 150);
        el.style.opacity = '1';
        el.style.transform = 'none';
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    // Wait a beat so the page has settled at the top before anything counts as "in view".
    window.requestAnimationFrame(function () { setTimeout(function () { items.forEach(function (el) { io.observe(el); }); }, 40); });
  }
})();
