/* PDF na tlač z náhľadu parte.

   Rozloženie sa nepočíta druhýkrát. Náhľad sa skopíruje do veľkého
   neviditeľného hárka, riadky sa zalomia tam, kde v náhľade (riadky.js),
   a odtiaľ sa odčíta poloha každého riadku. Písmená idú do PDF ako krivky (HarfBuzz, ten istý
   súbor písma aj to isté sádzanie ako v Chrome), takže sú ostré pri každej
   veľkosti a tlačiareň nepotrebuje mať naše písma. */
import {
  PDFDocument, appendBezierCurve, appendQuadraticCurve, closePath, fill,
  lineTo, moveTo, popGraphicsState, pushGraphicsState, setFillingRgbColor,
} from 'pdf-lib';
import * as hb from 'harfbuzzjs';
import { kopiaHarka, zamkniRiadky } from './riadky.js';

const PISMO = '/assets/parte-tlac/pismo/';
const TLAC = '/assets/parte-tlac/tlac/';
const SIRKA = 2100; // px na šírku hárka v meracej kópii
const MM = 72 / 25.4;
export const ROZMERY = { A4: [210, 297], A5: [148, 210] };

/** Chyba, ktorej text smie vidieť zamestnanec. */
export class ChybaParte extends Error { preCloveka = true; }

const subor = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new ChybaParte('Nepodarilo sa načítať podklad na tlač. Skontrolujte internet a skúste to znova.');
  return r.arrayBuffer();
};

const pisma = new Map();
function pismo(meno) {
  if (!pisma.has(meno)) {
    const p = subor(PISMO + meno + '.ttf').then((buf) => {
      const face = new hb.Face(new hb.Blob(buf));
      return { font: new hb.Font(face), upem: face.upem };
    });
    p.catch(() => pisma.delete(meno)); // po výpadku internetu to skús znova
    pisma.set(meno, p);
  }
  return pisma.get(meno);
}
function menoPisma(cs) {
  const f = cs.fontFamily;
  if (f.includes('Great Vibes')) return 'great-vibes';
  if (f.includes('Archivo')) return 'archivo-meno';
  if (cs.fontStyle === 'italic') return 'cormorant-500i';
  return Number(cs.fontWeight) >= 600 ? 'cormorant-600' : 'cormorant-500';
}

/* ---------- meranie ---------- */
const platno = document.createElement('canvas').getContext('2d');

/** Riadky textu tak, ako ich zalomil prehliadač: { text, x, y (účiarie), sirka } v px hárka. */
function riadky(koren, nula) {
  const out = [];
  const w = document.createTreeWalker(koren, NodeFilter.SHOW_TEXT);
  const r = document.createRange();
  while (w.nextNode()) {
    const uzol = w.currentNode, el = uzol.parentElement;
    if (!el.checkVisibility()) continue;
    const cs = getComputedStyle(el), velkost = parseFloat(cs.fontSize);
    platno.font = `${cs.fontStyle} ${cs.fontWeight} 1000px ${cs.fontFamily}`;
    const vystup = (platno.measureText('x').fontBoundingBoxAscent / 1000) * velkost;
    const styl = {
      pismo: menoPisma(cs), velkost,
      medzera: parseFloat(cs.letterSpacing) || 0,
    };
    const velke = cs.textTransform === 'uppercase';
    let cur = null, i = 0;
    for (const z of uzol.data) {
      r.setStart(uzol, i); r.setEnd(uzol, i += z.length);
      const b = [...r.getClientRects()].pop();
      if (!b || z === '\n') continue;
      if (!cur || Math.abs(b.top - cur.top) > b.height * 0.4) {
        if (/\s/.test(z) && z !== '\u00a0') continue;
        cur = { ...styl, top: b.top, text: '', x: b.left - nula.left, y: b.top - nula.top + vystup, pravy: 0 };
        out.push(cur);
      }
      cur.text += velke ? z.toLocaleUpperCase('sk') : z;
      if (!/\s/.test(z)) cur.pravy = b.right - nula.left;
    }
  }
  out.forEach((l) => { l.text = l.text.trimEnd(); l.sirka = l.pravy - l.x; });
  return out.filter((l) => l.text);
}

