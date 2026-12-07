/**
 * Údaje o firme pre vyhľadávače (schema.org).
 *
 * Doteraz niesli schema značku len detaily služieb (Service + FuneralHome
 * ako poskytovateľ). Homepage, /kontakt ani /o-nas nemali žiadnu, takže
 * Google nemal odkiaľ prečítať adresy, telefóny ani otváracie hodiny troch
 * pobočiek. Pri firme, ktorá stojí na lokálnom vyhľadávaní, je to najväčšia
 * strata, akú web mal. Doplnené 22. 8. 2026.
 *
 * Zdroj údajov: reálne podklady od klienta z 3. 8. 2026, tie isté, ktoré
 * vypisujú karty v components/PobockyKarty.astro. Právny názov a IČO sú
 * overené vo Finstate. Pri zmene čísla, adresy alebo hodín uprav OBE
 * miesta — karty majú okrem údajov aj vlastný text („Sídlo firmy“,
 * „NON STOP aj prevádzka“), ktorý sa z týchto dát vygenerovať nedá.
 *
 * Zámerne tu NIE JE aggregateRating. Hodnotenie 4,9 v data/recenzie.ts sa
 * drží ručne a počet recenzií klient zatiaľ nepotvrdil. Hviezdičky
 * v schema bez overeného počtu sú presne to, za čo Google dáva ručný
 * postih, takže radšej nič než odhad.
 *
 * Zemepisné súradnice tu tiež nie sú. Nemáme ich od klienta a vymyslené
 * súradnice by poslali pozostalých na zlú adresu.
 */

export const FIRMA = {
  pravnyNazov: 'Pohrebné a kamenárske služby Paciga, s. r. o.',
  znacka: 'Paciga',
  ico: '51736039',
  icDph: 'SK2120765900',
  zalozena: '2018',
  telefon: '+421903596364',
  email: 'paciga@paciga.sk',
  /** sídlo podľa obchodného registra (ORSR), nie prevádzka na Letnej 17 */
  sidlo: { ulica: 'Partizánska 1140/22', psc: '059 01', mesto: 'Spišská Belá' },
  /* sameAs v schema. Každý profil tu je ďalší dôkaz pre vyhľadávače aj AI
     asistentov, že ide o tú istú firmu. Instagram doplnený 18. 9. 2026. */
  socialne: [
    'https://www.facebook.com/pakspaciga/',
    'https://www.instagram.com/paciga.sk/',
    'https://www.youtube.com/@PacigaPohrebneSluzby',
  ],
  popis:
    'Rodinná pohrebná a kamenárska služba pod Tatrami. Pohrebné obrady, ' +
    'kremácia, prevoz zosnulých NON STOP, kvetinárstvo, kamenárstvo ' +
    'a spomienkové šperky. Pobočky v Poprade, Spišskej Belej ' +
    'a Liptovskom Mikuláši.',
};

