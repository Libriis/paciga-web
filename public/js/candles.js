/* Paciga — sviečky: zapálenie sa počíta na serveri (/api/sviecka),
   stav „moja sviečka horí" zostáva v prehliadači. Beží aj bez GSAP
   a pri prefers-reduced-motion. */
(function () {
  'use strict';

  var KEY = 'paciga-candles-v2';
  var lit = [];
  try { lit = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(lit)); } catch (e) {} }

  function svieckyText(n) {
    if (n === 1) return '1 zapálená sviečka';
    if (n >= 2 && n <= 4) return n + ' zapálené sviečky';
    return n + ' zapálených sviečok';
  }

  var CHYBA = 'Sviečku sa nepodarilo zapáliť. Skúste to prosím znova.';
  var PRIVELA = 'Sviečku sa teraz nepodarilo zapáliť. Skúste to prosím neskôr.';

  /* Sviečka horí, až keď ju server zaráta (30. 12. 2026). Predtým sa
     označila hneď a pri chybe ostala zapálená, hoci nikde uložená nebola. */
  function light(slug, onOk, onChyba) {
    fetch('/api/sviecka', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: slug })
    })
      .then(function (r) {
        if (!r.ok) throw r.status;
        return r.json();
      })
      .then(function (d) {
        if (!d || typeof d.sviecky !== 'number') throw 0;
        if (lit.indexOf(slug) === -1) { lit.push(slug); save(); }
        onOk(d.sviecky);
        /* Konverzia pre GTM až keď server sviečku zarátal (helper z konverzie.js). */
        try {
          if (window.pgUdalost) window.pgUdalost('sviecka_zapalena', { slug: slug });
          else (window.dataLayer = window.dataLayer || []).push({ event: 'sviecka_zapalena', stranka: location.pathname, slug: slug });
        } catch (e) {}
      })
      .catch(function (stav) { onChyba(stav === 429 ? PRIVELA : CHYBA); });
  }

  /* karty v Opustili nás (homepage + zoznam). Dočítané karty
     (parte-viac.js) sa napoja cez window.pgSviecky(koreň). */
  function napoj(root) {
  (root || document).querySelectorAll('.memoriam-card[data-slug]').forEach(function (card) {
    if (card.hasAttribute('data-sviecka')) return;
    card.setAttribute('data-sviecka', '');
    var slug = card.getAttribute('data-slug');
    var btn = card.querySelector('.candle-btn');
    if (!btn) return;
    var popis = btn.firstChild; /* text pred počtom sviečok */
    var msg = document.createElement('p');
    msg.className = 'candle-msg';
    msg.setAttribute('role', 'status');
    card.appendChild(msg);

    function zapalena() {
      card.classList.add('lit');
      popis.nodeValue = 'Sviečka horí';
      btn.setAttribute('aria-disabled', 'true');
    }
    if (lit.indexOf(slug) !== -1) zapalena();

    btn.addEventListener('click', function () {
      if (card.classList.contains('lit') || btn.hasAttribute('aria-busy')) return;
      btn.setAttribute('aria-busy', 'true');
      msg.textContent = '';
      light(slug, function (n) {
        btn.removeAttribute('aria-busy');
        zapalena();
        msg.className = 'candle-msg len-citacka';
        msg.textContent = 'Vaša sviečka horí.';
        var cnt = card.querySelector('.candle-count');
        if (cnt) cnt.textContent = ' · ' + n;
        /* V2 svetlo sviečky: kartu zahrej podľa nového počtu */
        card.classList.add('warm');
        card.classList.toggle('heat2', n >= 3 && n < 10);
        card.classList.toggle('heat3', n >= 10);
      }, function (text) {
        btn.removeAttribute('aria-busy');
        msg.className = 'candle-msg';
        msg.textContent = text;
      });
    });
  });
  }
  napoj(document);
  window.pgSviecky = napoj;

  /* veľká sviečka na parte */
  var phero = document.querySelector('.phero[data-slug]');
  if (phero) {
    var slug = phero.getAttribute('data-slug');
    var btn = document.getElementById('phero-light');
    var cnt = document.querySelector('.phero-count');
    var povodne = cnt ? cnt.textContent : '';
    /* Hlásenie pre čítačku stojí mimo tlačidla: vnútri by ho neprečítala. */
    var hlas = document.createElement('p');
    hlas.className = 'candle-msg len-citacka';
    hlas.setAttribute('role', 'status');
    phero.appendChild(hlas);
    if (lit.indexOf(slug) !== -1) {
      phero.classList.add('lit');
      if (btn) btn.setAttribute('aria-pressed', 'true');
    }
    if (btn) {
      btn.addEventListener('click', function () {
        if (phero.classList.contains('lit') || btn.hasAttribute('aria-busy')) return;
        btn.setAttribute('aria-busy', 'true');
        hlas.textContent = '';
        if (cnt) { cnt.classList.remove('je-chyba'); cnt.textContent = povodne; }
        light(slug, function (n) {
          btn.removeAttribute('aria-busy');
          phero.classList.add('lit');
          btn.setAttribute('aria-pressed', 'true');
          if (cnt) cnt.textContent = svieckyText(n);
          hlas.textContent = 'Vaša sviečka horí.';
        }, function (text) {
          btn.removeAttribute('aria-busy');
          if (cnt) { cnt.classList.add('je-chyba'); cnt.textContent = text; }
          hlas.textContent = text;
        });
      });
    }
  }
})();