/** Riadok na krivky v px hárka (y dole): zoznam [typ, ...body]. */
async function krivky(l) {
  const { font, upem } = await pismo(l.pismo);
  const buf = new hb.Buffer();
  buf.addText(l.text);
  buf.guessSegmentProperties();
  // Prehliadač pri rozpale vypne zliatky, tak ich vypni aj tu.
  const vypni = l.medzera ? ['liga', 'clig', 'dlig', 'hlig', 'calt'].map((t) => new hb.Feature(t, 0)) : [];
  hb.shape(font, buf, vypni);
  const info = buf.getGlyphInfos(), poz = buf.getGlyphPositions();
  const k = l.velkost / upem, out = [];
  let x = l.x;
  info.forEach((g, i) => {
    const p = poz[i];
    if (!g.codepoint) {
      const znak = String.fromCodePoint(l.text.codePointAt(g.cluster));
      if (znak.trim()) throw new ChybaParte(`Znak „${znak}“ v riadku „${l.text}“ sa nedá vytlačiť. Vymažte ho, prosím.`);
    } else {
      for (const { type, values } of font.glyphToJson(g.codepoint)) {
        out.push([type, ...values.map((v, j) => (j % 2 ? l.y - (v + p.yOffset) * k : x + (v + p.xOffset) * k))]);
      }
    }
    // Rozpal patrí za každý zhluk znakov, nie za každý glyf.
    x += p.xAdvance * k + (i === info.length - 1 || info[i + 1].cluster !== g.cluster ? l.medzera : 0);
  });
  l.odchylka = Math.abs(x - l.medzera - l.x - l.sirka);
  return out;
}

/* ---------- obrázky ---------- */
const naPng = (c) => new Promise((ok, zle) => c.toBlob((b) => (b
  ? b.arrayBuffer().then(ok, zle) : zle(new ChybaParte('Obrázok sa nepodarilo pripraviť na tlač.'))), 'image/png'));

/** Fotografia orezaná presne ako v náhľade (ovál alebo zaoblený obdĺžnik). */
async function fotografia(data, sirkaMm, pomer, polomer) {
  const img = new Image(); img.src = data; await img.decode();
  const s0 = Math.min(img.width, img.height * pomer), v0 = s0 / pomer;
  const s = Math.round(Math.min((sirkaMm / 25.4) * 600, Math.max(s0, (sirkaMm / 25.4) * 300))), v = Math.round(s / pomer);
  const c = document.createElement('canvas'); c.width = s; c.height = v;
  const g = c.getContext('2d');
  g.beginPath();
  if (polomer === null) g.ellipse(s / 2, v / 2, s / 2, v / 2, 0, 0, 7);
  else g.roundRect(0, 0, s, v, polomer * s);
  g.clip(); g.imageSmoothingQuality = 'high';
  g.drawImage(img, (img.width - s0) / 2, (img.height - v0) / 2, s0, v0, 0, 0, s, v);
  return naPng(c);
}

/** Biela žiara pod písmom (.zone.glow). Je rozmazaná, stačí nižšie rozlíšenie. */
async function ziara(cesty, W, H, u) {
  const m = 1754 / Math.max(W, H);
  const c = document.createElement('canvas'); c.width = Math.round(W * m); c.height = Math.round(H * m);
  const g = c.getContext('2d'), p = new Path2D();
  for (const [t, ...b] of cesty) {
    const q = b.map((n) => n * m);
    if (t === 'M') p.moveTo(...q); else if (t === 'L') p.lineTo(...q); else if (t === 'Q') p.quadraticCurveTo(...q);
    else if (t === 'C') p.bezierCurveTo(...q); else p.closePath();
  }
  const mimo = c.width * 2; // samotné písmo sa kreslí mimo plátna, na plátne ostane len žiara
  g.translate(-mimo, 0); g.shadowOffsetX = mimo; g.fillStyle = '#fff';
  for (const [r, a] of [[2.4, 0.85], [1.2, 1], [0.5, 1]]) {
    g.shadowBlur = r * u * m; g.shadowColor = `rgb(255 255 255 / ${a})`; g.fill(p);
  }
  return naPng(c);
}

