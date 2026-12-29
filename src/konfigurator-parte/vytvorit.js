/* /admin/parte/vytvorit: spája konfigurátor parte (studio.js) s databázou.
   Načíta uložené parte (?id=…), drží rozrobené parte v tejto karte
   prehliadača a na konci vyrobí PDF a uloží ho do „Parte na tlač". */
import { getClient, requireAuth, uuid } from '../scripts/admin-core.js';
import { KOS, klucKonceptu, menoSuboru, zmazSubory } from '../scripts/parte-tlac.js';
import { zamkniRiadky } from './riadky.js';

const $ = (id) => document.getElementById(id);
const TU = '/admin/parte/vytvorit';

const { user } = await requireAuth('tlac');
const kto = user.id ?? user.email;
const sb = getClient();

let id = new URLSearchParams(location.search).get('id'); // null = nové, ešte neuložené
let nid = id ?? uuid(); // id v databáze; pri opakovaní rovnaké, aby nevzniklo to isté parte dvakrát
let zaznam = null;      // riadok z databázy, z ktorého táto obrazovka vychádza
let neiste = [];        // súbory z pokusov, pri ktorých nevieme, či sa zapísali
let ulozene = '';       // obsah pri poslednom uložení, na porovnanie zmien
let start = null;       // obsah hneď po otvorení; kým ho nikto nezmení, nie je čo strážiť
let stav = {};
let pdfUrl = '';

const bezKroku = (s) => JSON.stringify({ ...s, krok: 0 });

/* Každé parte má vlastný koncept, otvorenie iného ho neprepíše. */
const citajKoncept = () => {
  try { const k = JSON.parse(sessionStorage.getItem(klucKonceptu(id))); return k?.kto === kto ? k : null; } catch { return null; }
};
const zahodKoncept = () => { try { sessionStorage.removeItem(klucKonceptu(id)); } catch { /* nič */ } };
const odlozKoncept = (S) => {
  try {
    sessionStorage.setItem(klucKonceptu(id), JSON.stringify({ kto, nid, neiste, zaklad: zaznam?.updated_at, S }));
    return true;
  } catch { return false; }
};

function ukazChybu(text) {
  $('studio-telo').hidden = true;
  $('studio-stav').hidden = false;
  $('studio-stav-text').textContent = text;
}

/** Načíta uložené parte. Keď je v karte jeho rozrobená verzia, použije ju. */
async function nacitaj(koncept) {
  const { data, error } = await sb.from('parte_tlac').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error('Parte sa nepodarilo načítať. Skontrolujte internet a obnovte stránku.');
  if (!data && !koncept) throw new Error('Toto parte v zozname nie je. Možno ho niekto zmazal.');
  zaznam = data;
  if (koncept) {
    // Koncept vychádza zo staršej verzie: uloženie potom ohlási, že parte medzitým niekto zmenil.
    if (data && koncept.zaklad) zaznam = { ...data, updated_at: koncept.zaklad };
    stav = koncept.S;
    return;
  }
  stav = { ...data.navrh, krok: 3, fotoData: '' };
  if (data.foto_path) {
    const { data: blob, error: e2 } = await sb.storage.from(KOS).download(data.foto_path);
    if (e2) throw new Error('Fotografiu sa nepodarilo načítať. Skontrolujte internet a obnovte stránku.');
    stav.fotoData = await new Promise((ok, zle) => {
      const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = zle; r.readAsDataURL(blob);
    });
  }
}

/** Nové parte, ale v karte ostalo neuložené: spýtaj sa, nech sa rodiny nepomiešajú. */
function rozrobene(meno) {
  return new Promise((ok) => {
    const d = $('rozrobene');
    $('rozrobeneMeno').textContent = meno ? `Neuložené parte: ${meno}.` : 'Máte neuložené parte bez mena.';
    d.addEventListener('cancel', (e) => e.preventDefault());
    d.addEventListener('close', () => ok(d.returnValue === 'pokracovat'));
    d.showModal();
  });
}

