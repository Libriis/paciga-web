# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Verejný web.** Pozostalí z podtatranského regiónu. Vek 35 až 75 rokov, jadro 45 až 65. Mierna prevaha žien pri rozhodovaní. Najčastejšia situácia: zomrel rodič alebo manžel. Človek je v šoku, unavený a nemá silu rozhodovať. Niekedy hľadá telefón v noci.

Dve modelové persóny zo vstupnej analýzy značky:
- Žena, 52 rokov, „tichá opora rodiny“. Chce dôstojný pohreb bez chýb a pokoj v rodine.
- Muž, 48 rokov, „zodpovedný rozhodovateľ“. Chce rýchle a správne vybavenie a kontrolu nad postupom.

Najcennejší segment podľa analýzy: dospelé deti vo veku 40 až 55 rokov.

Ďalší návštevníci webu:
- príbuzní a známi, ktorí hľadajú parte, termín rozlúčky, zapália sviečku alebo napíšu kondolenciu,
- ľudia, ktorí plánujú pomník alebo hrobku (kamenárstvo),
- záujemcovia o spomienkové šperky.

**Administrácia (/admin).** Zamestnanci kancelárie Paciga. Vedú zákazky (jeden pohreb = jedna zákazka), parte, kondolencie, aktuality, kontakty a štatistiky. Prístup má hlavný správca a redaktori s právami po sekciách. Počet ľudí a ich roly sú **otvorené**.

## Product Purpose

Web má pozostalému v ťažkej chvíli rýchlo dať kontakt a istotu, že sa o všetko postará niekto kompetentný. Hlavný úspech je hovor z webu (udalosť `telefon_klik`). Druhý je odoslaný dopyt z formulára (`dopyt_odoslany`).

Ďalšie úlohy webu:
- zverejniť parte so sviečkou, kondolenciami, mapou a zdieľaním,
- vysvetliť postup po úmrtí (stránka Informácie pre pozostalých),
- predstaviť služby, kamenárstvo, šperky a tri pobočky,
- dostať Paciga vyššie vo vyhľadávaní pre „pohrebná služba [mesto]“.

Admin šetrí kancelárii čas a papiere: checklist krokov podľa zákona 131/2010, termíny, dokumenty, parte na web jedným klikom, dopyt na zákazku jedným klikom.

## Positioning

Paciga nepredáva pohreb. Preberá starosť v momente, keď rodina nevládze rozhodovať. Hlavná myšlienka z analýzy: „Nemusíte myslieť na nič.“

Čím sa líši (podľa analýzy a stránky O nás):
- poriadok a systém, ktorý je vidieť: čisté priestory, jednotný odev, biele vozidlá Mercedes,
- dôvera vzniká z ľudí a ich správania, nie zo zoznamu služieb,
- dôstojnosť bez pátosu, empatia bez hrania na city,
- pohrebné služby aj kamenárstvo pod jednou strechou, tri pobočky pod Tatrami.

Archetyp: Ochranca s prvkami Autority. Odborník, ktorému klient zverí vážnu vec. Nie kamarát.

## Operating Context

- Pobočky: Poprad (Francisciho 3288/35, showroom), Spišská Belá (Letná 17), Liptovský Mikuláš (Ester Šimerovej Martinčekovej 4506/4). Zdroj pravdy pre adresy, čísla a hodiny je `src/data/firma.ts`.
- NON STOP linka: 0903 596 364. Kancelárie Po až Pi od 8:00.
- Pozostalý najčastejšie volá. Formulár je druhá cesta.
- Parte zdieľajú rodiny na Facebooku a WhatsAppe. Staré adresy `*.html` presmerúva middleware.
- Šperky sa neobjednávajú online. Hotový šperk si zákazník preberie na pobočke, kde si ho objednal.
- Kancelária pracuje v admine aj z mobilu (foto a sken dokladov k zákazke).

## Capabilities and Constraints

**Stack.** Astro 5, Supabase (región EU, RLS), Vercel s automatickým nasadením, Resend na e-maily. Admin je klientsky (React ostrovy), prihlásenie cez Supabase Auth.

**Verejné stránky.** Úvod, Pohrebné služby a 15 podstránok služieb, Kamenárstvo, Šperky, O nás, Kontakt, Informácie pre pozostalých, Aktuality a články, Opustili nás, parte, stránka každej pobočky, Ochrana osobných údajov, 404.

