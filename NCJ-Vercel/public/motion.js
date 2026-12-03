/* NCJ motion: scroll-revealed mission text + headline fitting (no clipped words on any screen). */
(function () {
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Headline fit: shrink a one-line headline until it fits its box ---------- */
  var FIT = ['.hero-word h1', '.hero-word .word-top', '.film-word'];
  function fitOne(el) {
    if (!el || !el.offsetParent) return;
    el.style.removeProperty('--fit');
    el.style.fontSize = '';
    var vw = document.documentElement.clientWidth;
    var left = Math.max(0, el.getBoundingClientRect().left);
    var avail = vw - left - Math.max(12, left * 0.6);
    var w = el.scrollWidth;
    if (w > avail && w > 0) {
      var size = parseFloat(getComputedStyle(el).fontSize);
      el.style.setProperty('font-size', Math.floor(size * (avail / w) * 0.98) + 'px', 'important');
    }
  }
  function fitAll() { FIT.forEach(function (q) { document.querySelectorAll(q).forEach(fitOne); }); }

  /* ---------- 2. Mission: split into words, light them up with scroll ---------- */
  var sec = document.getElementById('mission');
  var words = [], sign = null, bar = null;
  if (sec) {
    var txt = sec.querySelector('[data-reveal]');
    var frag = document.createDocumentFragment();
    txt.textContent.trim().split(/\s+/).forEach(function (w, i, a) {
      var s = document.createElement('span');
      s.className = 'mw';
      s.textContent = w;
      frag.appendChild(s);
      if (i < a.length - 1) frag.appendChild(document.createTextNode(' '));
      words.push(s);
    });
    txt.textContent = '';
    txt.appendChild(frag);
    sign = sec.querySelector('[data-reveal-end]');
    bar = sec.querySelector('.mission-bar i');
  }

  var last = -1, ticking = false;
  function update() {
    ticking = false;
    if (!sec || sec.offsetParent === null) return;
    var r = sec.getBoundingClientRect();
    var run = Math.max(1, sec.offsetHeight - innerHeight);
    var p = Math.max(0, Math.min(1, -r.top / run));
    if (reduced) p = 1;
    if (Math.abs(p - last) < 0.001) return;
    last = p;
    // words light up across 0.04 → 0.72, sign line across 0.72 → 0.9
    var wp = Math.max(0, Math.min(1, (p - 0.04) / 0.68)) * words.length;
    for (var i = 0; i < words.length; i++) {
      var o = Math.max(0, Math.min(1, wp - i));
      words[i].style.opacity = (0.16 + o * 0.84).toFixed(3);
    }
    var sp = Math.max(0, Math.min(1, (p - 0.72) / 0.18));
    if (sign) {
      sign.style.opacity = sp.toFixed(3);
      sign.style.transform = 'translate3d(0,' + ((1 - sp) * 40).toFixed(1) + 'px,0)';
    }
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  addEventListener('scroll', onScroll, { passive: true });
  var rt;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { fitAll(); last = -1; update(); }, 120); });
  addEventListener('hashchange', function () { setTimeout(function () { fitAll(); last = -1; update(); }, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitAll(); });
  addEventListener('load', fitAll);
  fitAll();
  update();
})();
