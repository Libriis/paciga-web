/* Zmenšené fotky zo Supabase. Obsluhuje ich src/pages/foto/[sirka]/[...cesta].ts. */
const ZAKLAD = `${(import.meta.env.PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '')}/storage/v1/object/public/`;

/** Jediné povolené šírky, aby si nikto nevypýtal tisíc variantov jednej fotky. */
export const SIRKY_MALE = [110, 220, 330, 480, 640, 960];

/** Len dva verejné priečinky s fotkami. Všetko ostatné vráti null. */
const CESTA = /^(parte-foto|clanky-foto)\/[\w.~-]+(\/[\w.~-]+)*\.(webp|jpe?g|png)$/i;

export function zdrojFotky(cesta: string): string | null {
  return ZAKLAD.startsWith('https://') && CESTA.test(cesta) && !cesta.includes('..') ? ZAKLAD + cesta : null;
}

/** srcset pre fotku zo Supabase, alebo null, keď fotka odtiaľ nie je. */
export function maleVarianty(src: string, sirky: number[]): { src: string; srcset: string } | null {
  if (!src.startsWith(ZAKLAD)) return null;
  const cesta = src.slice(ZAKLAD.length);
  const w = sirky.filter((s) => SIRKY_MALE.includes(s));
  if (!w.length || !zdrojFotky(cesta)) return null;
  return {
    src: `/foto/${w[w.length - 1]}/${cesta}`,
    srcset: w.map((s) => `/foto/${s}/${cesta} ${s}w`).join(', '),
  };
}
