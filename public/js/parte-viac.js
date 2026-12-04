/* ============================================================
   Opustili nás: „Zobraziť ďalšie parte“ (4. 12. 2026)
   Stránka načíta len najnovší mesiac a prvé 4 parte z predošlého.
   Klik dočíta z /parte-dalsie zvyšok toho mesiaca a prvé 4 parte
   z ďalšieho. Bez JS ostáva tlačidlo bežný odkaz (?do=N).
   Vyhľadávanie si cez window.pgParteViac.vsetko() dočíta všetko.
   ============================================================ */
(function () {
  var list = document.getElementById('parte-list');
  var btn = document.getElementById('parte-viac');
  if (!list) return;

  var krok = btn ? parseInt(btn.getAttribute('data-krok'), 10) || 0 : 0;
  var beziace = null;

  function vloz(html) {
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var obal = tmp.querySelector('[data-dalsi-krok]');
    if (!obal) throw new Error('parte-dalsie: neočakávaná odpoveď');

    /* zvyšok mesiaca, ktorého prvé 4 parte už na stránke sú */
    var pokr = obal.querySelector('[data-pokracovanie]');
    if (pokr) {
      var ciel = list.querySelector('.memoriam-grid[data-mesiac="' + pokr.getAttribute('data-pokracovanie') + '"]');
      if (ciel) {
        while (pokr.firstElementChild) ciel.appendChild(pokr.firstElementChild);
        pokr.remove();
      }
    }
    Array.prototype.slice.call(obal.children).forEach(function (el) { list.appendChild(el); });

    if (window.pgSviecky) window.pgSviecky(list);
    krok = parseInt(obal.getAttribute('data-dalsi-krok'), 10) || 0;
    if (btn) {
      if (krok) btn.setAttribute('href', '/opustili-nas?do=' + krok);
      else btn.parentNode.remove();
    }
    document.dispatchEvent(new CustomEvent('parte:pridane'));
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  function nacitaj(vsetko) {
    if (!krok) return Promise.resolve();
    if (beziace) return beziace.then(function () { return nacitaj(vsetko); });
    if (btn) { btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Načítavam…'; }
    var url = '/parte-dalsie?krok=' + krok + (vsetko ? '&vsetko=1' : '');
    beziace = fetch(url, { headers: { Accept: 'text/html' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(vloz)
      .finally(function () {
        beziace = null;
        if (btn && btn.isConnected) { btn.removeAttribute('aria-busy'); btn.textContent = 'Zobraziť ďalšie parte'; }
      });
    return beziace;
  }

  if (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var predtym = list.querySelectorAll('.memoriam-card').length;
      nacitaj(false).then(function () {
        /* fokus na prvú novú kartu, nech klávesnica a čítačka pokračujú tam */
        var prva = list.querySelectorAll('.memoriam-card')[predtym];
        var odkaz = prva && prva.querySelector('.memoriam-link');
        if (odkaz) odkaz.focus({ preventScroll: true });
      }).catch(function () {
        /* pri chybe pustíme bežný odkaz, server vráti stránku s ?do=N */
        location.href = btn.getAttribute('href');
      });
    });
  }

  window.pgParteViac = {
    jeDalsie: function () { return !!krok; },
    vsetko: function () { return nacitaj(true); }
  };
})();
