/* Zalomenie riadkov parte. Jediné miesto, ktoré rozhoduje, kde sa riadok
   končí: to, čo rodina videla v náhľade. Zväčšené parte aj PDF majú inú
   šírku v pixeloch a prehliadač by v nich mohol zalomiť slovo inde. */

/** Neviditeľná kópia hárka bez naklonenia, široká presne `sirka` px. */
export function kopiaHarka(vzor, sirka, vyska) {
  const obal = document.createElement('div');
  obal.setAttribute('aria-hidden', 'true');
  obal.style.cssText = `position:fixed;left:-20000px;top:0;width:${sirka}px;visibility:hidden;pointer-events:none`;
  const k = vzor.cloneNode(true);
  k.querySelectorAll('img.bg').forEach((x) => x.remove());
  k.style.cssText = `width:${sirka}px;height:${vyska}px;max-width:none;transform:none;box-shadow:none`;
  obal.append(k); document.body.append(obal);
  return { k, zrus: () => obal.remove() };
}

const texty = (koren) => {
  const out = [], w = document.createTreeWalker(koren, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) out.push(w.currentNode);
  return out;
};

/** Zalomí text v kópii presne tam, kde je zalomený vo vzore na obrazovke. */
export function zamkniRiadky(vzor, kopia) {
  const cs = getComputedStyle(vzor);
  const { k, zrus } = kopiaHarka(vzor, parseFloat(cs.width), parseFloat(cs.height));
  try {
    const ciele = texty(kopia.querySelector('.p-text')), r = document.createRange();
    const zmeny = texty(k.querySelector('.p-text')).map((uzol) => {
      if (!uzol.parentElement.checkVisibility()) return null;
      const zachovat = /pre/.test(getComputedStyle(uzol.parentElement).whiteSpaceCollapse); // pre-line: Enter platí
      let out = '', medzery = '', top = null, i = 0;
      for (const z of uzol.data) {
        const od = i; i += z.length;
        if (/\s/.test(z) && z !== '\u00a0') { medzery += z === '\n' && !zachovat ? ' ' : z; continue; }
        r.setStart(uzol, od); r.setEnd(uzol, i);
        const b = [...r.getClientRects()].pop();
        const novy = b && top !== null && Math.abs(b.top - top) > b.height * 0.4;
        out += novy && !medzery.includes('\n') ? '\n' + z : medzery + z;
        medzery = ''; if (b) top = b.top;
      }
      return out + medzery;
    });
    zmeny.forEach((t, i) => {
      if (t === null) return;
      ciele[i].data = t;
      const s = ciele[i].parentElement.style;
      s.setProperty('white-space-collapse', 'preserve-breaks'); s.setProperty('text-wrap-mode', 'nowrap');
    });
  } finally { zrus(); }
}
