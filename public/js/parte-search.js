/* ============================================================
   Vyhľadávanie v zozname spomienok (Opustili nás)
   Filtruje karty podľa mena. Diakritika ani veľkosť písmen
   nehrajú rolu, takže „kicakova" nájde „Kičáková".
   Beží celé na klientovi nad už vykresleným zoznamom.
   ============================================================ */
(function () {
  var wrap = document.getElementById('parte-search');
  var grid = document.getElementById('parte-list');
  if (!wrap || !grid) return;

  var input = wrap.querySelector('input[type="search"]');
  var clearBtn = wrap.querySelector('.ps-clear');
  var count = document.getElementById('parte-count');
  var empty = document.getElementById('parte-empty');
  var chyba = document.getElementById('parte-chyba');
  var znova = document.getElementById('parte-znova');
  if (!input) return;

  var cards, months;
  function zozbieraj() {
    cards = Array.prototype.slice.call(grid.querySelectorAll('.memoriam-card'));
    months = Array.prototype.slice.call(grid.querySelectorAll('.memoriam-month'));
    cards.forEach(function (c) {
      if (!c.hasAttribute('data-key')) c.setAttribute('data-key', norm(c.getAttribute('data-meno')));
    });
  }

  function norm(s) {
    return (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(new RegExp('[\u0300-\u036f]', 'g'), '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  zozbieraj();
  if (!cards.length) return;

  /* Od 4. 12. 2026 str\u00e1nka na\u010d\u00edta len posledn\u00fd mesiac (parte-viac.js).
     Pri prvom h\u013eadan\u00ed si do\u010d\u00edtame v\u0161etky parte, aby sa dalo n\u00e1js\u0165 ka\u017ed\u00e9 meno. */
  var vsetkoNacitane = !(window.pgParteViac && window.pgParteViac.jeDalsie());
  var nacitavam = false;
  var zlyhalo = false;
  document.addEventListener('parte:pridane', function () {
    zozbieraj();
    if (input.value) apply();
  });

  function plural(n) {
    if (n === 0) return 'nič sme nenašli';
    if (n === 1) return '1 spomienka';
    if (n >= 2 && n <= 4) return n + ' spomienky';
    return n + ' spomienok';
  }

  /* Karty sa odkrývajú animáciou pri scrollovaní. Pri filtrovaní by
     mohla zostať niektorá karta neviditeľná, tak odkrývanie po prvom
     hľadaní vypneme a všetko zobrazíme naplno. */
  var revealsOff = false;
  function stopReveals() {
    if (revealsOff) return;
    revealsOff = true;
    /* Od 4. 12. 2026 karty na Opustili nás reveal nemajú. Bez neho tu niet
       čo čistiť a prechod cez stovky kariet by zbytočne brzdil prvé písmeno. */
    var sReveal = cards.filter(function (c) { return c.hasAttribute('data-reveal'); });
    if (!sReveal.length || !window.gsap) return;
    if (window.ScrollTrigger) {
      window.ScrollTrigger.getAll().forEach(function (st) {
        if (sReveal.indexOf(st.trigger) !== -1) st.kill();
      });
    }
    window.gsap.set(sReveal, { clearProps: 'opacity,transform' });
  }

  function apply() {
    var q = norm(input.value);
    wrap.classList.toggle('has-query', q.length > 0);
    /* Kritika 30. 12. 2026: karta pomoci a najbližšie rozlúčky tlačili
       výsledky pod okraj obrazovky. Počas hľadania sú skryté. */
    document.documentElement.classList.toggle('parte-hlada', q.length > 0);

    var shown = 0;
    cards.forEach(function (c) {
      var hit = !q || c.getAttribute('data-key').indexOf(q) !== -1;
      c.hidden = !hit;
      if (hit) shown++;
    });

    /* nadpis mesiaca aj jeho mriežku skryjeme, keď v nej nič nezostalo */
    months.forEach(function (m) {
      var g = m.nextElementSibling;
      if (!g || !g.classList.contains('memoriam-grid')) return;
      var any = Array.prototype.some.call(
        g.querySelectorAll('.memoriam-card'),
        function (c) { return !c.hidden; }
      );
      m.hidden = !any;
      g.hidden = !any;
    });

    if (empty) empty.hidden = shown !== 0 || nacitavam || zlyhalo;
    if (chyba) chyba.hidden = !(q && zlyhalo);
    if (count) count.textContent = !q ? '' : nacitavam && !shown ? 'Hľadám…' : zlyhalo && !shown ? '' : plural(shown);
    /* „Zobraziť ďalšie parte“ počas hľadania skryjeme */
    var viac = document.querySelector('.parte-viac-wrap');
    if (viac) viac.hidden = !!q;
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  function dociatajVsetko() {
    if (vsetkoNacitane || nacitavam || zlyhalo) return;
    nacitavam = true;
    window.pgParteViac.vsetko()
      .then(function () { vsetkoNacitane = true; })
      .catch(function () { zlyhalo = true; })
      .then(function () { nacitavam = false; zozbieraj(); apply(); });
  }

  var timer;
  input.addEventListener('input', function () {
    stopReveals();
    dociatajVsetko();
    clearTimeout(timer);
    timer = setTimeout(apply, 120);
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      apply();
    }
  });

  if (znova) {
    znova.addEventListener('click', function () {
      zlyhalo = false;
      dociatajVsetko();
      apply();
      input.focus({ preventScroll: true });
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      input.value = '';
      apply();
      input.focus();
    });
  }

  /* pole má v HTML atribút hidden, ukážeme ho až keď skript beží */
  wrap.hidden = false;
})();
