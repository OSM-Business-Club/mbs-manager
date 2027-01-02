/* START-UP: accende le luci una alla volta, poi la pista parte e si riferma nello stesso punto.
   Le luci da accendere hanno la classe "accesa" già nella pagina: senza animazioni o senza JavaScript si vede subito il risultato.
   File unico per il sito e per l'Area clienti: se si cambia qui, copiarlo anche in Portale/area-titolari. */
var Partenza = (function () {
  var GIRO = 60, DURATA = 5200, fermo = matchMedia('(prefers-reduced-motion: reduce)');
  function avvia(box) {
    var cv = box.querySelector('canvas'), cx = cv && cv.getContext('2d'); if (!cx || box._pista) return; box._pista = true;
    var luci = [].slice.call(box.querySelectorAll('.luce')), da = luci.filter(function (l) { return l.classList.contains('accesa'); }), quadro = box.querySelector('.quadro');
    var L = 0, A = 0, O = 0, D = 1, pos = [], forza = luci.map(function (l) { return da.indexOf(l) >= 0 ? 1 : 0; }), meta = forza.slice();
    var s = 0, vel = 0, via = 0, vista = false, giro = 0, mira = 0, punta = 0, ultimo = 0, fatto = fermo.matches || !da.length;
    // luci a bordo pista: sempre le stesse, così la scena si riferma identica
    var bordo = [], k = 7; function caso() { k = (k * 16807) % 2147483647; return k / 2147483647; }
    for (var i = 0; i < 74; i++) { var lato = i % 2 ? 1 : -1; bordo.push({ x: lato * (1.16 + caso() * 1.9), y: caso() < .45 ? caso() * .5 : 0, z: caso() * GIRO, c: ['91,141,255', '226,96,159', '213,220,238'][i % 3] }); }
    if (!fatto) { da.forEach(function (l) { l.classList.remove('accesa'); }); forza = forza.map(function () { return 0; }); meta = forza.slice(); }

    function misura() {
      var r = box.getBoundingClientRect(), q = quadro.getBoundingClientRect(); D = Math.min(1.5, devicePixelRatio || 1); L = r.width; A = r.height; O = q.bottom - r.top - q.height * .3;
      cv.width = Math.round(L * D); cv.height = Math.round(A * D);
      pos = luci.map(function (l) { var b = l.getBoundingClientRect(); return { x: b.left + b.width / 2 - r.left, l: b.width, c: l.closest('li').dataset.m === '1' ? '91,141,255' : '226,96,159' }; });
    }
    function px(x, z) { return L / 2 + punta * (1 - 1 / z) + x * Math.max(L * .5, 300) / z; }
    function py(y, z) { return O + (A - O) * (1 - y) / z; }
    function quad(x1, x2, z1, z2) { cx.beginPath(); cx.moveTo(px(x1, z1), py(0, z1)); cx.lineTo(px(x2, z1), py(0, z1)); cx.lineTo(px(x2, z2), py(0, z2)); cx.lineTo(px(x1, z2), py(0, z2)); cx.fill(); }
    function strisce(passo, pieno, f) { for (var z = passo - (s % passo) - passo; z < 34; z += passo) { var a = Math.max(.82, z + .82), b = z + .82 + pieno; if (b > a) f(a, b, Math.round((z + s) / passo)); } }
    function dipingi() {
      cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, L, A);
      var g = cx.createLinearGradient(0, O, 0, A); g.addColorStop(0, '#0d1c47'); g.addColorStop(.35, '#091536'); g.addColorStop(1, 'rgba(5,24,66,0)'); cx.fillStyle = g; cx.fillRect(0, O, L, A - O);
      g = cx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(91,141,255,0)'); g.addColorStop(.35, 'rgba(91,141,255,.75)'); g.addColorStop(.65, 'rgba(226,96,159,.75)'); g.addColorStop(1, 'rgba(226,96,159,0)'); cx.fillStyle = g; cx.fillRect(0, O, L, 1.5);
      // riflesso di ogni luce sull'asfalto
      cx.globalCompositeOperation = 'lighter';
      pos.forEach(function (p, i) { if (forza[i] < .01) return; var h = (A - O) * .95, w = p.l * .62; cx.save(); cx.translate(p.x, O); cx.scale(w / h, 1); var r = cx.createRadialGradient(0, 0, 0, 0, 0, h); r.addColorStop(0, 'rgba(' + p.c + ',' + .55 * forza[i] + ')'); r.addColorStop(.5, 'rgba(' + p.c + ',' + .16 * forza[i] + ')'); r.addColorStop(1, 'rgba(' + p.c + ',0)'); cx.fillStyle = r; cx.fillRect(-h, 0, h * 2, h); cx.restore(); });
      cx.globalCompositeOperation = 'source-over';
      // cordoli, linea di mezzeria e piazzole
      strisce(1.1, .55, function (a, b) { cx.fillStyle = 'rgba(226,96,159,' + Math.min(.95, 2.6 / a) + ')'; quad(-1.07, -1, a, b); quad(1, 1.07, a, b); });
      strisce(1.1, 1.1, function (a, b) { cx.fillStyle = 'rgba(255,255,255,' + Math.min(.16, .3 / a) + ')'; quad(-1.07, -1, a, b); quad(1, 1.07, a, b); });
      strisce(1.5, .7, function (a, b) { cx.fillStyle = 'rgba(255,255,255,' + Math.min(.6, 1.1 / a) + ')'; quad(-.012, .012, a, b); });
      var z = 1.62 - (s % GIRO); [z, z + GIRO].forEach(function (z) { if (z < .8 || z > 30) return; cx.fillStyle = 'rgba(255,255,255,' + Math.min(.85, 1.5 / z) + ')'; [-1, 1].forEach(function (v) { quad(v * .14, v * .86, z, z + .07); if (z > 1.2) { var r = L < 600 ? .1 : .28; quad(v * .14, v * .165, z - r, z); quad(v * .835, v * .86, z - r, z); } }); });
      // luci a bordo pista, allungate dalla velocità
      cx.lineCap = 'round';
      bordo.forEach(function (o) { var z = ((o.z - s) % GIRO + GIRO) % GIRO + .7, f = z + .05 + vel * 1.5; if (z > 30) return; cx.strokeStyle = 'rgba(' + o.c + ',' + Math.min(.9, 2.2 / z) * (.35 + .65 * Math.min(1, vel * 3)) + ')'; cx.lineWidth = Math.min(4.5, 5 / z); cx.beginPath(); cx.moveTo(px(o.x, z), py(o.y, z)); cx.lineTo(px(o.x, f), py(o.y, f)); cx.stroke(); });
    }
    function passo(t) {
      giro = 0; if (!vista || !box.isConnected) return; var dt = Math.min(50, t - (ultimo || t)); ultimo = t; var muove = false;
      if (via) { var q = Math.min(1, (t - via) / DURATA), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2, n = e * GIRO; vel = dt ? vel + (Math.abs(n - s) / dt * 30 - vel) * .3 : vel; s = n; if (q >= 1) { via = 0; s = 0; vel = 0; } muove = true; }
      forza.forEach(function (f, i) { var d = meta[i] - f; if (Math.abs(d) > .004) { forza[i] = f + d * Math.min(1, dt / (d > 0 ? 45 : 160)); muove = true; } else forza[i] = meta[i]; });
      if (Math.abs(mira - punta) > .3) { punta += (mira - punta) * .08; muove = true; }
      dipingi(); if (muove) chiedi(); else ultimo = 0;
    }
    function chiedi() { if (!giro) giro = requestAnimationFrame(passo); }
    function luce(l, si) { l.classList.toggle('accesa', si); meta[luci.indexOf(l)] = si ? 1 : 0; chiedi(); }
    function sequenza() {
      if (fatto) return; fatto = true; var P = 560;
      da.forEach(function (l, i) { setTimeout(function () { luce(l, true); }, 250 + i * P); });
      var fine = 250 + da.length * P + 350; if (da.length < luci.length) return; // parte solo quando sono accese tutte e cinque
      setTimeout(function () { da.forEach(function (l) { luce(l, false); }); via = performance.now(); chiedi(); }, fine);
      setTimeout(function () { da.forEach(function (l) { luce(l, true); }); }, fine + 700);
    }
    new IntersectionObserver(function (v) { vista = v[v.length - 1].isIntersecting; if (vista) { ultimo = 0; chiedi(); } }).observe(box);
    new IntersectionObserver(function (v, o) { if (v[v.length - 1].isIntersecting) { o.disconnect(); sequenza(); } }, { threshold: .9 }).observe(box.querySelector('.luci'));
    new ResizeObserver(function () { misura(); dipingi(); }).observe(box);
    if (!fermo.matches && matchMedia('(hover:hover)').matches) box.parentNode.addEventListener('pointermove', function (e) { mira = (.5 - e.clientX / innerWidth) * 90; chiedi(); });
    misura(); dipingi();
  }
  return { avvia: avvia, tutte: function (r) { [].forEach.call((r || document).querySelectorAll('.pista'), avvia); } };
})();
