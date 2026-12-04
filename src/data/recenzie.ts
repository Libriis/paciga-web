/**
 * Recenzie klientov — jediný zdroj pravdy pre celý web.
 *
 * Zdroj: Google profil Paciga (prepis zo sekcie Recenzie zákazníkov
 * na paciga.sk). Texty sú doslovné, opravené sú len preklepy
 * a interpunkcia. Krátenie sa vyznačuje znakom … vo výňatkoch nižšie.
 * Nikdy nepridávaj recenziu, ktorá reálne neexistuje.
 */

export interface Recenzia {
  meno: string;
  /** plné znenie po korektúre preklepov */
  text: string;
}

/** Priamy odkaz na Google profil pobočky Poprad (place ID z Google Máp).
 *  Place ID sa smie ukladať natrvalo, preto je tu napevno. */
export const GOOGLE_PROFIL =
  'https://www.google.com/maps/place/?q=place_id:ChIJXd4ytBcWPkcR1a_lCzDawpM';

/** Hodnotenie profilu Poprad na Google (hviezdičky pri recenziách).
 *  Drží sa RUČNE. Places API by ho vedelo dať živo, ale pravidlá Google
 *  zakazujú obsah z API ukladať do webu a živé načítanie pri každej
 *  návšteve by stálo desiatky eur mesačne (rozhodnutie 4. 12. 2026).
 *  Stav 4. 12. 2026: 4,9 z 89 recenzií. Počet zámerne neuvádzame. */
export const GOOGLE_HODNOTENIE = 4.9;

export const RECENZIE = {
  fontani: {
    meno: 'Michaela Fontani',
    text: 'Veľká vďaka pohrebníctvu Paciga za ich citlivý, profesionálny a ľudský prístup. V ťažkých chvíľach nám boli oporou, všetko vybavili spoľahlivo a s úctou. Krásna výzdoba, dôstojný priebeh rozlúčky a ochotný personál. Služby môžem len odporučiť.',
  },
  harbin: {
    meno: 'Jela Harbin',
    text: 'Ďakujem spoločnosti a chlapcom za poslednú rozlúčku s mojím otcom. Bola krásna a slávnostná. Rozumejú svojej práci a majú vlastnú filozofiu toho, ako aj smutné chvíle urobiť krásne. Boli našej rodine veľmi nápomocní.',
  },
  gardosova: {
    meno: 'Mária Gardošová',
    text: 'Ďakujeme veľmi pekne za profesionálny a ľudský prístup. Odporúčame každému, kto hľadá spoľahlivé pohrebníctvo.',
  },
  gallikova: {
    meno: 'Adriana Gallikova',
    text: 'Maximálna profesionálna úroveň. V tento ťažký emocionálny moment sme vôbec nevedeli, koho si vybrať, a som veľmi rada, že som si vybrala práve ich. Vďaka týmto službám, ktoré nám naozaj všetko zabezpečili a poradili, sme sa mohli dôstojne rozlúčiť a neriešiť žiadne ďalšie starosti.',
  },
  branislav: {
    meno: 'Branislav',
    text: 'Ďakujeme veľmi pekne za zorganizovanie poslednej cesty nášho zosnulého. Prístup váš bol nanajvýš profesionálny a zdvorilý a so všetkými službami sme boli nadmieru spokojní. Altánok a ozvučenie pri mieste posledného odpočinku boli veľmi pekné, ešte sme to na iných smútočných zhromaždeniach nevideli.',
  },
  hegli: {
    meno: 'Dominik Hegli',
    text: 'Spoľahlivé a ústretové služby. Ďakujem a odporúčam, boli sme veľmi spokojní.',
  },
  /* Doplnené 4. 12. 2026 z profilu Poprad (recenzie jún až november 2026). */
  mulikova: {
    meno: 'Gabriela Mulikova',
    text: 'Chcem sa poďakovať celému tímu Paciga s.r.o. za ich krásny, profesionálny a veľmi ochotný prístup od začiatku až po koniec rozlúčky s naším milovaným tatkom, na jeho poslednej ceste do večnosti. Veľmi ústretový, empatický tím, skutočne na veľmi profesionálnej úrovni. Veľké ďakujem.',
  },
  oleksakova: {
    meno: 'Marcela Oleksakova',
    text: 'Vysoko hodnotím skvelý profesionálny prístup, ochotu, pomoc, empatiu, láskavosť, odbornosť a služby celej firmy Paciga, ktoré nám poskytli až dvakrát pri kompletných pohrebných službách a obradoch. Veľmi pekne Vám zo srdca za všetko ďakujeme. Každému vrelo odporúčam, ktorí potrebujú takéto služby.',
  },
  lizakova: {
    meno: 'Karmen Lizáková',
    text: 'Radi by sme sa poďakovali celému tímu pohrebníctva za profesionálny, ľudský a citlivý prístup v tomto náročnom období. So všetkým sme boli maximálne spokojní, od komunikácie, cez organizáciu obradu až po ochotu a ústretovosť personálu. Všetko prebehlo dôstojne, bez akýchkoľvek problémov a presne podľa našich predstáv. Ďakujeme za vašu podporu a starostlivosť. Vaše služby môžeme len odporučiť. Rodina Lizáková',
  },
  kanckova: {
    meno: 'Zuzana Kanckova',
    text: 'Ďakujem celému tímu Paciga s.r.o. za ich profesionálny a empatický prístup, svoju prácu vykonávajú na naozaj vysokej úrovni, od prvých momentov až po samotný pohreb všetko prebehlo rýchlo a bez akýchkoľvek problémov a komplikácií. Určite odporúčam všetkým.',
  },
} as const satisfies Record<string, Recenzia>;