export interface Pobocka {
  /** adresa stránky pobočky, zhoduje sa so starým webom (bez presmerovania) */
  slug: string;
  nazov: string;
  ulica: string;
  psc: string;
  mesto: string;
  /** mesto v 6. páde, do viet typu „v Poprade“ */
  mestoV: string;
  telefon: string;
  /** číslo prevádzky, ak sa líši od NON STOP linky */
  telefonPrevadzka?: string;
  email: string;
  /** true = pobočka je dostupná nepretržite, nielen v otváracích hodinách */
  nonstop: boolean;
  /** kedy kancelária v pondelok až piatok zatvára, HH:MM (otvára vždy 8:00) */
  zatvara: string;
  /* ---- obsah stránky pobočky ----
     Každá pobočka má vlastný text, nie ten istý s vymeneným názvom mesta.
     Nie je to opatrnosť, je to nutnosť: sériu skoro rovnakých stránok pre
     jednotlivé mestá Google klasifikuje ako doorway pages a postihuje ňou
     celý web, nielen tie stránky. Starý web presne to mal, tri stránky
     s totožným zoznamom služieb a vymeneným H1.

     Všetky údaje nižšie sú overené: adresy a čísla z podkladov klienta
     z 3. 8. 2026, dátum vzniku a Archa Belá z časovej osi na /o-nas,
     vzorky žuly v Poprade z otázok na /kamenarstvo, popisy interiérov
     z alt textov fotiek na /kontakt. Nič sa nedomýšľa. */
  /** jedna veta pod nadpis */
  lead: string;
  /** čím je práve táto pobočka iná, 2 až 3 vety */
  oPobocke: string;
  /** čo sa dá vybaviť práve tu, konkrétne pre túto pobočku */
  /** karty „Čo tu vybavíte“; href vedie na službu (SEO, 11/2026) */
  vybavite: { text: string; href?: string }[];
  /** popis fotky interiéru */
  fotoAlt: string;
  /** titulok stránky a popis pre vyhľadávače */
  title: string;
  description: string;
  /* ---- rozšírený obsah (SEO, 7. 12. 2026) ----
     Nepovinné a zatiaľ len pre Poprad. Stránka /poprad sa pri hľadaní
     „pohrebné služby poprad“ takmer neukazovala (Google dával domovskú
     stránku alebo /opustili-nas), lebo mala tri vety vlastného textu.
     Ostatné pobočky tieto polia NEDOSTANÚ kopírovaním s vymeneným mestom,
     bol by to doorway pattern. Každá si ich musí zaslúžiť vlastnými údajmi. */
  /** prvé kroky po úmrtí, krátko; celý postup je na /informacie-pre-pozostalych */
  kroky?: { nadpis: string; text: string }[];
  /** kde firma pripravuje rozlúčky. Zdroj: miesta rozlúčok zo zverejnených
      parte za rok 2026 (tabuľka parte), nič sa nedomýšľa. */
  miesta?: { uvod: string; rok: string; obce: string[] };
  /** otázky navyše k trom spoločným, z reálnych hľadaní v Search Console */
  otazkyNavyse?: { q: string; a: string }[];
}