function hotovo(blob, format) {
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  pdfUrl = URL.createObjectURL(blob);
  $('pdfOtvor').href = pdfUrl;
  $('pdfStiahni').href = pdfUrl;
  $('pdfStiahni').download = menoSuboru(zaznam);
  $('doneTxt').textContent = `Formát ${format}. Pri tlači zvoľte skutočnú veľkosť (100 %). Parte nájdete aj v zozname Parte na tlač.`;
  $('zlyhalo').hidden = true;
  $('done').classList.remove('p-hide');
  $('done').scrollIntoView({ block: 'center' });
  $('done').querySelector('h3').focus({ preventScroll: true });
}

/** Chyba, ktorej text smie vidieť zamestnanec. `nechaj` = nahraté súbory možno už patria uloženému parte. */
const chyba = (text, nechaj = false) => Object.assign(new Error(text), { preCloveka: true, nechaj });
const NEULOZENE = 'Parte sa nepodarilo uložiť. Skontrolujte internet a skúste to znova. Vaše údaje tu ostali.';

/** Zapíše riadok a vráti ho. Nikdy ticho neprepíše cudziu zmenu a nevytvorí parte dvakrát. */
async function zapis(riadok) {
  for (let pokus = 0; ; pokus++) {
    const t = sb.from('parte_tlac');
    const { data, error } = await (zaznam
      ? t.update(riadok).eq('id', nid).eq('updated_at', zaznam.updated_at)
      : t.insert({ id: nid, ...riadok })).select('*');
    if (data?.length) return data[0];
    if (error) console.warn('Zápis parte', error);

    // Nepodarilo sa, alebo sa len stratila odpoveď? Rozhodne to, čo je naozaj v databáze.
    const { data: r, error: e2 } = await sb.from('parte_tlac').select('*').eq('id', nid).maybeSingle();
    if (e2) throw chyba('Vypadol internet a nevieme, či sa parte uložilo. Skúste to znova. Vaše údaje tu ostali.', true);
    if (r?.pdf_path === riadok.pdf_path) return r;
    if (r && neiste.includes(r.pdf_path) && !pokus) { zaznam = r; continue; } // zapísal sa náš predošlý pokus
    const pred = zaznam;
    zaznam = r;
    if (pred && !r) throw chyba('Toto parte medzitým niekto zmazal zo zoznamu. Stlačte tlačidlo znova a uloží sa ako nové.');
    if (r && r.updated_at !== pred?.updated_at) throw chyba('Toto parte medzitým zmenil niekto iný. Keď stlačíte tlačidlo znova, uloží sa vaša verzia namiesto jeho.');
    throw chyba(NEULOZENE);
  }
}