**Meranie.** GTM a Meta Pixel s Conversions API sa spustia až po súhlase s cookies. Zoznam udalostí je v `GTM-UDALOSTI.md`. Vlastné počítadlo návštev a Web Vitals z terénu.

**Obmedzenia.**
- Web musí fungovať aj bez databázy (fallback dáta, zdvorilá chyba formulára).
- Kondolencie sa zverejnia až po schválení v admine.
- Sviečky chráni podpis (HMAC) a limit 1 sviečka na IP a deň.
- Bezpečnosť podľa OWASP ASVS 5.0 úroveň 2, prísne CSP hlavičky vo `vercel.json`.
- Meta zaradila doménu do kategórie Personal hardship. Časť dát z webu blokuje.
- Lokálny `npm run build` na Windows padá pre diakritiku v ceste. Build overovať na Verceli alebo v kópii bez diakritiky.

**Otvorené.**
- Počet používateľov adminu a ich roly.
- Fakturácia: stačí podklad, alebo napojenie na účtovný systém.
- Checklist krokov overiť s klientom proti reálnemu postupu.
- Fáza 2 a 3 CRM (PDF splnomocnenie, ranný e-mail, cenník a kalkulácie) nie sú postavené.

## Brand Commitments

- Názov: Paciga. Bez „s.r.o.“ v komunikácii. Právny názov len v pätičke a právnych textoch.
- Claimy: „Paciga, keď na blízkosti záleží.“ (hlavný) a „Paciga, ľudskosť, dôstojnosť, empatia.“
- Tagline šperkov: „Nikdy nezabudnem.“
- Tón: pokojný, istý, ľudský, profesionálny. Krátke vety. Bez výkričníkov.
- Web vyká. Sociálne siete tykajú. Tieto dva registre sa nemiešajú.
- Zakázané: predajný tón, agresívne CTA, ceny v hero, „bez záväzku“, „chápeme vašu bolesť“ a podobné klišé, „sme najlepší“, citové vydieranie, moralizovanie, obhajovanie ceny, ospravedlňovanie sa za prácu.
- Preferované formulácie: „Postaráme sa o všetko.“, „Dôstojne. Pokojne. Spoľahlivo.“
- Žiadne emoji. Povolené len funkčné 📍 pred adresou.
- Telefónne číslo je vždy veľké a klikateľné.
- Len reálne fotky a zábery. Žiadny stock, žiadne hrané scény obradu.
- Logo sa nikdy nekreslí. Vždy reálny súbor (cesty v `../brand/DESIGN.md`).
- O viere Paciga informuje a neberie stranu.

## Evidence on Hand

- Založená 24. 5. 2018 v Spišskej Belej ako nástupca Archa Belá s.r.o. (stránka O nás).
- Viac ako 3 000 vybavených pohrebov (potvrdené klientom 3. 7. 2026).
- Jediný člen asociácie SAPAKS v podtatranskom regióne (stránka O nás).
- Recenzie z Google v `src/data/recenzie.ts`. Hodnotenie 5,0 sa drží ručne. Počet recenzií klient **nepotvrdil**, preto nie je v schema.org.
- Reálne fotky: pobočky, autá, fotenie v Liptovskom Mikuláši, studiové fotky šperkov.
- 21 článkov zo starého webu, parte zo starého webu aj z Moderného pohrebníctva.
- Logá partnerov ako biele siluety.
- „Najkrajšia pohrebná limuzína na Slovensku“ je len v starom design brief. Zdroj ocenenia **nie je overený**. Nepoužívať bez dokladu.
- Súradnice pobočiek nemáme. Nevymýšľať.

## Product Principles

1. Telefón najprv. Kto je v kríze, musí číslo nájsť do pár sekúnd na každej stránke.
2. Preberáme starosť, nepredávame. Každý text a každá výzva znižuje tlak, nikdy ho nezvyšuje.
3. Poriadok ukazujeme, nesľubujeme. Dôkaz robia reálne fotky, ľudia a fakty, nie prívlastky.
4. Dôstojnosť bez pátosu. Ani chlad, ani hraný smútok.
5. Len overené fakty. Čo klient nepotvrdil, na web nejde.

## Accessibility & Inclusion

- Cieľ: WCAG 2.2 AA (rozhodnutie Tomáša 23. 11. 2026).
- Publikum je staršie a často v strese. Telo textu aspoň 16 px, vysoký kontrast, plytká navigácia.
- Mobilný štandard: dotykové plochy aspoň 44 px, text aspoň 14 px.
- Web musí fungovať bez myši a so zníženým pohybom (reduced-motion).
