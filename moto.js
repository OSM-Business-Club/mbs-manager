(function () {
  if (!document.documentElement.classList.contains('moto')) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // Comparse mentre si scorre
  var oss = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); oss.unobserve(e.target); } }); }, { rootMargin: '0px 0px -9% 0px' });
  var oss2 = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); oss2.unobserve(e.target); } }); }, { threshold: .45 });
  function vedi(sel, cl) { $$(sel).forEach(function (e) { e.classList.add('vedi'); if (cl) e.classList.add(cl); e.style.setProperty('--i', Array.prototype.indexOf.call(e.parentNode.children, e) % 6); oss.observe(e); }); }
  vedi('.righe>*, .porte>a, .info .wrap>div, .griglia article, .nastro li, .capita li, .bat, .corsia, .titolare li, details, #modulo, .righe-art li, .ck-misura li, .breve-mbs dl>div, .parole-b li, .team li:not(.grande)');
  vedi('.in-aula li, .grande', 'taglia');
  $$('.carta, .salita').forEach(function (e) { oss2.observe(e); });
  // chi arriva con un collegamento diretto (es. #contatti) vede subito la sezione
  if (location.hash.length > 1) { var arrivo = document.getElementById(location.hash.slice(1)); if (arrivo) $$('.vedi', arrivo).forEach(function (e) { e.classList.add('visto'); }); }

  // Scorrimento: filo in alto, carte del percorso, parole
  var filo = document.createElement('i'); filo.className = 'filo'; $('.testa').appendChild(filo);
  var corsa = $('.corsa>div'), chiesto = false, carte = $$('.carta');
  // dove si ferma ogni carta: sotto la testata, oppure più in su se la finestra è bassa, così si legge tutta prima che arrivi la successiva
  function ferma() {
    var alta = document.documentElement.clientHeight, bassa = alta < 700, t = $('.testa').offsetHeight;
    carte.forEach(function (c, i) { var su = bassa ? t + 10 + i * 8 : t + 24 + i * 14; c.style.setProperty('--fermo', Math.min(su, alta - c.offsetHeight - 12) + 'px'); });
  }
  function disegna() {
    chiesto = false;
    var h = document.documentElement; filo.style.transform = 'scaleX(' + (h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)) + ')';
    // ogni carta arretra mentre la successiva le sale sopra
    var pos = carte.map(function (c) { return c.getBoundingClientRect().top; });
    carte.forEach(function (c, i) { if (i < carte.length - 1) c.style.setProperty('--p', lim(1 - (pos[i + 1] - pos[i] - 24) / c.offsetHeight, 0, 1).toFixed(3)); });
    if (corsa) { var c = corsa.parentNode.getBoundingClientRect(); if (c.bottom > -50 && c.top < innerHeight + 50) corsa.style.transform = 'translateX(' + (-(innerHeight - c.top) * .85) + 'px)'; }
  }
  function chiedi() { if (!chiesto) { chiesto = true; requestAnimationFrame(disegna); } }
  addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', function () { ferma(); chiedi(); }); addEventListener('load', function () { ferma(); chiedi(); }); if (document.fonts) document.fonts.ready.then(ferma); ferma(); disegna();

  // Luce sulle carte
  $$('.griglia article').forEach(function (a) { a.addEventListener('pointermove', function (e) { var r = a.getBoundingClientRect(); a.style.setProperty('--x', e.clientX - r.left + 'px'); a.style.setProperty('--y', e.clientY - r.top + 'px'); }); });

  // Titolo: scorre tre versioni una volta sola e si ferma su quella completa
  var gira = $('.gira');
  if (gira) {
    var parole = ['un reparto', 'una squadra', gira.textContent], n = 0; gira.textContent = parole[0];
    var cambia = function () { gira.className = 'gira esce'; setTimeout(function () { gira.textContent = parole[++n]; gira.className = 'gira arriva'; void gira.offsetWidth; gira.className = 'gira dentro'; if (n < parole.length - 1) setTimeout(cambia, 1500); }, 330); };
    setTimeout(cambia, 1700);
  }

  // Tratti che schizzano quando si sceglie un'area
  function schizza(x, y, quanti) {
    for (var i = 0; i < quanti; i++) (function () {
      var s = document.createElement('i'); s.className = 'scintilla'; s.style.background = ['#b3458c', '#08235b', '#f3b9dc'][i % 3]; document.body.appendChild(s);
      var a = Math.random() * 6.283, d = 50 + Math.random() * 110, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      s.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) rotate(29deg) scale(1)', opacity: 1 }, { transform: 'translate(' + (x + dx) + 'px,' + (y + dy + 30) + 'px) rotate(29deg) scale(.3)', opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = function () { s.remove(); };
    })();
  }
  $$('.aree button').forEach(function (b) { b.addEventListener('click', function (e) { if (b.getAttribute('aria-pressed') === 'true' && e.clientX) schizza(e.clientX, e.clientY, 10); }); });

  // Apertura: il segno del logo si compone da tanti tratti bianchi e reagisce al puntatore
  var hero = $('.hero'), cv = hero && $('canvas', hero), cx = cv && cv.getContext('2d'); if (!cx) return;
  var P = [], L, A, topo = { x: -9999, y: -9999 }, visibile = true, avvio = 0, giro = 0, d = new Path2D($('.segno path', hero).getAttribute('d'));
  var prova = document.createElement('canvas').getContext('2d');
  var ux = Math.sin(.51), uy = -Math.cos(.51);                      // direzione della salita, come nel logo
  function prepara() {
    var r = hero.getBoundingClientRect(); if (r.width === L && r.height === A) return;
    L = r.width; A = r.height;
    var dpr = Math.min(2, devicePixelRatio || 1); cv.width = L * dpr; cv.height = A * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var stretto = L <= 860, box = $('.segno', hero), by = stretto ? box.offsetTop : 0, bh = stretto ? box.offsetHeight : A;
    var sc = bh * .97 / 507, ox = (stretto ? L * .52 - 215 * sc : Math.min(L - 445 * sc, L * .66)) - 40 * sc, oy = by + bh - 552 * sc;
    var gx = stretto ? 4.8 : 8.5, gy = stretto ? 7 : 12, vecchi = P; P = [];
    for (var y = 46; y < 552; y += gy / sc) for (var x = 40; x < 470; x += gx / sc) {
      if (!prova.isPointInPath(d, x, y)) continue;
      var tx = ox + x * sc, ty = oy + y * sc, v = vecchi[P.length], lon = 200 + Math.random() * A * 1.2;
      P.push({ tx: tx, ty: ty, x: v ? v.x : tx - ux * lon - Math.random() * L * .35, y: v ? v.y : ty - uy * lon, vx: 0, vy: 0, r: (552 - y) / 552 * .7 + Math.random() * .35, l: (stretto ? 3.4 : 6) + Math.random() * (stretto ? 1.6 : 3) });
    }
    cx.lineCap = 'round'; cx.strokeStyle = '#fff'; cx.lineWidth = stretto ? 2.8 : 4.8;
  }
  function passoTela(t) {
    giro = 0; if (!visibile) return;
    if (!avvio) avvio = t; var s = (t - avvio) / 1000;
    cx.clearRect(0, 0, L, A); cx.beginPath();
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; if (s < p.r * .9) continue;
      var onda = Math.sin(t / 900 + p.tx * .012 - p.ty * .009) * 2.6;
      var ax = (p.tx + ux * onda - p.x) * .035, ay = (p.ty + uy * onda - p.y) * .035, dx = p.x - topo.x, dy = p.y - topo.y, q = dx * dx + dy * dy;
      if (q < 15000) { var f = (1 - q / 15000) * 3.1 / (Math.sqrt(q) + 1); ax += dx * f; ay += dy * f; }
      p.vx = (p.vx + ax) * .84; p.vy = (p.vy + ay) * .84; p.x += p.vx; p.y += p.vy;
      var l = p.l + Math.min(16, Math.abs(p.vx) + Math.abs(p.vy)); cx.moveTo(p.x - ux * l * .5, p.y - uy * l * .5); cx.lineTo(p.x + ux * l * .5, p.y + uy * l * .5);
    }
    cx.stroke(); giro = requestAnimationFrame(passoTela);
  }
  prepara(); hero.classList.add('vivo'); giro = requestAnimationFrame(passoTela);
  new ResizeObserver(prepara).observe(hero);
  new IntersectionObserver(function (e) { visibile = e[0].isIntersecting; if (visibile && !giro) giro = requestAnimationFrame(passoTela); }).observe(hero);
  hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); topo.x = e.clientX - r.left; topo.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', function () { topo.x = topo.y = -9999; });
})();
