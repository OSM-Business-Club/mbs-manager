(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var MESI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  var o = new Date(), oggi = o.getFullYear() + '-' + ('0' + (o.getMonth() + 1)).slice(-2) + '-' + ('0' + o.getDate()).slice(-2);
  var par = new URLSearchParams(location.search);

  // Menu del telefono
  var mb = $('.menu-btn');
  function menu(si) { mb.setAttribute('aria-expanded', si); document.body.classList.toggle('menu-aperto', si); $('span', mb).textContent = si ? 'Chiudi' : 'Menu'; }
  mb.addEventListener('click', function () { menu(mb.getAttribute('aria-expanded') !== 'true'); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mb.getAttribute('aria-expanded') === 'true') { menu(false); mb.focus(); } });

  // Date passate e prossima giornata
  var date = $$('[data-data]');
  date.forEach(function (x) { if (x.dataset.data < oggi) x.classList.add('passata'); });
  var prox = date.filter(function (x) { return x.dataset.data >= oggi; })[0];
  if (prox) prox.classList.add('prox');
  var fascia = $('[data-prossima]');
  if (fascia) {
    if (!prox) fascia.parentNode.hidden = true;
    else { var p = prox.dataset.data.split('-'); $('time', fascia).dateTime = prox.dataset.data; $('[data-tema-prossimo]').textContent = prox.dataset.tema ? ': ' + prox.dataset.tema : ''; $('time b', fascia).textContent = +p[2]; $('time span', fascia).textContent = MESI[p[1] - 1] + ' ' + p[0]; }
  }

  // Programma su misura
  var ps = $('.piano-studi');
  if (ps) {
    var ar = $$('.aree button', ps), ru = $$('.ruoli button', ps), scelte = function () { return ar.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }); };
    var aggiorna = function () {
      var s = scelte(), id = s.map(function (b) { return b.dataset.area; });
      $$('.foglio li[data-area]', ps).forEach(function (l) { l.hidden = id.indexOf(l.dataset.area) < 0; });
      $('.conta', ps).textContent = !s.length ? 'Scegli almeno un\'area.' : s.length === 1 ? 'Il tuo programma: un\'area' : 'Il tuo programma: ' + s.length + ' aree';
      $('.fondo-ps', ps).hidden = !s.length;
      ru.forEach(function (r) { r.setAttribute('aria-pressed', r.dataset.aree.split('|').sort().join() === id.slice().sort().join()); });
    };
    ar.forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); aggiorna(); }); });
    ru.forEach(function (r) { r.addEventListener('click', function () { var l = r.dataset.aree.split('|'); ar.forEach(function (b) { b.setAttribute('aria-pressed', l.indexOf(b.dataset.area) >= 0); }); aggiorna(); }); });
    $('#chiedi').addEventListener('click', function () { $('#msg').value = 'Vorrei un programma su: ' + scelte().map(function (b) { return b.textContent; }).join(', ') + '.'; });
    // arrivo dal check-up: aree già scelte
    var pg = (par.get('programma') || '').split(',').filter(function (x) { return ar.some(function (b) { return b.dataset.area === x; }); });
    if (pg.length) ar.forEach(function (b) { b.setAttribute('aria-pressed', pg.indexOf(b.dataset.area) >= 0); });
    aggiorna();
  }

  // Un mese, chi fa che cosa
  $$('.chi-fa button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.chi-fa button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      $$('.corsia').forEach(function (c) { c.classList.toggle('scelta', c.dataset.chi === b.dataset.chi); });
    });
  });

  // Blog: filtro per argomento
  $$('.filtri button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filtro, n = 0; $$('.filtri button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
$('.primo').hidden = !!f; 
      $$('#articoli .righe-art li').forEach(function (x) { if (f) x.hidden = x.dataset.area !== f; else x.hidden = x.classList.contains('doppio'); if (!x.hidden) n++; });
      $('.conta-art').textContent = f ? f + ': ' + (n === 1 ? '1 articolo' : n + ' articoli') : '';
    });
  });

  // Modulo contatti
  var f = $('#modulo'); if (!f) return;
  var CHIAVE = 'a3fa3367-8427-4e0c-8e6a-5fdefbdc670d', es = $('.esito', f), btn = $('button[type=submit]', f), testo = btn.textContent;
  if (par.get('chi') === 'titolare') f.elements['Chi sei'].value = 'Sono il titolare';
  var pd = /^2027-\d\d-\d\d$/.test(par.get('data') || '') && par.get('data').split('-');
  if (pd) $('#msg').value = 'Vorrei partecipare alla giornata del ' + (+pd[2]) + ' ' + MESI[pd[1] - 1].toLowerCase() + '.';
  var AREE = { organizzazione: 'organizzazione', tempo: 'gestione del tempo', delega: 'delega', team: 'relazioni con il team', comunicazione: 'comunicazione', controllo: 'controllo di gestione', titolare: 'rapporto con il titolare', hr: 'HR e selezione', vendite: 'vendite', marketing: 'marketing' };
  var ac = (par.get('checkup') || '').split(',').filter(function (x) { return Object.prototype.hasOwnProperty.call(AREE, x); }).map(function (x) { return AREE[x]; });
  if (ac.length) $('#msg').value = 'Ho fatto il check-up e vorrei lavorare su: ' + ac.join(', ') + '.';
  function dici(cl, t, c) { es.className = 'esito ' + cl; es.textContent = t; $$('[aria-invalid]', f).forEach(function (x) { x.removeAttribute('aria-invalid'); }); if (c) { c.setAttribute('aria-invalid', 'true'); c.focus(); } }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (btn.disabled) return;
    var vuoto = $$('[required]', f).filter(function (c) { return c.type === 'checkbox' ? !c.checked : !c.value.trim(); })[0];
    if (vuoto) return dici('no', vuoto.type === 'checkbox' ? "Per inviare conferma di aver letto l\'informativa privacy." : 'Compila il campo «' + $('label[for=' + vuoto.id + ']', f).textContent + '».', vuoto);
    if (!$('#email').checkValidity()) return dici('no', 'Controlla l\'email: sembra incompleta.', $('#email'));
    if ($('#tel').value.replace(/\D/g, '').length < 6) return dici('no', 'Controlla il telefono: sembra incompleto.', $('#tel'));
    var d = { access_key: CHIAVE, from_name: 'Sito MBS Manager' };
    new FormData(f).forEach(function (v, k) { if (String(v).trim()) d[k] = String(v).trim(); });
    if (d.botcheck) return;
    d.subject = 'MBS Manager, nuovo contatto: ' + d.Nome + ' ' + d.Cognome + ' (' + d.Area + ')';
    btn.disabled = true; btn.textContent = 'Invio in corso…';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); }).then(function (r) { if (String(r.success) !== 'true') throw 0; f.reset(); dici('si', 'Richiesta ricevuta. Ti richiamiamo noi.'); })
      .catch(function () { dici('no', 'Invio non riuscito. Riprova tra poco oppure scrivici via email.'); })
      .then(function () { btn.disabled = false; btn.textContent = testo; });
  });
})();
