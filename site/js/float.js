/* Phone and desktop mockups on the brand pages: screens that rotate, swipe, and (long pages) scroll. */
(function () {
  'use strict';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // Swipe sideways (trackpad, mouse drag or finger) to move between screens.
  function startSwipe(frame, count, go) {
    var STEP = 40;     // how far to swipe before it moves on
    var GAP = 420;     // ms to wait before the next move, so one swipe moves one screen
    var acc = 0, lastMove = 0, lastWheel = 0;
    frame.addEventListener('wheel', function (e) {
      if (count() < 2) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // up and down still scrolls the page
      e.preventDefault();
      var now = Date.now();
      if (now - lastWheel > 300) acc = 0;
      lastWheel = now;
      if (now - lastMove < GAP) return;
      acc += e.deltaX;
      if (Math.abs(acc) > STEP) { go(acc > 0 ? 1 : -1); acc = 0; lastMove = now; }
    }, { passive: false });
    var sx = null, sy = null;
    frame.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    var onUp = function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) > STEP && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    };
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function observeWidth(el, cb) {
    var fit = function () { var w = el.clientWidth; if (w) cb(w); };
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fit).observe(el);
    else window.addEventListener('resize', fit);
    fit();
  }

  // ===================== Phone =====================
  var PHONES = {"tenengroup": {"url": "sites2026.vercel.app", "imgs": ["97d9b717068d4fd2a7b9c18533fdefae.png", "a90cf91e5a0a9abe05791975db829991.png", "2ec5e584dc8adfa7a9468ba1e95a02b1.png", "7287811f168a15eb9364f2e416a89cf3.png"], "still": true, "pos": ["top", "top", "top", "top"], "alt": "The same Best Sellers page in Theo Grace, Oak and Luna, Israel Blessing and Lime and Lou"}, "tgsite": {"url": "tenengroup.com", "imgs": ["d017c4eb6419e2716ca5b2347cd3b05e.jpg"], "alt": "The Tenengroup company website on mobile: When data meets fashion, About us and Our approach"}, "israelblessing": {"url": "israelblessing.com", "imgs": ["b1711a9fb20fafe16be60b9688a69a00.jpg", "23865c246a386352cbd541e79e47da48.jpg", "5735dcf8c0b1f72f3652b1a68b4e84de.jpg", "adf8ddd0221b55dcb31224f3c7f32b5d.jpg", "a0e764b66a1ed672f1fdabb93677ff73.jpg"], "still": true, "pos": ["center", "center", "center", "center", "center"], "alt": "Israel Blessing product page, the AI translation advisor opening, asking how to write Talia, the advisor answering in Hebrew with a copy button, and the Hebrew name pasted into the name field"}, "tgphoto": {"url": "theograce.com", "imgs": ["daf04de2c24b5a88f7644681acf06f96.jpg", "1a188c354dd4d822842d0fcf5a97c902.jpg", "327944aabc4ed21cf96df7f543311bd6.jpg"], "still": true, "pos": ["center", "center", "center"], "alt": "Theo Grace photo upload: the Add Photo option, editing the photo inside the pendant shape, and the saved image ready to add to the bag"}, "theograce": {"url": "theograce.com", "imgs": ["b8d8e8724b40608fe05190823616d325.jpg", "d1723203d838a308e175fb1a15de1d8c.jpg", "9404d7c1bad25a4907e2a5cc17a3a20e.jpg"], "still": true, "pos": ["center", "center", "center"], "alt": "Theo Grace product page with the Watch button, then the shoppable video"}, "myka": {"url": "myka.com", "imgs": ["93aeda4ce8819813569cbe39a7d430a6.jpg", "95b5cb3da0250d10c0f24542467e4174.jpg", "116ce85b41e54b083e7c1d4888f8f9f0.jpg"], "alt": "MYKA cart: bag, shipping options and order summary"}, "keyclub": {"url": "oakandluna.com", "imgs": ["c1a0c7f526ea9765aed645ce1ea8509a.jpg", "e1aad981c47f6cdc66294c6db7c48e3c.jpg", "17587ec6a27f2c5e8f89e152c085c43f.jpg"], "alt": "Oak and Luna Key Club: join, member perks and how to collect keys"}, "shopthelook": {"url": "oakandluna.com", "imgs": ["834739030bcc6b0ecf7c01ccbf726f29.jpg", "bbe9a93d5143efe9e9c38a904435906e.jpg", "655125c7062f5114b68c35e9d91c528a.jpg"], "alt": "Oak and Luna Shop the Look: category banner, the look sheet and quick add"}};
  var BLOB = '/assets/img/';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  function floatPhone(host) {
    var p = PHONES[host.getAttribute('data-project')] || PHONES.tenengroup;
    var flag = function (v) { return !!(v && v !== 'false' && v !== '0'); };
    var sq = flag(host.getAttribute('data-square'));
    var pt = flag(host.getAttribute('data-portrait'));
    var fb = host.getAttribute('data-frame') !== 'a';
    var bg = host.getAttribute('data-bg') || 'transparent';
    var interval = Number(host.getAttribute('data-interval')) || 5600;
    var n = p.imgs.length, i = 0, done = false, timer = null;
    var PW = 0.72, sqW = fb ? 2000 : 2240, sqTx = fb ? 40 : 135;
    var tx = pt ? sqTx - (sqW * (1 - PW)) / 2 : (fb ? (sq ? 40 : -460) : (sq ? 135 : -520));
    var ty = fb ? ((sq || pt) ? 20 : -10) : ((sq || pt) ? 120 : -30);
    var phoneSrc = fb ? BLOB + '1ad9ca95c5f90ae59b27ba092f2b4874.png' : BLOB + '0e8dbd9bbb373be7aaa848aeb44c102b.png';
    var mat = fb ? 'matrix3d(1.4828568,-0.14516896,0,-0.00016666708,-0.015166426,1.7330046,0,-1.3484044e-05,0,0,1,0,636.59687,233.34524,0,1)' : 'matrix3d(1.781788,0.49267093,0,7.0035906e-05,-7.3888608e-05,1.9553422,0,-4.0838526e-05,0,0,1,0,679.56387,59.158659,0,1)';
    var cutout = fb ? 'left: 50%; top: 0; width: 210px; height: 26px; margin-left: -105px; border-radius: 0 0 18px 18px; background: #1a1a1a' : 'left: 50%; top: 11px; width: 122px; height: 35px; margin-left: -61px; border-radius: 20px; background: #000000';
    var aspect = pt ? (PW + ' / 1') : (sq ? '1 / 1' : '1000 / 1940');
    var shots = p.imgs.map(function (id, k) {
      return '<img src="' + BLOB + id + '" alt="" style="' + (p.still ? 'object-position: 50% ' + (((p.pos || [])[k]) || 'top') : '') + '">';
    }).join('');
    var dots = n > 1 ? p.imgs.map(function (id, k) { return '<button type="button" class="fp-dot" aria-label="Show screen ' + (k + 1) + ' of ' + n + '"></button>'; }).join('') : '';
    host.innerHTML =
      '<div style="position: relative; width: ' + (pt ? (PW * 100) + '%' : '100%') + '; margin: 0 auto; background: ' + esc(bg) + '">' +
      '<div class="fp-frame" role="img" aria-label="' + esc(p.alt) + '" style="aspect-ratio: ' + aspect + '">' +
      '<div class="fp-stage">' +
      '<img class="fp-phone" src="' + phoneSrc + '" alt="">' +
      '<div class="fp-screen" style="transform: ' + mat + '; border-radius: ' + (fb ? 44 : 50) + 'px">' +
      '<div class="fp-bar" style="height: 54px; position: relative; display: flex; align-items: center; justify-content: space-between; padding: 6px 30px 0 44px; box-sizing: border-box">' +
      '<span style="font-size: 17px; font-weight: 600; letter-spacing: -0.01em">3:40</span>' +
      '<span style="position: absolute; ' + cutout + '"></span>' +
      '<span style="display: flex; align-items: center; gap: 6px">' +
      '<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="#fff"></rect><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="#fff"></rect><rect x="10" y="3" width="3" height="9" rx="1" fill="#fff"></rect><rect x="15" y="0" width="3" height="12" rx="1" fill="#fff" opacity=".4"></rect></svg>' +
      '<svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5l2.4-2.6a3.4 3.4 0 0 0-4.8 0L8 11.5zM3.4 6.6a6.6 6.6 0 0 1 9.2 0l1.5-1.6a8.8 8.8 0 0 0-12.2 0l1.5 1.6zM.4 3.4a11 11 0 0 1 15.2 0L16 3A11.6 11.6 0 0 0 0 3l.4.4z" fill="#fff"></path></svg>' +
      '<span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 13px; padding: 0 3px; border-radius: 4px; background: #ffffff; color: #3a3b3d; font-size: 10px; font-weight: 700; box-sizing: border-box">55</span>' +
      '</span></div>' +
      '<div class="fp-bar" style="height: 46px; padding: 0 10px 8px; box-sizing: border-box; display: flex; align-items: center">' +
      '<div style="position: relative; flex: 1; height: 36px; border-radius: 12px; background: #5b5c5f; display: flex; align-items: center; justify-content: center; font-size: 14px; color: #e4e4e4">' + esc(p.url) + '<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="#e4e4e4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; right: 12px; top: 9px" aria-hidden="true"><path d="M8 1v10M4.5 4.5L8 1l3.5 3.5M3 8H2v9h12V8h-1"></path></svg></div>' +
      '</div>' +
      '<div class="fp-page">' + shots + '</div>' +
      '<div class="fp-bar" style="height: 84px; position: relative; display: flex; align-items: flex-start; justify-content: space-around; padding: 14px 8px 0; box-sizing: border-box">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"></path></svg>' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a8b8d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"></path></svg>' +
      '<span style="width: 30px; height: 30px; margin-top: -3px; border-radius: 50%; background: #67686b; display: flex; align-items: center; justify-content: center"><svg width="16" height="16" viewBox="0 0 16 16" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 2v12M2 8h12"></path></svg></span>' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3"></rect></svg>' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="12" r="2"></circle><circle cx="19" cy="12" r="2"></circle></svg>' +
      '<span style="position: absolute; left: 50%; bottom: 9px; width: 134px; height: 5px; margin-left: -67px; border-radius: 3px; background: #ffffff"></span>' +
      '</div>' +
      '</div></div></div>' +
      '<div class="fp-dots" style="' + (sq ? 'position: absolute; left: 0; right: 0; bottom: 2.4%; margin: 0' : '') + '">' + dots + '</div>' +
      '</div>';
    var frame = host.querySelector('.fp-frame');
    var stage = host.querySelector('.fp-stage');
    var imgs = host.querySelectorAll('.fp-page img');
    var dotEls = host.querySelectorAll('.fp-dot');

    observeWidth(frame, function (w) {
      var scale = w / (pt ? sqW * PW : (sq ? sqW : 1000));
      stage.style.transform = 'scale(' + scale + ') translate(' + tx + 'px, ' + ty + 'px)';
    });

    function paint() {
      var cur = i % n, prev = (cur - 1 + n) % n;
      for (var k = 0; k < n; k++) {
        var cls = (k === cur ? (n === 1 ? 'on solo' : 'on') : (k === prev && n > 1 ? 'prev' : '')) + (p.still || (done && k === cur) ? ' still' : '');
        if (imgs[k].className !== cls.trim()) imgs[k].className = cls.trim();
      }
      for (var d = 0; d < dotEls.length; d++) dotEls[d].className = d === cur ? 'fp-dot on' : 'fp-dot';
    }
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var set = function (k) { stop(); i = k; done = false; paint(); };
    Array.prototype.forEach.call(dotEls, function (b, k) { b.addEventListener('click', function () { set(k); }); });
    startSwipe(frame, function () { return n; }, function (dir) { if (n < 2) return; set(((i + dir) % n + n) % n); });
    // Play through every screen once, then rest on the first one.
    timer = setInterval(function () {
      var next = i + 1;
      if (next >= n) { stop(); i = 0; done = true; } else i = next;
      paint();
    }, interval);
    paint();
  }

  // ===================== Desktop monitor =====================
  var DESKTOPS = {"packing": {"url": "packing-v2-pearl.vercel.app", "title": "Packing screen", "imgs": ["5d7dc2c487695f32a1d1843e61915210.jpg", "d843a95c437b3f5afeab39ebbc2407c1.jpg", "d6df196e9fd97ad777fa4f6ccf1aa822.jpg", "1efed3801aa2b2ebc6408e0c53124c17.jpg"], "h": 880, "alt": "The Tenengroup factory packing screen open in a browser on a desktop monitor: scan a barcode, the items ready to pack, a shipment waiting for a fix, and the shipment packed"}, "ibabout": {"url": "israelblessing.com/articles/about-us", "title": "About Us | Israel Blessing", "imgs": ["915ef81eccb6d541b18f44c28411d50a.jpg"], "h": 5590, "alt": "The Israel Blessing About Us landing page open in a browser on a desktop monitor, scrolling from the hero through Our Story and the five brand values. Hover or tap to scroll it yourself."}, "mykapdp": {"url": "myka.com", "title": "Multiple Name Necklace | MYKA", "imgs": ["746849ad3b33cbf9739f408e040c1b9a.jpg"], "h": 1459, "alt": "The MYKA product page redesign open in a browser on a desktop monitor, scrolling from the photo gallery down to gift packaging. Hover or tap to scroll it yourself."}, "lalpdp": {"url": "limeandlou.com", "title": "Music Memories Custom Canvas | Lime and Lou", "imgs": ["f4c043735066863858314ed1b9283bb0.jpg", "04f5a408421a1b91ccf8f8e164ead666.jpg", "cc5695dd208d0a492c142f8fa436bcfe.jpg", "eb19c766bd98a0cc23e61ad3a60d5442.jpg", "c1678d60f7edd65b1a4b10eaa0099725.jpg"], "h": 887, "fit": true, "alt": "The Lime and Lou Music Memories product page open in a browser on a desktop monitor: a live preview of the custom canvas on the left, and the personalization fields for song, artist, occasion, names and center color on the right. The screens move from the old page, which had no preview, to the new empty form, to the filled-in form with the preview updated, to the frame options step, to a different frame color"}};

  // Long pages: auto scroll, fade back to the top, repeat. Hover (or tap) to scroll yourself.
  function startAutoScroll(frame) {
    var page = frame.querySelector('.fd-page.fd-long');
    if (!page) return;
    var img = page.querySelector('img');
    var HOLD_TOP = 1800, HOLD_END = 1400, FADE = 500, RESUME = 1500;
    var phase = 'top', t0 = performance.now(), last = t0, raf = null, manual = false, resumeT = null;
    var maxScroll = function () { return Math.max(0, page.scrollHeight - page.clientHeight); };
    var speed = function () { return Math.min(260, Math.max(120, maxScroll() / 18)); }; // px per second
    var go = function (ph, now) { phase = ph; t0 = now; };
    var frameFn = function (now) {
      raf = null;
      if (manual) return;
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      var el = now - t0;
      if (phase === 'top') { if (el > HOLD_TOP) go('down', now); }
      else if (phase === 'down') {
        page.scrollTop = Math.min(maxScroll(), page.scrollTop + speed() * dt);
        if (page.scrollTop >= maxScroll() - 1) go('end', now);
      }
      else if (phase === 'end') { if (el > HOLD_END) { if (img) img.style.opacity = '0'; go('fadeout', now); } }
      else if (phase === 'fadeout') { if (el > FADE) { page.scrollTop = 0; if (img) img.style.opacity = ''; go('fadein', now); } }
      else if (phase === 'fadein') { if (el > FADE) go('top', now); }
      raf = window.requestAnimationFrame(frameFn);
    };
    var start = function () { if (reduce.matches || raf !== null) return; last = performance.now(); raf = window.requestAnimationFrame(frameFn); };
    var takeOver = function () {
      clearTimeout(resumeT);
      manual = true;
      if (img) img.style.opacity = '';
      if (raf !== null) { window.cancelAnimationFrame(raf); raf = null; }
      frame.classList.add('fd-manual');
    };
    var giveBack = function () {
      clearTimeout(resumeT);
      resumeT = setTimeout(function () {
        frame.classList.remove('fd-manual');
        manual = false;
        go(page.scrollTop >= maxScroll() - 1 ? 'end' : (page.scrollTop <= 1 ? 'top' : 'down'), performance.now());
        start();
      }, RESUME);
    };
    frame.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') takeOver(); });
    frame.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') giveBack(); });
    frame.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') takeOver(); });
    document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && manual && !frame.contains(e.target)) giveBack(); });
    start();
  }

  function floatDesktop(host) {
    var p = DESKTOPS[host.getAttribute('data-project')] || DESKTOPS.packing;
    var bg = host.getAttribute('data-bg') || 'transparent';
    var pageH = 900 - 84; // screen height minus the browser bars
    var long = !p.fit && p.imgs.length === 1 && p.h - pageH > 120;
    var n = p.imgs.length, i = 0, timer = null;
    var rstr = host.getAttribute('data-ratio') || '1 / 1';
    var rp = String(rstr).split('/');
    var rw = parseFloat(rp[0]) || 1, rh = parseFloat(rp[1] || rp[0]) || 1;
    var shots = p.imgs.map(function (id) {
      return '<img src="' + BLOB + id + '" style="' + (p.fit ? 'height:100%;width:auto;left:50%;transform:translateX(-50%)' : '') + '" alt="">';
    }).join('');
    var dots = n > 1 ? p.imgs.map(function (id, k) { return '<button type="button" class="fd-dot" aria-label="Show screen ' + (k + 1) + ' of ' + n + '"></button>'; }).join('') : '';
    host.innerHTML =
      '<div style="position: relative; width: 100%; background: ' + esc(bg) + '">' +
      '<div class="fd-frame' + (long ? ' fd-long-frame' : '') + '" role="img" aria-label="' + esc(p.alt) + '" style="aspect-ratio: ' + esc(rstr) + '">' +
      '<div class="fd-stage">' +
      '<img class="fd-mon" src="' + BLOB + '769034f808403fb2f0a94a5560c484c7.png" alt="">' +
      '<div class="fd-screen" style="transform: matrix3d(0.51835661,-0.036787944,0,-6.4318936e-05,-0.055740367,0.60858969,0,-1.1996178e-05,0,0,1,0,145.00088,196.95331,0,1)">' +
      '<div style="height: 40px; background: #dfe3e8; display: flex; align-items: flex-end; padding: 0 0 0 16px; box-sizing: border-box; flex: 0 0 auto">' +
      '<span style="display: flex; gap: 8px; align-self: center; margin-right: 22px"><span style="width: 12px; height: 12px; border-radius: 50%; background: #ff5f57"></span><span style="width: 12px; height: 12px; border-radius: 50%; background: #febc2e"></span><span style="width: 12px; height: 12px; border-radius: 50%; background: #28c840"></span></span>' +
      '<span style="display: flex; align-items: center; gap: 10px; width: 260px; height: 32px; padding: 0 14px; box-sizing: border-box; background: #ffffff; border-radius: 10px 10px 0 0; font-size: 13px; color: #3c4043"><span style="width: 14px; height: 14px; border-radius: 3px; background: #c4c7c5; flex: 0 0 auto"></span><span style="flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">' + esc(p.title) + '</span><svg width="10" height="10" viewBox="0 0 10 10" stroke="#5f6368" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9"></path></svg></span>' +
      '<svg width="16" height="16" viewBox="0 0 16 16" stroke="#5f6368" stroke-width="1.6" stroke-linecap="round" style="align-self: center; margin-left: 12px" aria-hidden="true"><path d="M8 3v10M3 8h10"></path></svg>' +
      '</div>' +
      '<div style="height: 44px; background: #ffffff; border-bottom: 1px solid #dadce0; display: flex; align-items: center; gap: 18px; padding: 0 16px; box-sizing: border-box; flex: 0 0 auto">' +
      '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#5f6368" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 9H3M8 4L3 9l5 5"></path></svg>' +
      '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#bdc1c6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5"></path></svg>' +
      '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#5f6368" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M14.5 9a5.5 5.5 0 1 1-1.6-3.9M13 2v3.5H9.5"></path></svg>' +
      '<div style="flex: 1; height: 32px; border-radius: 16px; background: #f1f3f4; display: flex; align-items: center; gap: 10px; padding: 0 16px; font-size: 14px; color: #202124"><svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="#5f6368" stroke-width="1.5" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.5"></rect><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2"></path></svg>' + esc(p.url) + '</div>' +
      '<span style="width: 26px; height: 26px; border-radius: 50%; background: #8ab4c8"></span>' +
      '<svg width="18" height="18" viewBox="0 0 18 18" fill="#5f6368" aria-hidden="true"><circle cx="9" cy="3.5" r="1.6"></circle><circle cx="9" cy="9" r="1.6"></circle><circle cx="9" cy="14.5" r="1.6"></circle></svg>' +
      '</div>' +
      '<div class="fd-page' + (long ? ' fd-long' : '') + '">' + shots + '</div>' +
      '</div></div></div>' +
      '<div class="fd-dots">' + dots + '</div>' +
      '</div>';
    var frame = host.querySelector('.fd-frame');
    var stage = host.querySelector('.fd-stage');
    var imgs = host.querySelectorAll('.fd-page img');
    var dotEls = host.querySelectorAll('.fd-dot');
    // The monitor is drawn on a 1200px stage, then scaled to fit inside the frame and centred.
    // Phones: a wide (16/9) frame would leave the monitor tiny, so it gets the square frame there.
    var phoneMQ = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false };
    observeWidth(frame, function (fw) {
      var sq = phoneMQ.matches && rw / rh > 1.2;
      frame.style.aspectRatio = sq ? '1 / 1' : rstr;
      var fh = sq ? fw : fw * rh / rw;
      var sc = Math.min(fw, fh) / 1200;
      stage.style.left = ((fw - 1200 * sc) / 2) + 'px';
      stage.style.transform = 'scale(' + sc + ')';
    });
    if (phoneMQ.addEventListener) phoneMQ.addEventListener('change', function () { frame.style.aspectRatio = ''; window.dispatchEvent(new Event('resize')); });
    function paint() {
      var cur = i % n;
      for (var k = 0; k < n; k++) imgs[k].className = (n === 1 || k === cur) ? 'on' : '';
      for (var d = 0; d < dotEls.length; d++) dotEls[d].className = d === cur ? 'fd-dot on' : 'fd-dot';
    }
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var set = function (k) { stop(); i = k; paint(); };
    Array.prototype.forEach.call(dotEls, function (b, k) { b.addEventListener('click', function () { set(k); }); });
    startSwipe(frame, function () { return n; }, function (dir) { if (n < 2) return; set(((i + dir) % n + n) % n); });
    // Play through every screen once, then rest on the first one.
    timer = setInterval(function () {
      var next = i + 1;
      if (next >= n) { stop(); i = 0; } else i = next;
      paint();
    }, 3200);
    paint();
    setTimeout(function () { startAutoScroll(frame); }, 0);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-floatphone]'), floatPhone);
  Array.prototype.forEach.call(document.querySelectorAll('[data-floatdesktop]'), floatDesktop);
})();
