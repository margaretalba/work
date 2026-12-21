// Hover fill on buttons, and smooth scrolling for the left-hand links.
(function () {
  var pos = { left: 'translate(-101%,0)', right: 'translate(101%,0)', top: 'translate(0,-101%)', bottom: 'translate(0,101%)' };
  function side(el, e) {
    var r = el.getBoundingClientRect();
    var d = { left: e.clientX - r.left, right: r.right - e.clientX, top: e.clientY - r.top, bottom: r.bottom - e.clientY };
    return Object.keys(d).reduce(function (a, b) { return d[b] < d[a] ? b : a; });
  }
  document.querySelectorAll('.hv').forEach(function (el) {
    el.addEventListener('mouseenter', function (e) {
      var fl = el.querySelector('.fl');
      if (!fl) return;
      fl.style.transition = 'none';
      fl.style.transform = pos[side(el, e)];
      void fl.offsetWidth;
      fl.style.transition = '';
      fl.style.transform = 'translate(0,0)';
      el.classList.add('is-on');
    });
    el.addEventListener('mouseleave', function (e) {
      var fl = el.querySelector('.fl');
      if (!fl) return;
      fl.style.transform = pos[side(el, e)];
      el.classList.remove('is-on');
    });
  });
  document.querySelectorAll('.ly a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      e.preventDefault();
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', a.getAttribute('href'));
      a.closest('nav').querySelectorAll('a').forEach(function (x) { x.classList.remove('on'); });
      a.classList.add('on');
    });
  });
})();

// No orphans: keep the last two words of every paragraph, title and caption together.
(function () {
  var sel = 'p, h1, h2, h3, li, dd, dt, figcaption, td, th, div, span';
  var blockish = /^(block|flex|grid|list-item|table)/;
  document.querySelectorAll(sel).forEach(function (el) {
    if (el.closest('nav') || el.textContent.trim().split(/\s+/).length < 3) return;
    for (var k = 0; k < el.children.length; k++) {
      if (blockish.test(getComputedStyle(el.children[k]).display)) return;
    }
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var seenText = false;
    for (var i = nodes.length - 1; i >= 0; i--) {
      var t = nodes[i].data, end = t.length;
      while (end > 0 && /\s/.test(t[end - 1])) end--;
      if (end === 0) { if (seenText) { nodes[i].data = t.replace(/\s+$/, ' '); return; } continue; }
      var j = t.lastIndexOf(' ', end - 1);
      if (seenText && /\s$/.test(t)) { nodes[i].data = t.replace(/\s+$/, ' '); return; }
      if (j > 0) { nodes[i].data = t.slice(0, j) + ' ' + t.slice(j + 1); return; }
      seenText = true;
    }
  });
})();

// Homepage cards rise in as they scroll into view. Cards side by side start a beat apart.
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('rv')) return;
  window.__rv = 1;
  var cards = [].slice.call(document.querySelectorAll('#work .fr'));
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var c = e.target, i = cards.indexOf(c), prev = cards[i - 1];
      var beside = prev && Math.abs(prev.offsetTop - c.offsetTop) < 4;
      c.style.setProperty('--d', beside ? '.14s' : '0s');
      c.classList.add('in');
      io.unobserve(c);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  cards.forEach(function (c) { io.observe(c); });
})();
