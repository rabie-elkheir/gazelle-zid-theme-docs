(function () {
  // mobile menu
  var btn = document.querySelector('.menu-btn'), side = document.getElementById('side');
  if (btn) btn.addEventListener('click', function () {
    var open = side.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  var cur = side && side.querySelector('[aria-current]');
  if (cur) cur.scrollIntoView({ block: 'center' });

  // search
  var input = document.querySelector('.search input'), list = document.querySelector('.results');
  var idx = window.GZ_INDEX || [], root = window.GZ_ROOT || '';
  var norm = function (s) { return (s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); };
  var escH = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var active = -1;
  function snippet(text, q) {
    var n = norm(text), i = n.indexOf(q);
    if (i < 0) return escH(text.slice(0, 110)) + '…';
    var s = Math.max(0, i - 50), part = text.slice(s, i + q.length + 70);
    var j = norm(part).indexOf(q);
    return (s ? '…' : '') + escH(part.slice(0, j)) + '<mark>' + escH(part.slice(j, j + q.length)) + '</mark>' + escH(part.slice(j + q.length)) + '…';
  }
  function run() {
    var q = norm(input.value.trim());
    active = -1;
    if (q.length < 2) { list.hidden = true; list.innerHTML = ''; return; }
    var res = [];
    idx.forEach(function (p) {
      var score = 0, t = norm(p.t), h = norm(p.h.join(' ')), x = norm(p.x);
      if (t.indexOf(q) >= 0) score += 10;
      if (h.indexOf(q) >= 0) score += 5;
      if (x.indexOf(q) >= 0) score += 1;
      if (score) res.push({ p: p, s: score });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    list.innerHTML = res.length ? res.slice(0, 8).map(function (r) {
      return '<li><a href="' + root + r.p.u + '"><b>' + escH(r.p.t) + '</b><small>' + snippet(r.p.x, q) + '</small></a></li>';
    }).join('') : '<li class="empty">' + (window.GZ_NORES || '') + '</li>';
    list.hidden = false;
  }
  if (input) {
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      var links = list.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!links.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach(function (a, i) { a.classList.toggle('active', i === active); });
      } else if (e.key === 'Enter' && links.length) {
        location.href = links[Math.max(active, 0)].href;
      } else if (e.key === 'Escape') { list.hidden = true; input.blur(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.search')) list.hidden = true; });
  }

  // lightbox
  var lb = document.querySelector('.lightbox'), lbImg = lb && lb.querySelector('img');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.zoom');
    if (a) { e.preventDefault(); lbImg.src = a.getAttribute('href'); lbImg.alt = (a.querySelector('img') || {}).alt || ''; lb.hidden = false; return; }
    if (lb && !lb.hidden && e.target.closest('.lightbox')) lb.hidden = true;
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb) lb.hidden = true; });

  // table of contents highlight
  var tocLinks = [].slice.call(document.querySelectorAll('.toc a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[decodeURIComponent(a.hash.slice(1))] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          tocLinks.forEach(function (a) { a.classList.remove('on'); });
          map[en.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
  }
})();
