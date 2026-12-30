/**
 * Číslo v bežnom texte ako odkaz, na ktorý sa dá ťuknúť (kritika 30. 12. 2026).
 * Spracuje slovenské čísla „0903 596 364“ a tiesňovú linku 112. Suma
 * „112 eur“ ani zákon „112/2018“ sa odkazom nestane. Zvyšok textu
 * ošetrí, výsledok patrí do set:html. Číslo sa nezalomí v polovici.
 */
export function telOdkazy(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/(?<!\d)0\d{3}[ \u00a0]\d{3}[ \u00a0]\d{3}(?!\d)|(?<![\d/]|\d[ \u00a0])112(?![\d/]|[ \u00a0]?(?:eur|€))/g, (c) =>
      `<a class="tel-text" href="tel:${c.replace(/\D/g, '')}">${c.replace(/ /g, '\u00a0')}</a>`);
}
