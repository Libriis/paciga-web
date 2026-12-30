/* Paciga — odoslanie formulárov (kondolencia, kontakt) na API bez reloadu.
   Po úspechu hlási konverziu do dataLayer (helper z konverzie.js). */
(function () {
  'use strict';

  /* Konverzia až po odpovedi servera 2xx. Neúspešný pokus nie je dopyt. */
  function hlas(nazov, data) {
    if (window.pgUdalost) { window.pgUdalost(nazov, data); return; }
    var z = { event: nazov, stranka: location.pathname };
    for (var k in data) if (data[k]) z[k] = data[k];
    (window.dataLayer = window.dataLayer || []).push(z);
  }

  /* Kontrola v prehliadači pred odoslaním (kontakt 23. 11., kondolencia 30. 12. 2026).
     Chyba sa ukáže pri poli, pole dostane aria-invalid a fokus ide na
     prvé zlé pole. Server kontroluje to isté, toto je len skorší signál. */
  function chyba(form, pole, id, text) {
    var p = document.getElementById(id);
    if (p) p.textContent = text || '';
    var polia = pole ? (pole.length !== undefined ? pole : [pole]) : [];
    for (var i = 0; i < polia.length; i++) {
      if (text) polia[i].setAttribute('aria-invalid', 'true');
      else polia[i].removeAttribute('aria-invalid');
    }
    return text ? polia[0] : null;
  }

  /* Telefón a e-mail sú jedna skupina: stačí jedno z nich, ale vyplnené musí
     dávať zmysel. Vráti text chyby a polia, ktorých sa týka. */
  function chybaSpojenia(el) {
    var tel = el.telefon.value.trim(), mail = el.email.value.trim();
    if (!tel && !mail) return { text: 'Zadajte prosím telefón alebo e-mail, aby sme sa vám vedeli ozvať.', polia: [el.telefon, el.email] };
    if (tel && tel.replace(/\D/g, '').length < 9) return { text: 'Skontrolujte prosím telefón, má mať aspoň 9 číslic.', polia: el.telefon };
    if (mail && el.email.validity && el.email.validity.typeMismatch) return { text: 'Skontrolujte prosím e-mail, napríklad meno@gmail.com.', polia: el.email };
    return null;
  }

  function overKondolenciu(f) {
    var el = f.elements, prve = null, x;
    x = chyba(f, el.meno, 'err-meno', el.meno.value.trim() ? '' : 'Zadajte prosím svoje meno.');
    prve = prve || x;
    x = chyba(f, el.odkaz, 'err-odkaz', el.odkaz.value.trim() ? '' : 'Napíšte prosím rodine pár slov.');
    prve = prve || x;
    x = chyba(f, el.suhlas, 'err-suhlas', el.suhlas.checked ? '' : 'Bez súhlasu kondolenciu nemôžeme zverejniť. Zaškrtnite ho prosím.');
    prve = prve || x;
    if (prve) prve.focus();
    return !prve;
  }

  function overKontakt(f) {
    var el = f.elements, prve = null, x;
    x = chyba(f, el.meno, 'err-meno', el.meno.value.trim() ? '' : 'Zadajte prosím svoje meno.');
    prve = prve || x;
    chyba(f, [el.telefon, el.email], 'err-kontakt', '');
    var spojenie = chybaSpojenia(el);
    if (spojenie) {
      x = chyba(f, spojenie.polia, 'err-kontakt', spojenie.text);
      prve = prve || x;
    }
    x = chyba(f, el.sprava, 'err-sprava', el.sprava.value.trim() ? '' : 'Napíšte nám prosím pár slov.');
    prve = prve || x;
    x = chyba(f, el.suhlas, 'err-suhlas', el.suhlas.checked ? '' : 'Bez súhlasu vám nevieme odpovedať. Zaškrtnite ho prosím.');
    prve = prve || x;
    if (prve) prve.focus();
    return !prve;
  }

  /* Po výpadku dostane človek vždy číslo, na ktoré sa dá ťuknúť. */
  var TEL = '<a class="tel-text" href="tel:0903596364">0903\u00a0596\u00a0364</a>';
  function ukazChybu(status, text, sCislom) {
    if (!status) return;
    status.textContent = text;
    if (sCislom) status.insertAdjacentHTML('beforeend', ' Zavolajte nám: ' + TEL + '.');
    status.classList.add('err');
  }

  function bind(form, buildPayload, url, successHtml, udalost, over) {
    var btn = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.form-status');

    /* Po oprave poľa chybu hneď zhasneme, nečakáme na ďalšie odoslanie. */
    if (over) {
      form.addEventListener('input', function (e) {
        var t = e.target;
        if (!t) return;
        /* Telefón a e-mail majú spoločnú hlášku: vždy ju prepočítame, aby
           nehovorila o poli, ktoré je už opravené alebo prázdne. */
        if (t.name === 'telefon' || t.name === 'email') {
          var hlaska = document.getElementById('err-kontakt');
          if (!hlaska || !hlaska.textContent) return;
          var zle = chybaSpojenia(form.elements);
          chyba(form, [form.elements.telefon, form.elements.email], 'err-kontakt', '');
          if (zle) chyba(form, zle.polia, 'err-kontakt', zle.text);
          return;
        }
        if (t.getAttribute('aria-invalid') !== 'true') return;
        if (t.type === 'checkbox' ? t.checked : t.value.trim()) chyba(form, t, 'err-' + t.name, '');
      });
      form.addEventListener('change', function (e) {
        var t = e.target;
        if (t && t.type === 'checkbox' && t.checked) chyba(form, t, 'err-' + t.name, '');
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (status) { status.textContent = ''; status.classList.remove('err'); }
      if (over && !over(form)) return;
      /* Meta Lead len pri dopyte a len so súhlasom (pgMeta z Base.astro).
         Server pošle Lead do CAPI, prehliadač ten istý id cez fbq(). */
      var metaId = null, payload = buildPayload(form);
      if (udalost === 'dopyt_odoslany' && window.pgMeta) {
        metaId = window.pgMeta.id();
        var m = window.pgMeta.udaje(metaId);
        if (m) payload.meta = m; else metaId = null;
      }
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Odosielam…'; }

      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, stav: r.status, d: d }; }); })
        .then(function (res) {
          if (res.ok) {
            form.innerHTML = successHtml;
            /* Formulár zmizol aj s fokusom. Fokus na poďakovanie, aby ho čítačka prečítala. */
            var hotovo = form.querySelector('.form-success');
            if (hotovo) { hotovo.tabIndex = -1; hotovo.focus(); }
            hlas(udalost, { slug: form.getAttribute('data-slug') });
            if (metaId) window.pgMeta.pixel('Lead', metaId);
          } else {
            /* 400 = treba opraviť pole, inak je chyba u nás */
            var dopyt = udalost === 'dopyt_odoslany', nasa = res.stav >= 500;
            ukazChybu(status, dopyt && nasa ? 'Správu sa nepodarilo odoslať.' : (res.d && res.d.error) || 'Nepodarilo sa odoslať. Skúste to prosím neskôr.', dopyt && res.stav !== 400);
            if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
          }
        })
        .catch(function () {
          if (udalost === 'dopyt_odoslany') ukazChybu(status, 'Správu sa nepodarilo odoslať.', true);
          else ukazChybu(status, 'Nepodarilo sa odoslať. Skúste to prosím neskôr.');
          if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
        });
    });
  }

  var kond = document.getElementById('kondolencia-form');
  if (kond) {
    bind(kond, function (f) {
      return {
        slug: f.getAttribute('data-slug'),
        meno: f.elements.meno.value,
        odkaz: f.elements.odkaz.value,
        web: f.elements.web.value
      };
    }, '/api/kondolencia', '<p class="form-success">Ďakujeme za vašu kondolenciu. S úctou ju odovzdáme rodine a po schválení ju zverejníme pri parte.</p>', 'kondolencia_odoslana', overKondolenciu);
  }

  var kontakt = document.getElementById('kontakt-form');
  if (kontakt) {
    bind(kontakt, function (f) {
      return {
        meno: f.elements.meno.value,
        telefon: f.elements.telefon.value,
        email: f.elements.email.value,
        sprava: f.elements.sprava.value,
        web: f.elements.web.value
      };
    }, '/api/kontakt', '<p class="form-success">Ďakujeme, vaša správa je u nás. Ozveme sa vám čo najskôr. Ak je to súrne, volajte NON STOP linku ' + TEL + '.</p>', 'dopyt_odoslany', overKontakt);
  }
})();