export const POBOCKY: Pobocka[] = [
  {
    slug: 'poprad',
    nazov: 'Paciga Poprad',
    ulica: 'Francisciho 3288/35',
    psc: '058 01',
    mesto: 'Poprad',
    mestoV: 'Poprade',
    telefon: '+421903596364',
    telefonPrevadzka: '+421949011012',
    email: 'pacigapp@gmail.com',
    nonstop: false,
    zatvara: '16:00',
    lead: 'Pobočka na Francisciho ulici. Pohrebné aj kamenárske služby na jednom mieste.',
    oPobocke:
      'V Poprade máme showroom, kde si popri rakvách, urnách a krížoch pozriete aj vzorky žuly. ' +
      'Je to jediná pobočka, kde sa dá výber pomníka a výber rakvy vybaviť pri jednom stole. ' +
      'Na osobné stretnutie je tu samostatné miesto, aby ste nemuseli nič riešiť postojačky.',
    vybavite: [
      { text: 'Výber rakvy, urny a kvetinovej výzdoby', href: '/pohrebne-sluzby/rakvy' },
      { text: 'Vzorky žuly a objednávka pomníka', href: '/kamenarstvo' },
      { text: '3D návrh pomníka pred výrobou', href: '/kamenarstvo#navrh' },
      { text: 'Smútkové poradenstvo a predpríprava pohrebu', href: '/pohrebne-sluzby/smutkove-poradenstvo' },
    ],
    fotoAlt: 'Interiér pobočky Poprad: showroom s urnami, krížmi a stolom na osobné stretnutie',
    title: 'Pohrebné služby Poprad | Paciga',
    description:
      'Pohrebná a kamenárska služba Paciga v Poprade, Francisciho 3288/35. ' +
      'Showroom s rakvami, urnami a vzorkami žuly. NON STOP prevoz zosnulých 0903 596 364.',
    kroky: [
      { nadpis: 'Úmrtie doma', text: 'Zavolajte 112. Operátor vyšle lekára na prehliadku. Po prehliadke zavolajte nám.' },
      { nadpis: 'Úmrtie v nemocnici', text: 'Ozve sa vám poverený zamestnanec nemocnice. Pohrebnú službu si vyberáte vy.' },
      { nadpis: 'Prevoz zosnulého', text: 'Zabezpečíme ho v ktorúkoľvek hodinu, aj v noci a cez víkend. Volajte 0903 596 364.' },
      { nadpis: 'Stretnutie na pobočke', text: 'Na Francisciho ulici prejdeme všetko pri jednom stole. Prineste občiansky preukaz zosnulého a svoj.' },
    ],
    miesta: {
      uvod:
        'Poslednú rozlúčku v Poprade pripravujeme najčastejšie v Dome smútku v Poprade-Veľkej. ' +
        'Cirkevné obrady pripravujeme aj v kostoloch v Spišskej Sobote a v Matejovciach.',
      rok: '2026',
      obce: [
        'Svit', 'Batizovce', 'Nový Smokovec', 'Tatranská Lomnica', 'Hozelec', 'Švábovce', 'Hôrka',
        'Spišský Štiavnik', 'Vikartovce', 'Spišské Bystré', 'Hranovnica', 'Liptovská Teplička', 'Vyšná Šuňava',
      ],
    },
    otazkyNavyse: [
      {
        q: 'Kde v Poprade býva posledná rozlúčka?',
        a: 'Rozlúčky, ktoré pripravujeme, bývajú najčastejšie v Dome smútku v Poprade-Veľkej. Cirkevný obrad býva v kostole. Miesto a termín dohodneme spolu s vami.',
      },
      {
        q: 'Zabezpečujete pohreby aj v okolí Popradu?',
        a: 'Áno. V roku 2026 sme pripravili rozlúčky napríklad vo Svite, v Batizovciach, v Novom Smokovci, v Tatranskej Lomnici a v Spišskom Bystrom. Zosnulého prevezieme v ktorúkoľvek hodinu.',
      },
      {
        q: 'Dá sa v Poprade vybrať aj pomník?',
        a: 'Áno. V showroome na Francisciho ulici sú vzorky žuly. Pred výrobou dostanete 3D návrh pomníka, aby ste videli, ako bude vyzerať.',
      },
    ],
  },
  {
    slug: 'spisska-bela',
    nazov: 'Paciga Spišská Belá',
    ulica: 'Letná 17',
    psc: '059 01',
    mesto: 'Spišská Belá',
    mestoV: 'Spišskej Belej',
    telefon: '+421903596364',
    email: 'info.paciga@gmail.com',
    nonstop: true,
    zatvara: '16:00',
    lead: 'Hlavná pobočka na Letnej ulici. Miesto, kde sa všetko začalo.',
    oPobocke:
      'Spišská Belá je hlavná pobočka firmy. 24. mája 2018 sme tu nadviazali na spoločnosť Archa Belá ' +
      'a odvtedy odtiaľto riadime všetky tri pobočky. ' +
      'Ako jediná je dostupná nepretržite, nielen v otváracích hodinách.',
    vybavite: [
      { text: 'Kompletné vybavenie pohrebu, aj mimo otváracích hodín', href: '/pohrebne-sluzby/rozlucka-a-pochovanie' },
      { text: 'Výber rakvy a smútočných vencov', href: '/pohrebne-sluzby/rakvy' },
      { text: 'Medzinárodný prevoz zosnulých', href: '/pohrebne-sluzby/medzinarodny-prevoz' },
      { text: 'Fakturačné a administratívne veci firmy' },
    ],
    fotoAlt: 'Interiér pobočky Spišská Belá: showroom s rakvami a vencami',
    title: 'Pohrebné služby Spišská Belá | Paciga',
    description:
      'Pohrebná a kamenárska služba Paciga v Spišskej Belej, Letná 17. Hlavná pobočka od roku 2018, ' +
      'dostupné nepretržite. NON STOP prevoz zosnulých 0903 596 364.',
  },
  {
    slug: 'liptovsky-mikulas',
    nazov: 'Paciga Liptovský Mikuláš',
    ulica: 'Ester Šimerovej Martinčekovej 4506/4',
    psc: '031 01',
    mesto: 'Liptovský Mikuláš',
    mestoV: 'Liptovskom Mikuláši',
    telefon: '+421903596364',
    telefonPrevadzka: '+421949011051',
    email: 'pacigalm@gmail.com',
    nonstop: false,
    zatvara: '16:30',
    lead: 'Pobočka na Ester Šimerovej Martinčekovej. Najzápadnejšia z našich troch.',
    oPobocke:
      'Liptovský Mikuláš je naša najzápadnejšia pobočka a pokrýva Liptov. ' +
      'Je tu recepcia a samostatné miesto na osobné stretnutie, kde v pokoji prejdeme, čo treba zariadiť. ' +
      'Prevoz zosnulého odtiaľto zabezpečíme v ktorúkoľvek hodinu, aj keď je pobočka zatvorená.',
    vybavite: [
      { text: 'Kompletné vybavenie pohrebu pre Liptov', href: '/pohrebne-sluzby/rozlucka-a-pochovanie' },
      { text: 'Výber rakvy, urny a kvetinovej výzdoby', href: '/pohrebne-sluzby/rakvy' },
      { text: 'Kamenárske práce a pomníky', href: '/kamenarstvo' },
      { text: 'Smútkové poradenstvo pri osobnom stretnutí', href: '/pohrebne-sluzby/smutkove-poradenstvo' },
    ],
    fotoAlt: 'Interiér pobočky Liptovský Mikuláš: recepcia a miesto na osobné stretnutie',
    title: 'Pohrebné služby Liptovský Mikuláš | Paciga',
    description:
      'Pohrebná a kamenárska služba Paciga v Liptovskom Mikuláši, Ester Šimerovej Martinčekovej 4506/4. ' +
      'NON STOP prevoz zosnulých 0903 596 364.',
  },
];

