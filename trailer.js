/* Calendario: scelta dell'edizione, mese intero con il giorno di aula e trailer scritto.
   I testi arrivano da temi.js attraverso genera-sito.js. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var scena = $('#palco .scena'); if (!scena) return;
  var MESI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'], GIORNI = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  var FORMA = 'M48 552 302 98C322 62 345 53 356 53 395 53 412 100 402 222 410 218 417 217 422 217 447 219 461 250 461 300 461 385 440 465 399 552H324L443 325C461 290 447 238 432 238 427 238 421 243 416 252L256 552H186L392 172C410 130 392 79 377 79 371 79 366 84 361 92L112 552Z';
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.16,1,.3,1)';
  var righe = $$('.edizioni [data-data]'), o = new Date(), oggi = new Date(o.getFullYear(), o.getMonth(), o.getDate()), ora = -1;
  var prima = $('.nav-m .prima'), dopo = $('.nav-m .dopo');

  function el(tag, cl, testo, padre) { var e = document.createElement(tag); if (cl) e.className = cl; if (testo) e.textContent = testo; padre.appendChild(e); return e; }
  function muovi(e, da, ritardo, durata) { if (!fermo) e.animate([da, { transform: 'none', opacity: 1, clipPath: 'inset(-20%)' }], { duration: durata || 700, delay: ritardo || 0, easing: EASE, fill: 'backwards' }); }
  function giorno(li) { var p = li.dataset.data.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function tra(d) { return Math.round((d - oggi) / 864e5); }

  function scegli(n) {
    var indietro = n < ora, li = righe[n], b = $('button', li), d = giorno(li), t = tra(d), T = JSON.parse(b.dataset.testi), tema = b.dataset.tema, m = MESI[d.getMonth()], min = m.toLowerCase(); ora = n;
    righe.forEach(function (x, i) { $('button', x).setAttribute('aria-pressed', i === n); });
    prima.disabled = n === 0; dopo.disabled = n === righe.length - 1;

    // Locandina
    scena.textContent = '';
    var l = el('div', 'lamina', '', scena), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '40 45 430 507'); s.setAttribute('class', 'forma'); s.setAttribute('preserveAspectRatio', 'xMaxYMax meet'); p.setAttribute('d', FORMA); s.appendChild(p); l.appendChild(s);
    muovi(s, { clipPath: 'inset(100% 0 0 0)' }, 100, 1100);
    muovi(el('p', 's-num', String(d.getDate()), scena), { transform: 'translateY(40%)', opacity: 0 }); muovi(el('p', 's-mese', m + ' 2027', scena), { transform: 'translateX(-20%)', opacity: 0 }, 120);
    var tit = el('p', 's-tit', '', scena);
    (T[1] || 'Una giornata per chi guida le persone in azienda').split(' ').forEach(function (w, i) { if (i) tit.appendChild(document.createTextNode(' ')); muovi(el('i', '', w, el('span', '', '', tit)), { transform: 'translateY(110%)' }, 250 + i * 55, 650); });

    // Mese intero
    var g = $('.giorni'), y = d.getFullYear(), k = d.getMonth(), vuoti = (new Date(y, k, 1).getDay() + 6) % 7, quanti = new Date(y, k + 1, 0).getDate(), aula;
    g.textContent = ''; $('.nav-m b').textContent = m + ' ' + y;
    for (var i = 0; i < vuoti; i++) el('span', '', '', g);
    for (i = 1; i <= quanti; i++) { var c = el('span', '', String(i), g), w = (vuoti + i - 1) % 7; if (w > 4) c.className = 'fest'; if (+new Date(y, k, i) === +oggi) c.classList.add('oggi'); if (i === d.getDate()) { c.classList.add('aula'); aula = c; } }
    muovi(g, { transform: 'translateX(' + (indietro ? '-' : '') + '26px)', opacity: 0 }, 0, 550); muovi(aula, { transform: 'scale(.2)', opacity: 0 }, 260, 750);

    // Trailer scritto
    $('.quando').textContent = GIORNI[d.getDay()] + ' ' + d.getDate() + ' ' + min + ', ' + (t > 1 ? 'tra ' + t + ' giorni' : t === 1 ? 'domani' : t === 0 ? 'oggi' : 'già svolta');
    $('.titolo').textContent = tema || 'Edizione di ' + min; $('.racconto').textContent = T[2];
    $$('.dett dd').forEach(function (x, i) { x.textContent = T[3 + i]; muovi(x.parentNode, { transform: 'translateY(14px)', opacity: 0 }, 180 + i * 90, 600); });
    muovi($('.titolo'), { transform: 'translateY(14px)', opacity: 0 }, 60); muovi($('.racconto'), { transform: 'translateY(14px)', opacity: 0 }, 120);
    $('.partecipa').hidden = t < 0; $('.partecipa').href = 'index.html?data=' + li.dataset.data + '#contatti'; $('.ics').href = 'date/' + li.dataset.data + '.ics';
  }
  prima.addEventListener('click', function () { if (ora > 0) scegli(ora - 1); }); dopo.addEventListener('click', function () { if (ora < righe.length - 1) scegli(ora + 1); });
  righe.forEach(function (li, i) { $('button', li).addEventListener('click', function () { scegli(i); if (innerWidth <= 1060) $('.vista').scrollIntoView({ block: 'start' }); }); });
  var pros = -1, h = document.getElementById(location.hash.slice(1)), n = righe.indexOf(h);
  righe.forEach(function (li, i) { var t = tra(giorno(li)); if (t < 0) li.classList.add('passata'); else if (pros < 0) pros = i; });
  if (pros >= 0) $('em', righe[pros]).textContent = 'La prossima';
  scegli(n >= 0 ? n : pros >= 0 ? pros : righe.length - 1);
  if (n >= 0) requestAnimationFrame(function () { scrollTo({ top: 0, behavior: 'instant' }); });
})();
