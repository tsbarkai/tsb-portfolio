/* Resume: the name letters lift toward the cursor. */
(function () {
  'use strict';
  var h1 = document.querySelector('.name-knock h1');
  if (h1 && window.TSB && window.TSB.nameHover) window.TSB.nameHover(h1, { box: function () { return h1.closest('.name-knock') || h1; } });
})();