/** Pobočka podľa adresy stránky. */
export const pobockaPodlaSlug = (slug: string) => POBOCKY.find((p) => p.slug === slug);

/** Odkaz na firemný záznam pobočky na mapách, nie na adresu ulice. */
export const mapaOdkaz = (p: Pobocka) =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Pohrebné a kamenárske služby Paciga ' + p.mesto);

const DNI = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function adresa(p: Pobocka) {
  return {
    '@type': 'PostalAddress',
    streetAddress: p.ulica,
    postalCode: p.psc,
    addressLocality: p.mesto,
    addressCountry: 'SK',
  };
}

/* Kancelária má Po až Pi od 8:00, zatvára podľa pobočky (LM 16:30,
   ostatné 16:00, pole zatvara). Spišská Belá je dostupná nepretržite,
   tam ide sedem dní od polnoci do polnoci. */
function hodiny(p: Pobocka) {
  if (p.nonstop) {
    return [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [...DNI, 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59',
      },
    ];
  }
  return [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: DNI,
      opens: '08:00',
      closes: p.zatvara,
    },
  ];
}

/*
 * Súradnice pobočiek z pinov profilov v Google Mapách (SEO audit 4. 11. 2026).
 * Nie sú vymyslené: sú to tie isté body, kam navigujú Mapy. Overiť s klientom
 * pri prístupe k profilom (fáza 4).
 */
const GEO: Record<string, [number, number]> = {
  poprad: [49.0535985, 20.3005346],
  'spisska-bela': [49.1883911, 20.4593225],
  'liptovsky-mikulas': [49.0845532, 19.6090482],
};

/** Jedna identita firmy a pobočiek naprieč celým webom. */
export const firmaId = (zaklad: string) => new URL('/', zaklad).href + '#firma';
export const pobockaId = (zaklad: string, p: Pobocka) => new URL('/', zaklad).href + '#pobocka-' + p.slug;