export type RecenziaId = keyof typeof RECENZIE;

/** Pomenované výňatky pre konkrétne miesta na webe.
 *  Vypustený text vyznačuje …, znenie sa inak nemení. */
export const VYBER = {
  /** homepage — quote sekcia */
  fontaniOpora: 'V ťažkých chvíľach nám boli oporou, všetko vybavili spoľahlivo a s úctou.',
  /** o nás — quote sekcia */
  harbinFilozofia: 'Rozumejú svojej práci a majú vlastnú filozofiu toho, ako aj smutné chvíle urobiť krásne.',
  /** homepage — grid */
  harbinRozlucka: 'Ďakujem spoločnosti a chlapcom za poslednú rozlúčku s mojím otcom. Bola krásna a slávnostná.',
  /** homepage — grid */
  branislavKratky: 'Ďakujeme veľmi pekne za zorganizovanie poslednej cesty nášho zosnulého… Prístup váš bol nanajvýš profesionálny a zdvorilý.',
  /** pohrebné služby — pri skupine Rozlúčka a obrad */
  branislavAltanok: '…so všetkými službami sme boli nadmieru spokojní. Altánok a ozvučenie pri mieste posledného odpočinku boli veľmi pekné, ešte sme to na iných smútočných zhromaždeniach nevideli.',
  /** o nás — karta */
  fontaniVdaka: 'Veľká vďaka pohrebníctvu Paciga za ich citlivý, profesionálny a ľudský prístup.',
  /** o nás — karta */
  gallikovaUroven: 'Maximálna profesionálna úroveň. V tento ťažký emocionálny moment sme vôbec nevedeli, koho si vybrať.',
  /** homepage — grid (doplnené 4. 12. 2026) */
  mulikovaTim: 'Chcem sa poďakovať celému tímu Paciga s.r.o. za ich krásny, profesionálny a veľmi ochotný prístup od začiatku až po koniec rozlúčky s naším milovaným tatkom… Veľmi ústretový, empatický tím.',
  oleksakovaPristup: 'Vysoko hodnotím skvelý profesionálny prístup, ochotu, pomoc, empatiu, láskavosť, odbornosť a služby celej firmy Paciga… Každému vrelo odporúčam.',
  lizakovaDostojne: 'Radi by sme sa poďakovali celému tímu pohrebníctva za profesionálny, ľudský a citlivý prístup v tomto náročnom období… Všetko prebehlo dôstojne, bez akýchkoľvek problémov a presne podľa našich predstáv.',
  kanckovaUroven: 'Ďakujem celému tímu Paciga s.r.o. za ich profesionálny a empatický prístup, svoju prácu vykonávajú na naozaj vysokej úrovni…',
} as const;
