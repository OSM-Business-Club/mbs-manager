/* =====================================================================
   COOKIE: banner, preferenze e blocco della mappa (dai siti OSM Business Club).
   - Finché il visitatore non accetta, Google Maps non viene contattato.
   - La scelta resta salvata sul suo dispositivo per 6 mesi, poi viene richiesta.
   - Se si aggiunge un nuovo servizio esterno: aggiungere la categoria in CATEGORIE,
     aggiornare la pagina privacy (genera-sito.js) e aumentare VERSIONE, così la scelta viene richiesta a tutti.
   ===================================================================== */
(function () {
  var CHIAVE = 'mbsm-cookie', VERSIONE = 1, DURATA = 182 * 864e5, PAGINA = 'privacy.html#cookie';
  var CATEGORIE = {
    mappe: { nome: 'Mappe', testo: 'La mappa della sede, fornita da Google.' }
  };
  var chiavi = Object.keys(CATEGORIE), attese = [], usate = {}, banner, finestra;

  function vuoto() { var s = { v: VERSIONE, data: 0, scelto: false }; chiavi.forEach(function (k) { s[k] = false; }); return s; }
  function leggi() {
    try {
      var s = JSON.parse(localStorage.getItem(CHIAVE) || 'null');
      if (s && s.v === VERSIONE && Date.now() - s.data < DURATA) return s;
    } catch (e) {}
    return vuoto();
  }
  var stato = leggi();
  function salva() { stato.data = Date.now(); try { localStorage.setItem(CHIAVE, JSON.stringify(stato)); } catch (e) {} }
  function puo(k) { return stato[k] === true; }

  function applica() {
    attese = attese.filter(function (a) { if (!puo(a.k)) return true; usate[a.k] = true; a.fn(); return false; });
    if (banner) banner.hidden = stato.scelto;
  }
  function scegli(valori) {
    var tolto = chiavi.some(function (k) { return usate[k] && !valori[k]; });
    chiavi.forEach(function (k) { stato[k] = !!valori[k]; });
    stato.scelto = true; salva(); applica();
    if (tolto) location.reload();   /* consenso ritirato: si ricarica per togliere la mappa già aperta */
  }
  function tutte(si) { var v = {}; chiavi.forEach(function (k) { v[k] = si; }); return v; }
  /* consenso dato da un singolo video o da una singola mappa: vale solo per quella categoria */
  function consenti(k) { stato[k] = true; salva(); applica(); }
  function quando(k, fn) { attese.push({ k: k, fn: fn }); applica(); }

  function crea(tag, classe, html) { var e = document.createElement(tag); if (classe) e.className = classe; if (html) e.innerHTML = html; return e; }
  function apri(f) { document.body.appendChild(f); f.showModal(); }

  /* al posto della mappa: spiegazione e pulsante */
  function mappa(box, fn) {
    if (puo('mappe')) { usate.mappe = true; fn(); return; }
    var b = crea('div', 'ck-blocco', '<p>La mappa è di Google, che riceve il tuo indirizzo IP e può usare cookie.</p><button type="button" class="ck-tasto">Mostra la mappa</button>');
    b.querySelector('button').addEventListener('click', function () { consenti('mappe'); });
    box.appendChild(b);
    quando('mappe', function () { b.remove(); fn(); });
  }

  function preferenze() {
    if (finestra) finestra.remove();
    finestra = crea('dialog', 'ck-finestra', '<button type="button" class="ck-x" aria-label="Chiudi senza cambiare">&times;</button><h2 id="ck-pref-t">Preferenze cookie</h2><p>Scegli cosa attivare. Puoi cambiare idea quando vuoi da "Preferenze cookie", in fondo a ogni pagina.</p>' +
      '<div class="ck-voce" style="cursor:default"><strong>Necessari</strong><span>Ricordano questa scelta e fanno funzionare il sito.</span><em>Sempre attivi</em></div>' +
      chiavi.map(function (k) { return '<label class="ck-voce"><strong>' + CATEGORIE[k].nome + '</strong><span>' + CATEGORIE[k].testo + '</span><input type="checkbox" data-k="' + k + '"' + (puo(k) ? ' checked' : '') + '></label>'; }).join('') +
      '<div class="ck-tasti"><button type="button" class="ck-tasto" data-no>Rifiuta tutti</button><button type="button" class="ck-tasto" data-si>Accetta tutti</button><button type="button" class="ck-tasto chiaro largo" data-salva>Salva le mie scelte</button></div>');
    finestra.setAttribute('aria-labelledby', 'ck-pref-t');
    finestra.addEventListener('click', function (e) {
      if (e.target.closest('.ck-x')) { finestra.close(); return; }
      var v = e.target.closest('[data-no]') ? tutte(false) : e.target.closest('[data-si]') ? tutte(true) : null;
      if (e.target.closest('[data-salva]')) { v = {}; finestra.querySelectorAll('[data-k]').forEach(function (c) { v[c.getAttribute('data-k')] = c.checked; }); }
      if (v) { finestra.close(); scegli(v); }
    });
    apri(finestra);
  }

  window.OSMCookie = { puo: puo, mappa: mappa, preferenze: preferenze };

  function avvia() {
    banner = crea('section', 'ck-banner', '<button type="button" class="ck-x" aria-label="Chiudi e rifiuta i cookie non necessari">&times;</button><h2>Cookie e mappa</h2>' +
      '<p>Usiamo solo strumenti tecnici necessari. Con il tuo consenso mostriamo anche la mappa di Google, che può usare cookie. Se rifiuti o chiudi con la X, il sito funziona comunque. <a href="' + PAGINA + '">Privacy e cookie</a></p>' +
      '<div class="ck-tasti"><button type="button" class="ck-tasto" data-no>Rifiuta</button><button type="button" class="ck-tasto" data-si>Accetta</button><button type="button" class="ck-tasto chiaro largo" data-pers>Personalizza</button></div>');
    banner.setAttribute('role', 'region'); banner.setAttribute('aria-label', 'Scelta sui cookie');
    banner.hidden = stato.scelto;
    banner.addEventListener('click', function (e) {
      if (e.target.closest('.ck-x, [data-no]')) scegli(tutte(false));
      else if (e.target.closest('[data-si]')) scegli(tutte(true));
      else if (e.target.closest('[data-pers]')) preferenze();
    });
    document.body.insertBefore(banner, document.body.firstChild);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-cookie-preferenze]')) { e.preventDefault(); preferenze(); } });
    /* mappe scritte nella pagina: <iframe data-mappa="indirizzo"> */
    document.querySelectorAll('iframe[data-mappa]').forEach(function (f) {
      f.hidden = true; f.style.display = 'none';
      var posto = document.createElement('div'); f.parentNode.insertBefore(posto, f);
      mappa(posto, function () { posto.remove(); f.hidden = false; f.style.display = ''; f.src = f.getAttribute('data-mappa'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