/**
 * Pobočka ako samostatná prevádzka (LocalBusiness). SEO oprava 10. 11. 2026:
 * predtým typ FuneralHome, ktorý v schema.org neexistuje, a pobočky ako
 * „oddelenia“ prevádzky v Spišskej Belej. Podtyp pre pohrebníctvo neexistuje.
 */
export function pobockaUzol(zaklad: string, p: Pobocka, obrazok?: string) {
  const geo = GEO[p.slug];
  return {
    '@type': 'LocalBusiness',
    '@id': pobockaId(zaklad, p),
    name: p.nazov,
    url: new URL('/' + p.slug, zaklad).href,
    parentOrganization: { '@id': firmaId(zaklad) },
    address: adresa(p),
    ...(geo ? { geo: { '@type': 'GeoCoordinates', latitude: geo[0], longitude: geo[1] } } : {}),
    telephone: p.telefon,
    email: p.email,
    openingHoursSpecification: hodiny(p),
    areaServed: { '@type': 'City', name: p.mesto },
    image: obrazok ?? new URL('/og/asset-07.jpg', zaklad).href,
    hasMap: mapaOdkaz(p),
  };
}

/** Všetky tri pobočky (domovská stránka a /kontakt). */
export function pobockyLd(zaklad: string) {
  return { '@context': 'https://schema.org', '@graph': POBOCKY.map((p) => pobockaUzol(zaklad, p)) };
}

/**
 * Firma ako celok (Organization) so sídlom podľa obchodného registra.
 * name = značka „Paciga“ (zhodne s WebSite), právny názov v legalName.
 * Pobočky sa na firmu odkazujú cez parentOrganization a @id.
 *
 * @param zaklad absolútny základ webu (Astro.site), s lomkou na konci
 */
export function firmaLd(zaklad: string) {
  const url = new URL('/', zaklad).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': firmaId(zaklad),
    name: FIRMA.znacka,
    legalName: FIRMA.pravnyNazov,
    description: FIRMA.popis,
    url,
    telephone: FIRMA.telefon,
    email: FIRMA.email,
    foundingDate: FIRMA.zalozena,
    vatID: FIRMA.icDph,
    identifier: { '@type': 'PropertyValue', propertyID: 'IČO', value: FIRMA.ico },
    image: new URL('/og/asset-07.jpg', zaklad).href,
    /* Logo pre Google (panel firmy). Biele logo na tmavom pozadí,
       lebo samotné biele logo by na bielom podklade Googlu zmizlo. */
    logo: new URL('/logo.png', zaklad).href,
    sameAs: FIRMA.socialne,
    address: {
      '@type': 'PostalAddress',
      streetAddress: FIRMA.sidlo.ulica,
      postalCode: FIRMA.sidlo.psc,
      addressLocality: FIRMA.sidlo.mesto,
      addressCountry: 'SK',
    },
    areaServed: POBOCKY.map((p) => ({ '@type': 'City', name: p.mesto })),
    /* NON STOP linka je to najdôležitejšie, čo o firme treba vedieť:
       prevoz zosnulých beží 24 hodín denne, každý deň v roku. */
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'emergency',
        name: 'NON STOP prevoz zosnulých',
        telephone: FIRMA.telefon,
        availableLanguage: ['sk'],
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [...DNI, 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        },
      },
    ],
  };
}

/** Drobčeky pre vyhľadávače: [názov, cesta], posledná položka je aktuálna stránka. */
export function drobcekyLd(zaklad: string, polozky: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: polozky.map(([name, cesta], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: new URL(cesta, zaklad).href,
    })),
  };
}

/** Web ako taký. Dáva vyhľadávaču názov webu namiesto odhadu z domény. */
export function webLd(zaklad: string) {
  const url = new URL('/', zaklad).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': url + '#web',
    url,
    name: FIRMA.znacka,
    alternateName: ['Pohrebné a kamenárske služby Paciga', 'paciga.sk'],
    inLanguage: 'sk-SK',
    publisher: { '@id': url + '#firma' },
  };
}