let uklada = false;
async function uloz(S, podklad) {
  if (uklada) return;
  uklada = true;
  const tl = $('next'), napis = tl.textContent;
  const zamok = [document.querySelector('.top'), ...['stage', 'fitWarn', 'scroll', 'dock', 'back'].map($)];
  tl.setAttribute('aria-busy', 'true'); tl.textContent = 'Vytváram PDF…';
  zamok.forEach((x) => { x.inert = true; }); // kým sa ukladá, nič sa nemení ani neprepína
  $('done').classList.add('p-hide'); $('zlyhalo').hidden = true;
  const s = structuredClone(S); // čo sa ukladá, to je aj v PDF
  const nove = [];
  let blob, zle = '';
  try {
    const { vytvorPdf } = await import('./pdf.js');
    ({ blob } = await vytvorPdf({
      ...podklad, format: s.format, naSirku: s.orient === 'L', farba: s.ink,
      fotoData: s.foto === 'ziadna' ? '' : s.fotoData, nazov: `Parte ${s.meno.trim()}`,
    }));
    tl.textContent = 'Ukladám…';

    const znacka = Date.now();
    const nahraj = async (cesta, telo, typ) => {
      nove.push(cesta); // aj keď sa stratí len odpoveď, súbor tam môže byť
      const { error } = await sb.storage.from(KOS).upload(cesta, telo, { contentType: typ });
      if (error) throw error;
      return cesta;
    };
    const pdf_path = await nahraj(`${nid}/${znacka}.pdf`, blob, 'application/pdf');
    const foto_path = s.foto !== 'ziadna' && s.fotoData
      ? await nahraj(`${nid}/${znacka}.jpg`, await (await fetch(s.fotoData)).blob(), 'image/jpeg') : null;

    const { fotoData, kMeno, kTel, kMail, web, ...navrh } = s; // fotka je v úložisku, kontakty sú len z ukážky
    const r = await zapis({
      meno: s.meno.trim(), pohlavie: s.pohl === 'z' ? 'zena' : 'muz',
      datum_narodenia: s.nar || null, datum_umrtia: s.umr || null,
      pobocka: s.pob, format: s.format, orientacia: s.orient === 'L' ? 'sirka' : 'vyska', pocet_ks: Number(s.ks),
      navrh, pdf_path, foto_path,
    });

    const stare = [zaznam?.pdf_path, zaznam?.foto_path, ...neiste].filter((c) => c !== pdf_path && c !== foto_path);
    zahodKoncept();
    zaznam = r; id = nid; neiste = [];
    ulozene = start = bezKroku(s);
    history.replaceState(null, '', `${TU}?id=${nid}`);
    zmazSubory(sb, stare); // predošlá verzia; zlyhanie nevadí
    if (bezKroku(S) !== ulozene) { // fotka sa dočítala až počas ukladania
      odlozKoncept(S);
      zle = 'Parte sa počas ukladania zmenilo. Uložte ho, prosím, ešte raz.';
    }
  } catch (e) {
    console.error('Uloženie parte zlyhalo', e);
    if (e?.nechaj) neiste.push(...nove); else zmazSubory(sb, nove);
    if (citajKoncept() || e?.nechaj) odlozKoncept(S);
    zle = e?.preCloveka ? e.message : NEULOZENE;
  } finally {
    zamok.forEach((x) => { x.inert = false; });
    tl.textContent = napis;
    tl.removeAttribute('aria-busy');
    uklada = false;
  }
  if (!zle) return hotovo(blob, `${s.format} ${s.orient === 'L' ? 'na šírku' : 'na výšku'}`);
  $('zlyhaloTxt').textContent = zle;
  $('zlyhalo').hidden = false;
  $('zlyhalo').scrollIntoView({ block: 'center' });
  $('zlyhalo').focus({ preventScroll: true });
}

try {
  const k = citajKoncept();
  let zKonceptu = false;
  if (id) { await nacitaj(k); zKonceptu = !!k; }
  else if (k) {
    zKonceptu = await rozrobene(k.S.meno.trim());
    if (zKonceptu) stav = k.S; else zahodKoncept();
  }
  if (zKonceptu) { nid = k.nid; neiste = k.neiste; }

  window.PARTE_ADMIN = {
    stav,
    nahlady: new Proxy({}, { get: (_, kluc) => `/assets/parte-tlac/nahlad/${String(kluc)}.jpg` }),
    /** volá sa po každej zmene; vráti false, keď sa koncept nedá odložiť */
    koncept(S) {
      const teraz = bezKroku(S);
      if (start === null) {
        start = zKonceptu ? '' : teraz;
        if (zaznam) ulozene = start;
      }
      if (teraz !== ulozene) $('done').classList.add('p-hide'); // PDF už nesedí s tým, čo je na obrazovke
      if (teraz === ulozene || teraz === start) { zahodKoncept(); return true; }
      return odlozKoncept(S);
    },
    zamkni: zamkniRiadky,
    uloz,
  };
  $('studio-stav').hidden = true;
  $('studio-telo').hidden = false;
  await import('./studio.js');

  $('noveParte').onclick = () => { location.href = TU; };
  addEventListener('beforeunload', (e) => { if (citajKoncept()) e.preventDefault(); });
} catch (e) {
  console.error(e);
  ukazChybu(e.message);
}