/* ---------- PDF ---------- */
/**
 * @param {{ nahlad: HTMLElement, obrazok: string, ziara: boolean, format: 'A4'|'A5', naSirku: boolean,
 *   farba: string, fotoData: string, nazov: string }} v
 * @returns {Promise<{ blob: Blob, odchylkaMm: number }>}
 */
export async function vytvorPdf(v) {
  const [kratka, dlha] = ROZMERY[v.format];
  const [sMm, vMm] = v.naSirku ? [dlha, kratka] : [kratka, dlha];
  const W = SIRKA, H = v.naSirku ? (W * 210) / 297 : (W * 297) / 210;

  await document.fonts.ready;
  const { k, zrus } = kopiaHarka(v.nahlad, W, H);
  let texty, foto = null, u;
  try {
    zamkniRiadky(v.nahlad, k);
    const nula = k.getBoundingClientRect();
    texty = riadky(k.querySelector('.p-text'), nula);
    u = (v.naSirku ? (W * 210) / 297 : W) / 100;
    const f = k.querySelector('.p-foto');
    if (f.checkVisibility() && v.fotoData) {
      const b = f.getBoundingClientRect();
      foto = {
        x: b.left - nula.left, y: b.top - nula.top, s: b.width, v: b.height,
        polomer: f.classList.contains('oval') ? null : parseFloat(getComputedStyle(f).borderRadius) / b.width,
      };
    }
  } finally { zrus(); }

  const cesty = (await Promise.all(texty.map(krivky))).flat();

  // Hárok má pomer strán A4. A5 sa líši o 0,3 %, rozdiel sa rozdelí na oba okraje.
  const sPt = sMm * MM, vPt = vMm * MM, m = sPt / W, posun = (vPt - H * m) / 2;
  const X = (x) => x * m, Y = (y) => vPt - posun - y * m;

  const pdf = await PDFDocument.create();
  pdf.setTitle(v.nazov, { showInWindowTitleBar: true });
  pdf.setAuthor('Paciga'); pdf.setCreator('Paciga'); pdf.setLanguage('sk');
  const str = pdf.addPage([sPt, vPt]);

  const poz = await pdf.embedJpg(await subor(`${TLAC}${v.obrazok}.jpg`));
  const z = Math.max(sPt / poz.width, vPt / poz.height);
  str.drawImage(poz, { x: (sPt - poz.width * z) / 2, y: (vPt - poz.height * z) / 2, width: poz.width * z, height: poz.height * z });
  if (v.ziara) {
    str.drawImage(await pdf.embedPng(await ziara(cesty, W, H, u)), { x: 0, y: Y(H), width: sPt, height: H * m });
  }
  if (foto) {
    const png = await fotografia(v.fotoData, (foto.s * m) / MM, foto.s / foto.v, foto.polomer);
    str.drawImage(await pdf.embedPng(png), { x: X(foto.x), y: Y(foto.y + foto.v), width: X(foto.s), height: foto.v * m });
  }

  const n = parseInt(v.farba.slice(1), 16);
  const op = [pushGraphicsState(), setFillingRgbColor((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)];
  for (const [t, ...b] of cesty) {
    const q = b.map((c, j) => (j % 2 ? Y(c) : X(c)));
    if (t === 'M') op.push(moveTo(...q)); else if (t === 'L') op.push(lineTo(...q)); else if (t === 'Q') op.push(appendQuadraticCurve(...q));
    else if (t === 'C') op.push(appendBezierCurve(...q)); else op.push(closePath());
  }
  op.push(fill(), popGraphicsState());
  str.pushOperators(...op);

  return {
    blob: new Blob([await pdf.save()], { type: 'application/pdf' }),
    odchylkaMm: Math.max(0, ...texty.map((l) => (l.odchylka * m) / MM)),
  };
}
