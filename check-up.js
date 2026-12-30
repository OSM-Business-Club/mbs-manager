/* Check-up del manager: una domanda per volta. Tutto resta nel browser (sessionStorage, fino alla chiusura della scheda). */
(function () {
  var box = document.getElementById('checkup'); if (!box) return;
  var $ = function (s, r) { return (r || box).querySelector(s); };
  var AREE = JSON.parse(document.getElementById('dati-checkup').textContent), CHIAVE = 'mbsm-checkup', fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FREQ = ['Mai', 'Raramente', 'A volte', 'Spesso', 'Sempre'], RUOLI = ['Sono responsabile di un reparto', 'Sono direttore o seguo più reparti', 'Sto per diventare responsabile', 'Sono il titolare e penso a un mio manager'];
  var st = { i: 0, r: {}, extra: [] }, passi = [], bloccato = false;
  var inizio = $('.ck-inizio'), dom = $('.ck-domanda'), esito = $('.ck-esito'), ris = $('.ck-risposte'), avanti = $('.ck-avanti');

  function salva() { try { sessionStorage.setItem(CHIAVE, JSON.stringify(st)); } catch (e) {} }
  function el(tag, cl, testo, padre) { var e = document.createElement(tag); if (cl) e.className = cl; if (testo) e.textContent = testo; if (padre) padre.appendChild(e); return e; }
  function componi() {
    passi = [{ id: 'ruolo', area: 'Per cominciare', testo: 'Qual è la tua situazione?', risp: RUOLI.map(function (x, i) { return [x, i]; }) },
      { id: 'extra', area: 'Per cominciare', testo: 'Ti occupi anche di queste aree?', aiuto: 'Puoi sceglierne più di una, oppure continuare senza.', multi: AREE.filter(function (a) { return a.extra; }) }];
    // le domande delle varie aree si alternano: prima un giro di abitudini, poi le altre
    var att = AREE.filter(function (a) { return !a.extra || st.extra.indexOf(a.id) >= 0; });
    [0, 1, 2].forEach(function (k) { att.forEach(function (a) { var d = a.domande[k];
      passi.push({ id: a.id + k, area: a.nome, testo: d[1], sit: d[0] === 's', aiuto: d[0] === 's' ? 'Scegli quello che faresti davvero.' : 'Quanto spesso succede? Pensa all\'ultimo mese.', risp: d[0] === 's' ? d[2] : FREQ.map(function (x, i) { return [x, d[0] === 'n' ? 5 - i : i + 1]; }) }); }); });
    return att;
  }
  function mostra(verso) {
    componi(); bloccato = false; if (st.i >= passi.length) return fine();
    var p = passi[st.i], titolare = +st.r.ruolo === 3, n = st.i - 1, tot = passi.length - 2;
    inizio.hidden = true; esito.hidden = true; dom.hidden = false; box.classList.add('attivo');
    $('.ck-area').textContent = p.area; $('.ck-num').textContent = n > 0 ? 'Domanda ' + n + ' di ' + tot : 'Due domande su di te';
    $('.ck-linea i').style.transform = 'scaleX(' + Math.max(0, n - 1) / tot + ')';
    $('h2', dom).textContent = p.testo; $('.ck-aiuto').textContent = !titolare || n < 1 ? p.aiuto || '' : p.sit ? 'Scegli quello che farebbe il tuo manager.' : 'Rispondi al posto del tuo manager, pensando all\'ultimo mese.'; ris.textContent = ''; avanti.hidden = !p.multi && st.r[p.id] === undefined;
    ris.className = 'ck-risposte' + (p.multi || p.sit || p.id === 'ruolo' ? '' : ' freq');
    if (p.multi) p.multi.forEach(function (a) {
      var b = el('button', '', a.extra, ris); b.type = 'button'; b.setAttribute('aria-pressed', st.extra.indexOf(a.id) >= 0);
      b.addEventListener('click', function () { var k = st.extra.indexOf(a.id); if (k < 0) st.extra.push(a.id); else st.extra.splice(k, 1); b.setAttribute('aria-pressed', k < 0); salva(); });
    });
    else p.risp.forEach(function (x, k) {
      var b = el('button', '', x[0], ris); b.type = 'button'; b.setAttribute('aria-pressed', st.r[p.id] === k);
      b.addEventListener('click', function () { rispondi(p, k); });
    });
    if (!fermo) [$('h2', dom), $('.ck-aiuto')].concat([].slice.call(ris.children)).forEach(function (e, k) { e.animate([{ opacity: 0, transform: 'translateX(' + (verso < 0 ? -36 : 36) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
    $('h2', dom).focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) box.parentNode.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function rispondi(p, k) {
    if (bloccato) return; bloccato = true; st.r[p.id] = k;
    [].forEach.call(ris.children, function (b, i) { b.setAttribute('aria-pressed', i === k); });
    setTimeout(prosegui, fermo ? 0 : 260);
  }
  function prosegui() { st.i++; salva(); mostra(1); }
  avanti.addEventListener('click', function () { if (!bloccato) prosegui(); });
  $('.ck-indietro').addEventListener('click', function () { if (bloccato) return; if (st.i) { st.i--; salva(); mostra(-1); } else { dom.hidden = true; inizio.hidden = false; box.classList.remove('attivo'); $('[data-via]').focus(); } });
  document.addEventListener('keydown', function (e) { if (dom.hidden || e.ctrlKey || e.altKey || e.metaKey || !/^[1-5]$/.test(e.key) || document.querySelector('dialog[open]')) return; var b = ris.children[e.key - 1]; if (b) b.click(); });
  $('[data-via]').addEventListener('click', function () { mostra(1); });

  // Risultato
  function calcola() {
    return componi().map(function (a) {
      var somma = 0; [0, 1, 2].forEach(function (k) { var p = passi.filter(function (x) { return x.id === a.id + k; })[0]; somma += p.risp[st.r[p.id]][1]; });
      var v = Math.round((somma / 3 - 1) / 4 * 100); return { a: a, v: v, l: v < 45 ? 0 : v < 75 ? 1 : 2 };
    });
  }
  function insieme(v) {
    var b = function (x) { return v[x] !== undefined && v[x] < 60; }, f = [];
    if (b('delega') && b('tempo')) f.push('Delega e tempo si influenzano: finché molte cose passano da te, la tua agenda resta piena. Parti dalla delega.');
    if (b('organizzazione') && b('comunicazione')) f.push('Ruoli poco chiari e decisioni non scritte si sommano. Una riunione breve con attività, persona e data aiuta su entrambi i fronti.');
    if (b('controllo') && b('titolare')) f.push('Senza numeri condivisi, con il titolare si finisce per parlare di impressioni. Scegliete insieme tre numeri da guardare ogni mese.');
    if (b('team') && b('comunicazione')) f.push('Con le persone il dialogo va reso regolare. I colloqui individuali sono il primo passo.');
    if (v.vendite !== undefined && b('vendite') && b('controllo')) f.push('Nelle vendite i numeri contano doppio: offerte fatte e offerte chiuse ti dicono dove intervenire.');
    return f.slice(0, 2);
  }
  function fine() {
    var R = calcola(), v = {}; R.forEach(function (x) { v[x.a.id] = x.v; });
    var ord = R.slice().sort(function (x, y) { return x.v - y.v; }), media = Math.round(R.reduce(function (s, x) { return s + x.v; }, 0) / R.length);
    var prio = ord.filter(function (x) { return x.l < 2; }).slice(0, 3), forti = ord.slice().reverse().filter(function (x) { return x.v >= 60 && prio.indexOf(x) < 0; }).slice(0, 3);
    dom.hidden = true; inizio.hidden = true; esito.hidden = false; esito.textContent = ''; box.classList.add('attivo');
    var tit = +st.r.ruolo === 3, testa = el('div', 'es-testa', '', esito), sx = el('div', '', '', testa), h = el('h1', '', tit ? 'Il profilo del tuo manager' : 'Il tuo profilo', sx); h.tabIndex = -1;
    el('p', 'lead', media < 45 ? 'Ci sono basi da costruire, ed è il momento giusto per farlo con metodo.' : media < 75 ? 'Le basi ci sono. Alcune aree chiedono più continuità.' : 'Il quadro è solido. Il passo successivo è far crescere chi lavora con te.', sx);
    if (tit) el('p', 'nesso', 'Leggilo come se parlasse a lui o a lei. Sarebbe utile che facesse il check-up anche il tuo manager: confrontare le risposte dice molto.', sx);
    insieme(v).forEach(function (x) { el('p', 'nesso', x, sx); });
    var gr = el('ul', 'es-barre', '', testa); R.forEach(function (x, i) { var li = el('li', 'l' + x.l, '', gr); el('span', '', x.a.nome, li); el('b', '', ['Da costruire', 'In crescita', 'Solida'][x.l], li); var u = el('u', '', '', el('i', '', '', li)); u.style.width = Math.max(6, x.v) + '%'; if (!fermo) u.animate([{ width: '0%' }, { width: Math.max(6, x.v) + '%' }], { duration: 900, delay: 150 + i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
    if (prio.length) { el('h2', '', prio.length === 1 ? 'La tua priorità' : 'Le tue priorità', esito); var ol = el('ol', 'es-prio', '', esito);
      prio.forEach(function (x) { var li = el('li', '', '', ol); el('h3', '', x.a.nome, li); el('p', '', x.a.testi[x.l], li); var z = el('div', 'azione', '', li); el('b', '', 'Comincia da qui', z); el('p', '', x.a.azione, z);
        if (x.a.manuali) { el('p', 'man', 'Manuali: ' + x.a.manuali, li); var cc = el('div', 'man-cop', '', li); (x.a.copertine || []).forEach(function (c) { var im = el('img', 'cop', '', el('span', '', '', el('span', 'volume', '', cc))); im.src = 'img/manuali/' + c + '.webp'; im.alt = ''; }); } if (x.a.articolo) { var a = el('a', '', 'Leggi: ' + x.a.articolo[1], li); a.href = x.a.articolo[0]; } }); }
    if (forti.length) { el('h2', '', 'I tuoi punti forti', esito); var ul = el('ul', 'es-forti', '', esito); forti.forEach(function (x) { var li = el('li', '', '', ul); el('h3', '', x.a.nome, li); el('p', '', x.a.testi[x.l], li); }); }
    var ids = (prio.length ? prio : ord.slice(0, 3)).map(function (x) { return x.a.id; }), prog = ids.filter(function (x) { return x !== 'titolare'; });
    var az = el('div', 'azioni', '', esito), c = el('a', 'btn chiaro', 'Parlane con noi', az); c.href = 'index.html?' + (tit ? 'chi=titolare&' : '') + 'checkup=' + ids.join(',') + '#contatti';
    if (prog.length) { var g = el('a', 'btn vuoto', 'Vedi il tuo programma di studio', az); g.href = 'index.html?programma=' + prog.join(',') + '#programma'; }
    var s = el('button', 'btn vuoto', 'Salva o stampa', az); s.type = 'button'; s.addEventListener('click', function () { print(); });
    var n = el('button', 'btn vuoto', 'Rifai il check-up', az); n.type = 'button'; n.addEventListener('click', function () { st = { i: 0, r: {}, extra: [] }; salva(); mostra(1); });
    el('p', 'es-nota', 'Il risultato nasce dalle tue risposte e serve a scegliere da dove cominciare. Non è un giudizio sulla persona.', esito);
    box.parentNode.scrollIntoView({ block: 'start', behavior: 'instant' }); h.focus({ preventScroll: true });
  }
  // Si riprende da dove si era rimasti
  try { var v = JSON.parse(sessionStorage.getItem(CHIAVE)); if (v && v.r && Array.isArray(v.extra) && v.i > 0) { st = v; componi(); if (passi.slice(0, st.i).every(function (p) { return p.multi || st.r[p.id] !== undefined; })) mostra(1); else st = { i: 0, r: {}, extra: [] }; } } catch (e) { st = { i: 0, r: {}, extra: [] }; }
})();
