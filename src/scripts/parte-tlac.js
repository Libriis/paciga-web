/* Spoločné veci pre „Parte na tlač": zoznam aj konfigurátor. */

/** Súkromný priečinok v úložisku. PDF sa otvára len cez dočasný odkaz. */
export const KOS = 'parte-tlac';

export const menoSuboru = (r) => 'parte-' + (r.meno || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + `-${(r.format || '').toLowerCase()}.pdf`;

/* Rozrobené parte. Len sessionStorage: počítač na pobočke je spoločný a koncept
   nesie údaje a fotku rodiny. Zavretím karty alebo odhlásením zmizne. */
const KONCEPT = 'paciga-parte-tlac-koncept:';
export const klucKonceptu = (id) => KONCEPT + (id ?? 'nove');
export function zahodKoncepty() {
  try { Object.keys(sessionStorage).filter((k) => k.startsWith(KONCEPT)).forEach((k) => sessionStorage.removeItem(k)); } catch { /* nič */ }
}

/** Zmaže súbory, ktoré už nikto nepotrebuje. Nikdy nevyhodí chybu. */
export async function zmazSubory(sb, cesty) {
  const c = cesty.filter(Boolean);
  if (!c.length) return;
  try { await sb.storage.from(KOS).remove(c); } catch (e) { console.warn('Staré súbory sa nezmazali', e); }
}
