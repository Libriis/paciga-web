/* Generovane: skripty/parte-digital/build-konf-studio.py zo sablony konf-studio-template.html. Neupravovat rucne. */

/* ADMIN = internal version at paciga.sk/admin/parte/vytvorit: starts empty, loads and saves a record, makes the PDF */
const ADMIN = window.PARTE_ADMIN || null;
const IMG = ADMIN ? ADMIN.nahlady : null;

/* motives: colours, and per orientation (P = na výšku, L = na šírku) the text zone
   (x, y, w, h as share of the sheet) and one image per colour */
const POVODNA = (c) => [['Pôvodná', c]];
const MOTIVY = [
  { id: 'stuha', os: 1, nazov: 'Smútočná stuha', farby: [['Čierna', '#141414'], ['Grafitová', '#33373d'], ['Tmavomodrá', '#1c2944']],
    P: { zona: [0.21, 0.335, 0.58, 0.455], img: ['06', '06-grafit', '06-modra'] },
    L: { zona: [0.14, 0.375, 0.72, 0.325], img: ['06L', '06L-grafit', '06L-modra'] } },
  { id: 'ornament', os: 1, nazov: 'Ornamentálny rám', farby: [['Čierna', '#141414'], ['Zlatá', '#7a5a24'], ['Strieborná', '#7c8088']],
    P: { zona: [0.15, 0.275, 0.70, 0.5], img: ['11', '11-zlata', '11-strieborna'] },
    L: { zona: [0.2, 0.37, 0.6, 0.45], img: ['11L', '11L-zlata', '11L-strieborna'] } },
  { id: 'brana', nazov: 'Cintorínska brána', farby: [['Sivá', '#8c8c8c'], ['Béžová', '#c7b994'], ['Fialová', '#a0849a']],
    L: { zona: [0.36, 0.2, 0.56, 0.74], img: ['18', '19', '20'] } },
  { id: 'socha', nazov: 'Kríž so sochou', farby: [['Strieborná', '#9a9a9a'], ['Béžová', '#c9a66e']],
    L: { zona: [0.38, 0.15, 0.46, 0.72], img: ['10', '09'] } },
  { id: 'hrob', nazov: 'Hrob v tráve', farby: [['Čierna', '#1a1a1a'], ['Béžová', '#c4a56e']],
    L: { zona: [0.4, 0.06, 0.52, 0.7], img: ['16', '17'] } },
  { id: 'anjelik', nazov: 'Anjelik so srdcom', farby: POVODNA('#d8d8d8'), L: { zona: [0.32, 0.07, 0.62, 0.86], img: ['01'] } },
  { id: 'pieta', nazov: 'Pieta', farby: POVODNA('#9d9d9d'), L: { zona: [0.5, 0.1, 0.4, 0.74], img: ['07'] } },
  { id: 'zapad', nazov: 'Kríž pri západe slnka', farby: POVODNA('#e88a3c'), glow: true, L: { zona: [0.42, 0.08, 0.52, 0.84], img: ['13'] } },
  { id: 'maria', nazov: 'Panna Mária', farby: POVODNA('#c9c9c9'), L: { zona: [0.25, 0.08, 0.68, 0.84], img: ['14'] } },
  { id: 'kristus', nazov: 'Kristus v medailóne', farby: POVODNA('#b5aea6'), glow: true, L: { zona: [0.18, 0.24, 0.76, 0.7], img: ['15'] } },
  { id: 'ladie', nazov: 'Ľalie a modlitba', farby: POVODNA('#e8e4e0'), P: { zona: [0.08, 0.17, 0.62, 0.42], img: ['05'] } },
  { id: 'ruza', nazov: 'Červená ruža', farby: POVODNA('#b3261e'), P: { zona: [0.12, 0.36, 0.76, 0.56], img: ['04'] } },
  { id: 'kriz-trava', nazov: 'Kríž v tráve', farby: POVODNA('#202020'), P: { zona: [0.13, 0.07, 0.74, 0.43], img: ['03'] } },
  { id: 'klavir', nazov: 'Klavír a ruža', farby: POVODNA('#b9b9b9'), P: { zona: [0.09, 0.42, 0.62, 0.53], img: ['02'] } },
  { id: 'kriz-ladie', nazov: 'Kríž s ľaliami', farby: POVODNA('#2a2a2a'), P: { zona: [0.12, 0.41, 0.76, 0.46], img: ['08'] } },
  { id: 'ziara', nazov: 'Kríž v žiare', farby: POVODNA('#e8c547'), glow: true, P: { zona: [0.13, 0.45, 0.74, 0.42], img: ['12'] } },
];
const ORIENT = [['P', 'Na výšku'], ['L', 'Na šírku']];
const INKY = [['#1c1c1c', 'Čierna'], ['#4a4d52', 'Grafitová'], ['#1c2944', 'Tmavomodrá'], ['#5e4620', 'Hnedá']];
const FORMATY = [['A5', 'A5 · polovica bežného papiera'], ['A4', 'A4 · bežný papier']];
const SYMBOLY = [['kriz', 'Kríž'], ['ziadny', 'Bez symbolu']];
const FOTKY = [['ziadna', 'Bez fotky'], ['oval', 'Ovál'], ['obdlznik', 'Obdĺžnik']];
const PISMA = [['patkove', 'Klasické'], ['pisane', 'Písané'], ['moderne', 'Moderné']];
const POBOCKY = ['Poprad', 'Spišská Belá', 'Liptovský Mikuláš'];
/* the office's numbered catalogue of parte texts (parte/text-parte/texty-parte.json):
   n, kat, t, src, g ('m' / 'z' = wording fits only a man / a woman), par (twin text for the other gender),
   tm / tz (wording per gender), {krstne} = first name of the deceased */
const TEXTY = [
 {
  "n": 1,
  "kat": "matka",
  "src": "",
  "t": "Najväčšia láska na svete umiera,\nkeď oko matkino navždy sa zaviera.",
  "g": "z"
 },
 {
  "n": 2,
  "kat": "matka",
  "src": "",
  "t": "Tíško žila, tíško odišla,\nskromná vo svojom živote,\nveľká vo svojej láske a dobrote.",
  "g": "z"
 },
 {
  "n": 3,
  "kat": "matka",
  "src": "",
  "t": "Odišla s tvárou krásnou, usmievavou,\nbez tieňa smrti na zomknutých perách.\nPokorná cestou života,\npokorná v smrti dverách.",
  "g": "z"
 },
 {
  "n": 4,
  "kat": "matka",
  "src": "",
  "t": "Zajtra si ľahneš ku koreňom,\nsestersky ovinú Ti telo.\nTým, ktorých opúšťaš,\nuž srdce zaplakalo,\nvďaka ti mama za všetko…",
  "g": "z"
 },
 {
  "n": 5,
  "kat": "matka",
  "src": "",
  "t": "Dohasli tie jej milé oči,\ndopracovali jej zlaté ruky,\ndotĺklo jej šľachetné srdce,\nodišla tam, odkiaľ niet návratu.",
  "g": "z",
  "par": 41
 },
 {
  "n": 6,
  "kat": "matka",
  "src": "",
  "t": "Zotri slzy,\nzahoj žiaľ,\nsirotám, čo mamu vzal.",
  "g": "z"
 },
 {
  "n": 7,
  "kat": "matka",
  "src": "",
  "t": "Bez Teba slnko nám nesvieti,\nveď slzy zatrú aj krásu neba,\nkam naše oči pohliadnu,\nvšade hľadajú len Teba.",
  "g": "z"
 },
 {
  "n": 8,
  "kat": "matka",
  "src": "",
  "t": "Neplačte, že som odišla,\nten kľud a mier mi prajte,\nlen v srdci večnú pamiatku\nsi na mňa zachovajte.",
  "g": "z",
  "par": 50
 },
 {
  "n": 9,
  "kat": "matka",
  "src": "",
  "t": "Šepkám si slovo mama,\nmodlitbu pre dušu,\nvietor čo zhodil lístie\na čas čo vzal Ťa mama,\nuž nikto nenapíše.\nTvoj úsmev na perách\nstratený v márnosti,\nja blúdim svetom a zas\nšepkám to slovo mama,\nmodlitbu pre dušu.",
  "g": "z"
 },
 {
  "n": 10,
  "kat": "matka",
  "src": "",
  "t": "V srdciach našich tichá bolesť vládne,\nv slzách a spomienkach zrak sa stratí.\nDnes sa lúčime so slnkom života,\nS mamou, ktorú nám osud vzal v čase.",
  "g": "z"
 },
 {
  "n": 11,
  "kat": "otec",
  "src": "",
  "t": "Šepkám si slovo ocko, modlitbu pre dušu…\nvietor, čo zhodil lístie a čas čo vzal Ťa ocko,\nuž nikto nenapíše.\nTvoj úsmev na perách stratený v márnosti.\nJa blúdim svetom\na zas šepkám slovo ocko, modlitbu pre dušu…",
  "g": "m"
 },
 {
  "n": 12,
  "kat": "otec",
  "src": "",
  "t": "Života kniha zavrela sa,\npísaná srdcom, krvou zo žíl.\nZápis v nej zlatým písmom hlása,\nže otec čestne život dožil.\nNech jeho telo v rodnej hrude,\nv pokojnom spánku odpočíva.\nV pamäti našej žiariť bude\npamiatka jeho stále živá.",
  "g": "m"
 },
 {
  "n": 13,
  "kat": "otec",
  "src": "",
  "t": "Prišiel som povedať pár vecí.\nHolou vetou.\nNič viac, len svedok slávy života.",
  "g": "m"
 },
 {
  "n": 14,
  "kat": "otec",
  "src": "",
  "t": "Hoc umriem, nezarastie stopa,\nľudia si so mnou v mysli postoja,\nozvem sa v spomienkach\na do reči vpadnem kamarátom pri práci\na do snov deťom, žene do stonu.",
  "g": "m"
 },
 {
  "n": 15,
  "kat": "otec",
  "src": "",
  "t": "Po bolesti odpočívam v pokoji nerušene,\nv tieni ruží prelína sa s vôňou moje večné snenie.\nZaspomína si snáď na mňa potomstvo,\nalebo či zapomenie?\nNezomrel ten, čo v srdciach žil láskou pre ne.",
  "g": "m"
 },
 {
  "n": 16,
  "kat": "otec",
  "src": "",
  "t": "Opúšťam všetko, čo mi bolo drahé,\nrodinu milovanú, krásu rodnej zeme,\nsvieže rána i smutné tiché noci\na odchádzam tam, kde všetci raz\nvečný pokoj mať budeme.",
  "g": "m"
 },
 {
  "n": 17,
  "kat": "otec",
  "src": "",
  "t": "Tisíc sĺz mi stieklo, po tvári odkedy si odišiel\na smútok sa prikradol, aby do mojich dní vošiel.\nUž nikdy nebudem s tebou ako kedysi,\npovedz mi otec, teraz kde si?",
  "g": "m"
 },
 {
  "n": 18,
  "kat": "otec",
  "src": "",
  "t": "Znamenal si pre mňa tak veľa,\nbol si všetkým, čím som aj ja chcel byť.\nVďaka otec…\n…za to, že si bol pri mojich prvých krokoch,\n…za to, že si vždy bol nablízku, aby si mi utrel slzy,\n…za to, že si bol, si a vždy budeš v hĺbke môjho srdca!",
  "g": "m"
 },
 {
  "n": 19,
  "kat": "biblia",
  "src": "Mat. 26, 42",
  "t": "Otče môj, ak nie je možné,\naby ma minul tento kalich\na musím ho vypiť,\nnech sa stane tvoja vôľa."
 },
 {
  "n": 20,
  "kat": "biblia",
  "src": "1 Tim. 6,12",
  "t": "Bojuj dobrý boj viery,\npevne sa drž večného života,\ndo ktorého si povolaný\na vyznal si dobré vyznanie\npred mnohými svedkami."
 },
 {
  "n": 21,
  "kat": "biblia",
  "src": "Mat. 5, 6",
  "t": "Blahoslavení, ktorí lačnia a žíznia\npo spravodlivosti,\nlebo oni nasýtení budú."
 },
 {
  "n": 22,
  "kat": "biblia",
  "src": "",
  "t": "Ó, Pane, daj mi spočinutie večné a ukáž mi cestu,\nbo ja v tichom zabudnutí končím svoju púť\na odchádzam navždy od tých, ktorí ma milovali.\nNeplačte - budem navždy s Vami, lebo som Vás\nv hĺbke svojho uboleného srdca mal rád…",
  "g": "m"
 },
 {
  "n": 23,
  "kat": "biblia",
  "src": "Luk. 23, 42",
  "t": "Ježišu, rozpomeň sa na mňa,\nkeď prídeš do svojho kráľovstva."
 },
 {
  "n": 24,
  "kat": "biblia",
  "src": "Žalm 9, 11",
  "t": "V Teba dúfajú tí, čo znajú Tvoje meno,\nlebo Ty neopustíš tých, čo hľadajú Ťa, Hospodine."
 },
 {
  "n": 25,
  "kat": "biblia",
  "src": "Ján 3, 16",
  "t": "Lebo tak Boh miloval svet,\nže dal svojho jednorodeného Syna,\naby nik nezahynul, ale aby večný\nživot mal každý, kto verí v neho."
 },
 {
  "n": 26,
  "kat": "biblia",
  "src": "2 Tim. 4, 7-8",
  "t": "Dobrý boj som dobojoval,\nbeh som dokončil, vieru som zachoval.\nUž mi je pripravený veniec spravodlivosti,\nktorý mi dá v onen deň Pán spravodlivý sudca."
 },
 {
  "n": 27,
  "kat": "biblia",
  "src": "1 Ján 3, 16",
  "t": "V tom sme poznali lásku Božiu,\nže Syn Boží život položil za nás."
 },
 {
  "n": 28,
  "kat": "biblia",
  "src": "Mat. 5, 8",
  "t": "Blahoslavení čistého srdca,\nlebo oni Boha uvidia."
 },
 {
  "n": 29,
  "kat": "biblia",
  "src": "Žalm 31, 6",
  "t": "Svojho ducha zverujem do tvojej ruky.\nVykúpil si ma, Hospodine, verný Bože."
 },
 {
  "n": 30,
  "kat": "biblia",
  "src": "Mt. 11, 28-29",
  "t": "Poďte ku mne všetci,\nktorí sa namáhate a ste preťažení;\nja vám dám odpočinúť.\nVezmite na seba moje jarmo\na učte sa odo mňa, lebo som tichý\na pokorný srdcom,\na nájdete odpočinutie pre svoje duše."
 },
 {
  "n": 31,
  "kat": "biblia",
  "src": "Žalm 138, 3",
  "t": "V deň, keď som volal, vyslyšal si ma,\ndodal si odvahy a sily mojej duši."
 },
 {
  "n": 32,
  "kat": "biblia",
  "src": "Žalm 27, 1",
  "t": "Hospodin je moje svetlo\na moja spása."
 },
 {
  "n": 33,
  "kat": "biblia",
  "src": "Mat. 6, 10",
  "t": "Buď vôľa Tvoja…"
 },
 {
  "n": 34,
  "kat": "vseobecne",
  "src": "",
  "t": "Zhasla ti hviezda?\nNie, ona žiari.\nOdišiel Ti život snáď?\nNie, ostane v pamäti."
 },
 {
  "n": 35,
  "kat": "vseobecne",
  "src": "",
  "t": "Nezomrel som,\nlebo viem,\nže budem žiť v srdciach tých,\nktorí ma milovali.",
  "g": "m",
  "par": 64
 },
 {
  "n": 36,
  "kat": "vseobecne",
  "src": "",
  "t": "Neplačte za mnou,\nten kľud mi doprajte,\npo práci chcem tíško spať,\nlen večnú spomienku\nsi na mňa zachovajte."
 },
 {
  "n": 37,
  "kat": "vseobecne",
  "src": "",
  "t": "Neumiera, kto v milujúcich\nsrdciach žije naďalej."
 },
 {
  "n": 38,
  "kat": "vseobecne",
  "src": "",
  "t": "Zmĺkli ústa, slza vraví,\nna nej myseľ sa zastaví.\nPrešla zima, aj to jaro\nta preč, ta preč\nsa ubralo."
 },
 {
  "n": 39,
  "kat": "vseobecne",
  "src": "",
  "t": "Padajú hviezdy, aj my padneme,\nvädnú tie kvety, aj my zvädneme\na klenoty hruda kryje.\n\nAle tie hviezdy predsa svietili\na pekný život tie kvety žili\na diamant v hrude nezhnije."
 },
 {
  "n": 40,
  "kat": "vseobecne",
  "src": "",
  "t": "Lúčim sa s Vami moji milí,\nruky stisk už Vám nemôžem dať.\nSrdce mi dotĺklo, odišli sily,\nlúčim sa s každým, kto ma mal rád."
 },
 {
  "n": 41,
  "kat": "vseobecne",
  "src": "",
  "t": "Dohasli tie jeho milé oči,\ndopracovali jeho zlaté ruky,\ndotĺklo jeho šľachetné srdce,\nodišiel tam, odkiaľ nie je návratu.",
  "g": "m",
  "par": 5
 },
 {
  "n": 42,
  "kat": "vseobecne",
  "src": "P. O. Hviezdoslav",
  "t": "Pozdravujem Vás, lesy,\nhory, pri odobierke\nna stokrát!"
 },
 {
  "n": 43,
  "kat": "vseobecne",
  "src": "",
  "t": "Všetko sa pominie,\nlen stopy Tvojej statočnej práce,\nlásky a obetavosti navždy ostanú…\nBudeš žiť v spomienkach tých,\nktorí Ťa mali radi."
 },
 {
  "n": 44,
  "kat": "vseobecne",
  "src": "",
  "t": "Pravú hodnotu klenotu\nsi uvedomujeme najväčšmi vtedy,\nkeď ho strácame…"
 },
 {
  "n": 45,
  "kat": "vseobecne",
  "src": "",
  "t": "Smrti sa nebojím,\nsmrť nie je zlá,\nlen umieranie je ťažké."
 },
 {
  "n": 46,
  "kat": "vseobecne",
  "src": "",
  "t": "Zhasli oči, ktoré nám boli tak drahé,\ndotĺklo srdce, ktoré sme mali tak radi,\nstuhli ruky, ktoré pre nás tak pilne\npracovali."
 },
 {
  "n": 47,
  "kat": "vseobecne",
  "src": "",
  "t": "Kto žije v pamäti svojich živých,\nten neumrel, ten len vzdialil sa."
 },
 {
  "n": 48,
  "kat": "vseobecne",
  "src": "",
  "t": "Až umriem, nič na tomto svete\nsa nestane a nezmení,\nlen niekoľko sŕdc sa zachveje\nv rose, ako k ránu kvetiny…"
 },
 {
  "n": 49,
  "kat": "vseobecne",
  "src": "",
  "t": "Potichu znášame veľkú bolesť\nza Tebou,\nv spomienkach žiješ\nv nás naveky."
 },
 {
  "n": 50,
  "kat": "vseobecne",
  "src": "",
  "t": "Neplačte, že som odišiel,\nten kľud a mier mi prajte\na v srdci večnú spomienku\nsi na mňa zachovajte.",
  "g": "m",
  "par": 8
 },
 {
  "n": 51,
  "kat": "vseobecne",
  "src": "",
  "t": "Lúčim sa s Tebou rodina,\naj s Vami, priatelia moji,\nprišla už moja hodina,\nspomienka nech nás navždy spojí."
 },
 {
  "n": 52,
  "kat": "vseobecne",
  "src": "",
  "t": "Srdce unavené prestalo biť,\nnebolo lieku, aby si mohol žiť.\nČas plynie, život ide v diaľ,\nnám po tebe ostala len veľká\nbolesť a žiaľ.",
  "g": "m",
  "par": 61
 },
 {
  "n": 53,
  "kat": "vseobecne",
  "src": "",
  "t": "Všetko, čo žije po mne v mojom mene\nv práci a v láske, to ma pripomenie."
 },
 {
  "n": 54,
  "kat": "vseobecne",
  "src": "",
  "t": "Keď sa jeseň života\nstane bolestivou únavou,\nsmrť ťa učičíka\nmilosrdnou kolískou…"
 },
 {
  "n": 55,
  "kat": "vseobecne",
  "src": "",
  "t": "…dotĺklo srdce\nten vulkán lásky\nNEBIJE…"
 },
 {
  "n": 56,
  "kat": "vseobecne",
  "src": "Tvoji najbližší",
  "t": "Je taká chvíľa,\nkeď končí život - začína spomienka.\nJe taká chvíľa,\nkeď kostolné zvony neprehlušia potoky\ncengajúcich sĺz.\nJe taká chvíľa,\ntá chvíľa je tu - {krstne}.\nSkončil sa tvoj život - začína spomienka.\nZačína spomienka\na bude dlhá - nekonečná."
 },
 {
  "n": 57,
  "kat": "vseobecne",
  "src": "",
  "t": "Stíchlo navždy srdce zlaté,\nzhasol v Tvojich očiach svit,\nťažko nám tu bude bez Teba žiť."
 },
 {
  "n": 58,
  "kat": "vseobecne",
  "src": "",
  "t": "Život a smrť, v nich nikdy nie si sám,\nTvoj odchod žije s nami.\nAj trýzeň smútku do nádejí prekvitá.\nTy žiješ v nás - my v Tebe, nie sme sami.",
  "g": "m"
 },
 {
  "n": 59,
  "kat": "vseobecne",
  "src": "",
  "t": "Presadili kvietok zo slnca do tieňu,\nkvietok s bolesťou pozerá na horu zelenú.\nPozerá, pozerá, ak schne, tak vyschýna:\nČi sa všetko má veseliť, len ja nie jediná?!",
  "g": "z"
 },
 {
  "n": 60,
  "kat": "vseobecne",
  "src": "",
  "t": "Láska nezomiera, ľudia áno.\nNechajte ma ísť...\nNajviac mi dokážete lásku,\nkeď ma necháte žiť vo svojich srdciach,\nmysliach a dobrých skutkoch."
 },
 {
  "n": 61,
  "kat": "vseobecne",
  "src": "",
  "t": "Boľavé srdce prestalo biť,\nnebolo lieku, aby si mohla žiť.",
  "g": "z",
  "par": 52
 },
 {
  "n": 62,
  "kat": "vseobecne",
  "src": "",
  "t": "Už som svoj kríž\nvyniesol až hore na Golgotu,\na tak Ti drahý Ježiš\nodovzdávam svoju dušu.",
  "g": "m"
 },
 {
  "n": 63,
  "kat": "vseobecne",
  "src": "",
  "t": "Už stíchlo všetko vôkol\na srdce prestalo biť.\nMy musíme s Tebou\nna tomto svete, drahý otecko (drahá mamka),\nsa rozlúčiť.",
  "tm": "Už stíchlo všetko vôkol\na srdce prestalo biť.\nMy musíme s Tebou\nna tomto svete, drahý otecko,\nsa rozlúčiť.",
  "tz": "Už stíchlo všetko vôkol\na srdce prestalo biť.\nMy musíme s Tebou\nna tomto svete, drahá mamka,\nsa rozlúčiť."
 },
 {
  "n": 64,
  "kat": "vseobecne",
  "src": "",
  "t": "Boh ma volá a ja sa lúčim s Vami.\nNeodchádzam, nezomrela som,\nlebo viem, že budem žiť stále\nv srdciach tých, ktorí ma\nnikdy neprestanú milovať.",
  "g": "z",
  "par": 35
 }
];
const KATEGORIE = { vseobecne: 'Všeobecné', matka: 'Za matkou', otec: 'Za otcom', biblia: 'Biblia', vlastny: 'Vlastný' };

const KEY = 'paciga-parte-studio-2';
/* sample dates stay believable whenever the demo is opened */
const denOd = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const DEFAULT = {
  krok: 1, orient: 'P', motiv: 'stuha', farba: '0', ink: '#1c1c1c', format: 'A5', sym: 'ziadny', foto: 'ziadna', fotoData: '',
  meno: 'Ján Novák', pohl: 'm', nar: '1941-03-12', umr: denOd(-3), pismo: 'patkove',
  txt: '47', kat: 'vseobecne', vlastny: '', vlastnyStary: '', vlastnyKopia: '', vlastnyMeno: '', vlastnyPohl: '', intro: '', introAuto: '', introVlastne: false,
  rDat: denOd(3), rCas: '14:00', rMiesto: 'v Dome smútku v Poprade', rod: 'Smútiaca rodina',
  kMeno: '', kTel: '', kMail: '', pob: 'Poprad', ks: '30', web: false, poslP: '', poslL: '', nahrada: '',
};
if (ADMIN) Object.assign(DEFAULT, { meno: '', nar: '', umr: '', rDat: '', rCas: '', rMiesto: '' });
let S = { ...DEFAULT };
if (ADMIN) S = { ...DEFAULT, ...ADMIN.stav };
else try { const raw = localStorage.getItem(KEY); if (raw) S = { ...DEFAULT, ...JSON.parse(raw) }; } catch (e) {}
const save = () => {
  let ok = true;
  if (ADMIN) ok = ADMIN.koncept(S);
  else try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { ok = false; }
  document.getElementById('wUloz').classList.toggle('p-hide', ok);
};

const $ = (id) => document.getElementById(id);
/* deep link for testing and for sharing a motive: #o=L&m=brana&c=1&k=3 */
{
  const q = new URLSearchParams(location.hash.slice(1));
  if (q.get('o') === 'P' || q.get('o') === 'L') S.orient = q.get('o');
  const mm = MOTIVY.find((x) => x.id === q.get('m'));
  if (mm) { S.motiv = mm.id; S.farba = '0'; if (!mm[S.orient]) S.orient = mm.P ? 'P' : 'L'; }
  if (q.get('c')) S.farba = q.get('c');
  if (q.get('k')) S.krok = +q.get('k');
  if (q.get('f')) S.foto = q.get('f');
  if (q.get('p')) S.pismo = q.get('p');
  if (q.get('g') === 'm' || q.get('g') === 'z') S.pohl = q.get('g');
  if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} // the link sets the start only once
  if (q.get('t')) { S.txt = q.get('t'); const tt = TEXTY.find((x) => String(x.n) === S.txt); S.kat = tt ? tt.kat : 'vlastny'; }
}
/* saved data or a link may be damaged: every wrong value falls back to the default */
{
  const prve = (a) => a.map((x) => x[0]);
  const datum = (v) => v === '' || (/^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v)));
  const smie = {
    orient: (v) => 'PL'.includes(v) && v.length === 1, motiv: (v) => MOTIVY.some((m) => m.id === v), farba: (v) => /^\d$/.test(v), poslP: (v) => /^([\w-]+\|\d)?$/.test(v), poslL: (v) => /^([\w-]+\|\d)?$/.test(v),
    ink: (v) => prve(INKY).includes(v), format: (v) => prve(FORMATY).includes(v), sym: (v) => prve(SYMBOLY).includes(v), foto: (v) => prve(FOTKY).includes(v),
    pismo: (v) => prve(PISMA).includes(v), pohl: (v) => v === 'm' || v === 'z', pob: (v) => POBOCKY.includes(v), ks: (v) => /^([1-9]\d?|100)$/.test(v),
    txt: (v) => v === 'ziaden' || v === 'vlastny' || TEXTY.some((t) => String(t.n) === v), kat: (v) => v in KATEGORIE,
    nar: datum, umr: datum, rDat: datum, rCas: (v) => /^(\d\d:\d\d)?$/.test(v), krok: (v) => Number.isInteger(v) && v > 0 && v < 7,
    fotoData: (v) => /^(data:image\/[a-z]+;base64,[\w+/=]+)?$/.test(v),
  };
  for (const k of Object.keys(DEFAULT)) if (typeof S[k] !== typeof DEFAULT[k] || (smie[k] && !smie[k](S[k]))) S[k] = DEFAULT[k];
}
const dostupne = () => MOTIVY.filter((m) => m[S.orient]);
const motiv = () => MOTIVY.find((m) => m.id === S.motiv && m[S.orient]) || dostupne()[0];
const farba = () => motiv().farby[+S.farba] || motiv().farby[0];
const obrazok = () => { const o = motiv()[S.orient]; return o.img[+S.farba] || o.img[0]; };
const orientText = () => (S.orient === 'L' ? 'na šírku' : 'na výšku');

/* ---------- formatting ---------- */
const skn = (iso) => sk(iso).replaceAll(' ', '\u00a0');
const sk = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d}. ${m}. ${y}`; };
const vek = () => {
  if (!S.nar || !S.umr) return '';
  const a = new Date(S.nar), b = new Date(S.umr);
  let v = b.getFullYear() - a.getFullYear();
  if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) v--;
  return v > 0 && v < 130 ? v : '';
};
const cas = (t) => t ? t.replace(':', '.') + '\u00a0hod.' : '';
const zena = () => S.pohl === 'z';
const navrhIntro = () => {
  const v = vek();
  return `S hlbokým žiaľom v srdci oznamujeme všetkým príbuzným, priateľom a známym, že nás${S.umr ? ' dňa ' + skn(S.umr) : ''}${v ? ` vo veku ${v} ${v === 1 ? 'roka' : 'rokov'}` : ''} navždy ${zena() ? 'opustila naša drahá' : 'opustil náš drahý'}`;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const krstne = () => (S.meno || '').trim().split(/\s+/).find((x) => !x.endsWith('.')) || '';   // skips titles such as Ing.
const fitsGender = (t) => !t.g || t.g === (zena() ? 'z' : 'm');
const textZnenie = (t) => ((zena() ? t.tz : t.tm) || t.t).replace(' - {krstne}', krstne() ? ' - ' + krstne() : '');
const vybranyText = () => TEXTY.find((t) => String(t.n) === String(S.txt));
/* the text printed above the announcement: { t, src } or null */
const versText = () => {
  if (S.txt === 'ziaden') return null;
  if (S.txt === 'vlastny') return S.vlastny.trim() ? { t: S.vlastny.trim(), src: '' } : null;
  const t = vybranyText();
  return t ? { t: textZnenie(t), src: t.src } : null;
};
const rozlText = () => {
  if (!S.rDat && !S.rCas && !S.rMiesto.trim()) return '';
  return `Posledná rozlúčka ${zena() ? 'so zosnulou' : 'so zosnulým'} sa uskutoční${S.rDat ? ' dňa ' + skn(S.rDat) : ''}${S.rCas ? ' o\u00a0' + cas(S.rCas) : ''}${S.rMiesto.trim() ? '\n' + S.rMiesto.trim() : ''}`.replace(/\.?$/, '.');
};

/* ---------- preview ---------- */
const SILUETA = '<svg viewBox="0 0 40 50" preserveAspectRatio="xMidYMid slice"><rect width="40" height="50" fill="#d9d6d2"/><circle cx="20" cy="19" r="8" fill="#bdb8b2"/><path d="M5 50c1-11 7-17 15-17s14 6 15 17z" fill="#bdb8b2"/></svg>';
function fit() {
  const zone = $('zone'), block = $('block');
  let k = 1;
  block.style.setProperty('--k', k);
  /* a wide text area puts the photo next to the text instead of above the name */
  const vedla = S.foto !== 'ziadna' && zone.clientWidth > zone.clientHeight * 1.3;
  block.classList.toggle('row', vedla);
  block.classList.toggle('axis', vedla && !!motiv().os);
  let guard = 0;
  while (block.offsetHeight > zone.clientHeight && k > 0.5 && guard++ < 30) {
    k -= 0.03; block.style.setProperty('--k', k.toFixed(3));
  }
  nezmestiSa = block.offsetHeight > zone.clientHeight + 1 || block.scrollWidth > zone.clientWidth + 1;
  /* the announcement in points on the printed sheet: 2.35 % of the short side */
  maleP = 0.0235 * (S.format === 'A4' ? 210 : 148) * k * 2.835 < 6.2;
  const a4 = maleP && !nezmestiSa && S.format === 'A5';
  $('naA4').classList.toggle('p-hide', !a4);
  upozorni('fitTxt', nezmestiSa ? 'Text sa na parte nezmestí. Skráťte ho, prosím, alebo vyberte kratší.'
    : maleP ? `Písmo bude v tlači veľmi malé. Pomôže kratší text${a4 ? ' alebo väčší formát' : ''}.` : '');
  $('fitWarn').classList.toggle('p-hide', !nezmestiSa && !maleP);
}
/* one list of everything that does not fit together; stop = the draft cannot be sent like this */
let nezmestiSa = false, maleP = false, skusil = false;
const fmt = {};   // typed text that is not a date or time, by field id
const chyba = (id, err, msg) => { $(err).textContent = msg; $(id).setAttribute('aria-invalid', msg ? 'true' : 'false'); };
const dnes = () => denOd(0);
const upozorni = (id, msg) => { const e = $(id); if (e.textContent !== msg) e.textContent = msg; e.classList.toggle('p-hide', !msg); };
function skontroluj() {
  const p = [], pridaj = (krok, text, stop, pole = '') => { if (text) p.push({ krok, text, stop, pole }); };
  if (S.foto !== 'ziadna' && !S.fotoData) pridaj(3, 'Nahrajte fotografiu alebo zvoľte „Bez fotky“.', 1, 'fotoBtn');
  if (!S.meno.trim()) pridaj(3, zena() ? 'Doplňte meno zosnulej.' : 'Doplňte meno zosnulého.', 1, 'fMeno');
  const eNar = fmt.fNar || (S.nar > dnes() ? 'Dátum narodenia je v budúcnosti.' : '');
  const eUmr = fmt.fUmr || (S.umr && S.nar && S.umr < S.nar ? 'Dátum úmrtia je pred dátumom narodenia.' : S.umr > dnes() ? 'Dátum úmrtia je v budúcnosti.' : '');
  const eRDat = fmt.fRDat || (S.rDat && S.umr && S.rDat < S.umr ? 'Dátum rozlúčky je pred dátumom úmrtia.' : '');
  chyba('fNar', 'eNar', eNar); chyba('fUmr', 'eUmr', eUmr); chyba('fRDat', 'eRDat', eRDat); chyba('fRCas', 'eRCas', fmt.fRCas || '');
  pridaj(3, eNar && 'Opravte dátum narodenia.', 1, 'fNar');
  pridaj(3, eUmr ? 'Opravte dátum úmrtia.' : S.umr ? '' : 'Doplňte dátum úmrtia.', 1, 'fUmr');
  pridaj(4, eRDat && 'Opravte dátum rozlúčky.', 1, 'fRDat');
  pridaj(4, fmt.fRCas && 'Opravte čas rozlúčky.', 1, 'fRCas');
  const rozl = !eRDat && S.rCas && !S.rDat ? 'Doplňte aj dátum rozlúčky.' : !eRDat && S.rDat && S.rDat < dnes() ? 'Dátum rozlúčky už uplynul. Skontrolujte ho, prosím.' : '';
  upozorni('wRozl', rozl); pridaj(4, rozl, 0, 'fRDat');
  const intro = S.introVlastne && S.introAuto !== navrhIntro() ? 'Zmenili ste údaje. Skontrolujte v tomto texte dátum, vek a rod.' : '';
  upozorni('wIntro', intro); pridaj(3, intro && 'Skontrolujte úvodný text. Údaje sa zmenili.', 0, 'fIntro');
  const t = vybranyText();
  const rod = t && !fitsGender(t) ? `Text č. ${t.n} je napísaný pre ${t.g === 'z' ? 'ženu' : 'muža'}. Vyberte iný v časti Text.` : '';
  const ova = !zena() && /(ová|sk[áa]|ck[áa])$/i.test(S.meno.split(',')[0].trim()) ? 'Ak je parte pre ženu, zvoľte, prosím, „Zosnulú“.' : '';
  pridaj(3, ova, 0, 'segPohl');
  upozorni('wPohl', [ova, rod].filter(Boolean).join(' ')); pridaj(5, rod);
  const vl = S.txt === 'vlastny' && S.vlastny.trim() && ((S.vlastnyPohl && S.vlastnyPohl !== S.pohl) || (S.vlastnyMeno && S.vlastnyMeno !== krstne() && S.vlastny.includes(S.vlastnyMeno)))
    ? 'Skontrolujte, či meno a rod vo vlastnom texte súhlasia s údajmi.' : '';
  upozorni('wVlast', vl); pridaj(5, vl, 0, 'fVlastny');
  if (nezmestiSa) pridaj(5, 'Text sa na parte nezmestí. Vyberte kratší.', 1);
  else if (maleP) pridaj(5, 'Písmo bude v tlači veľmi malé. Vyberte kratší text' + (S.format === 'A5' ? ' alebo formát A4.' : '.'));
  /* one always-present live region reads new warnings aloud */
  const hlas = [$('fitTxt'), $('wPohl'), $('wIntro'), $('wRozl'), $('wVlast'), $('eNar'), $('eUmr'), $('eRDat'), $('eRCas'), $('orNote')].map((e) => e.textContent).filter(Boolean).join(' ');
  if ($('live').dataset.w !== hlas) { $('live').dataset.w = hlas; $('live').textContent = hlas; }
  return p;
}
function render() {
  const m = motiv(), f0 = farba(), key = obrazok();
  S.motiv = m.id;
  $('sheet').classList.toggle('land', S.orient === 'L');
  $('stage').classList.toggle('land', S.orient === 'L');
  const bg = $('bg');
  if (bg.dataset.v !== key) {
    document.querySelectorAll('#sheet .gone').forEach((x) => x.remove());
    if (bg.dataset.v && bg.dataset.o === S.orient && !matchMedia('(prefers-reduced-motion: reduce)').matches) {   // the old motive fades out over the new one
      const old = bg.cloneNode(); old.removeAttribute('id'); bg.after(old);
      old.getBoundingClientRect(); old.classList.add('gone');
      setTimeout(() => old.remove(), 260);
    }
    bg.src = IMG[key]; bg.dataset.v = key; bg.dataset.o = S.orient;
  }
  $('hUdaje').textContent = zena() ? 'Údaje o zosnulej' : 'Údaje o zosnulom';
  const [x, y, w, h] = m[S.orient].zona;
  Object.assign($('zone').style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%' });
  $('zone').style.setProperty('--ink', S.ink);
  $('zone').classList.toggle('glow', !!m.glow);
  $('pSym').classList.toggle('p-hide', S.sym !== 'kriz');
  const vt = versText();
  $('pVers').innerHTML = vt ? esc(vt.t) + (vt.src ? `<span class="p-src">${esc(vt.src)}</span>` : '') : '';
  $('pVers').classList.toggle('p-hide', !vt);
  $('pIntro').textContent = S.introVlastne ? S.intro : navrhIntro();
  const f = $('pFoto');
  f.className = 'p-foto ' + S.foto; f.classList.toggle('p-hide', S.foto === 'ziadna');
  f.innerHTML = S.fotoData ? `<img src="${S.fotoData}" alt="">` : SILUETA;
  const mn = $('pMeno'); mn.textContent = S.meno || 'Meno a priezvisko'; mn.className = 'p-meno ' + S.pismo;
  const d = [S.nar ? '* ' + sk(S.nar) : '', S.umr ? '† ' + sk(S.umr) : ''].filter(Boolean).join('\u2003');
  $('pData').textContent = d; $('pData').classList.toggle('p-hide', !d);
  const r = rozlText(); $('pRozl').textContent = r; $('pRozl').classList.toggle('p-hide', !r);
  $('pRod').textContent = S.rod; $('pRod').classList.toggle('p-hide', !S.rod);
  const dock = [m.nazov, f0[0], S.meno || 'Doplňte meno', S.rDat ? [sk(S.rDat).replace(/\s*\d{4}$/, ''), S.rCas.replace(':', '.')].filter(Boolean).join(' o ') : S.rCas ? 'Doplňte dátum' : 'Doplníme neskôr',
    S.txt === 'ziaden' ? 'Bez textu' : S.txt === 'vlastny' ? 'Vlastný text' : 'Text č. ' + S.txt, S.pob];
  dock.forEach((t, i) => { $('v' + (i + 1)).textContent = t; });
  fit();
  if (S.krok === KROKOV) summary(); else skontroluj();
  save();
}

/* ---------- controls ---------- */
function seg(el, items, key, after) {
  el.innerHTML = items.map(([val, lab]) => `<button type="button" data-v="${val}" class="${S[key] === val ? 'is-on' : ''}" aria-pressed="${S[key] === val}">${lab}</button>`).join('');
  el.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S[key] = b.dataset.v;
    el.querySelectorAll('button').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    if (after) after(); render();
  };
}
function swatches(el, items, key, after) {
  el.innerHTML = items.map(([val, lab, col]) => `<button type="button" data-v="${val}" class="${S[key] === val ? 'is-on' : ''}" aria-pressed="${S[key] === val}"><i style="background:${col}"></i>${lab}</button>`).join('');
  el.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S[key] = b.dataset.v;
    el.querySelectorAll('button').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    if (after) after(); render();
  };
}
/* fan.p = where the fan stands now, fan.goal = where it is heading; whole numbers are cards, the fan has no end */
const fan = { p: 0, goal: 0, raf: 0, moved: false };
const karty = () => [...$('grid').children];
const kolo = (i, n) => ((i % n) + n) % n;
const blizko = (d, n) => { d = kolo(d, n); return d > n / 2 ? d - n : d; };   // shorter way round
function fanKrok() {
  const c = $('grid').firstElementChild, w = c.offsetWidth;
  return Math.min(w * 0.52, ($('grid').clientWidth / 2 - w * (S.orient === 'L' ? 0.485 : 0.567) - 4) / 2);   // the outer cards stay inside the panel
}
function fanDraw() {
  const k = karty(); if (!k.length || !$('grid').clientWidth) return;
  const step = fanKrok(), h = k[0].offsetHeight;
  k.forEach((c, i) => {
    const o = blizko(i - fan.p, k.length), a = Math.abs(o);
    c.style.transform = `translate(${o * step}px, ${a * h * 0.07}px) rotate(${a < 0.05 ? 0 : o * 8}deg) scale(${1 - a * 0.08})`;
    c.style.opacity = Math.max(0, Math.min(1, (2.8 - a) / 0.6));
    c.style.visibility = a > 2.75 ? 'hidden' : '';
    c.style.zIndex = Math.round(100 - a * 10);
    c.firstElementChild.style.filter = a < 0.05 ? '' : `brightness(${1 - Math.min(a, 2) * 0.24})`;
  });
}
function fanTo(goal, v = 0) {   // spring: stiffness 200, damping 30, as in the original
  fan.goal = goal; cancelAnimationFrame(fan.raf);
  if (!$('grid').clientWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) { fan.p = goal; fanDraw(); return; }
  let last = performance.now();
  const tik = (now) => {
    let dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    for (; dt > 0; dt -= 0.004) { const s = Math.min(dt, 0.004); v += (200 * (goal - fan.p) - 30 * v) * s; fan.p += v * s; }
    if (Math.abs(goal - fan.p) < 0.002 && Math.abs(v) < 0.02) fan.p = goal; else fan.raf = requestAnimationFrame(tik);
    fanDraw();
  };
  fan.raf = requestAnimationFrame(tik);
}
function fanText() {
  const l = dostupne(), m = motiv();
  $('fanT').innerHTML = `${m.nazov}<small>${l.indexOf(m) + 1} z ${l.length}${m.farby.length > 1 ? ' · ' + m.farby.length + ' farby' : ''}</small>`;
}
function vyberKartu(goal, v) {
  const k = karty(), b = k[kolo(goal, k.length)];
  fanTo(goal, v);
  if (b.dataset.m === motiv().id) return b;
  S.motiv = b.dataset.m; S.farba = '0'; S.nahrada = ''; upozorni('orNote', '');
  k.forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); x.tabIndex = x === b ? 0 : -1; });
  buildVariants(); fanText(); render();
  return b;
}
function buildGrid() {
  const cur = motiv().id;
  $('grid').classList.toggle('land', S.orient === 'L');
  $('grid').innerHTML = dostupne().map((m) => `<button type="button" class="tpl ${m.id === cur ? 'is-on' : ''}" data-m="${m.id}" aria-label="${m.nazov}" aria-pressed="${m.id === cur}" tabindex="${m.id === cur ? 0 : -1}"><img src="${IMG[m[S.orient].img[0]]}" alt="" draggable="false"></button>`).join('');
  cancelAnimationFrame(fan.raf);
  fan.p = fan.goal = dostupne().indexOf(motiv());
  fanText(); fanDraw();
}
{
  const g = $('grid'); let d = null;
  g.onclick = (e) => {
    const b = e.target.closest('.tpl'); if (!b || fan.moved) return;
    vyberKartu(fan.goal + blizko(karty().indexOf(b) - fan.goal, karty().length));
  };
  g.onkeydown = (e) => {
    const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return;
    e.preventDefault(); vyberKartu(fan.goal + s).focus({ preventScroll: true });
  };
  $('fanP').onclick = () => vyberKartu(fan.goal - 1);
  $('fanN').onclick = () => vyberKartu(fan.goal + 1);
  g.onpointerdown = (e) => { if (e.button || d) return; d = { id: e.pointerId, x: e.clientX, p: 0, lx: e.clientX, lt: e.timeStamp, v: 0 }; fan.moved = false; };
  g.onpointermove = (e) => {
    if (!d || e.pointerId !== d.id) return;
    if (!fan.moved) {
      if (Math.abs(e.clientX - d.x) < 6) return;
      fan.moved = true; d.x = e.clientX; d.p = fan.p; cancelAnimationFrame(fan.raf); g.setPointerCapture(d.id); g.classList.add('drag');
    }
    const dt = e.timeStamp - d.lt;
    if (dt > 0) { d.v = (e.clientX - d.lx) / dt * 1000; d.lx = e.clientX; d.lt = e.timeStamp; }
    fan.p = d.p - (e.clientX - d.x) / (fanKrok() * 1.6); fanDraw();
  };
  const pusti = (e) => {
    if (!d || e.pointerId !== d.id) return;
    const m = d; d = null; g.classList.remove('drag');
    if (!fan.moved) return;
    const v = e.type === 'pointerup' && e.timeStamp - m.lt < 80 ? m.v : 0;   // a finger that stopped first gives no push
    const shift = Math.max(-3, Math.min(3, Math.round(fan.p - m.p - v / 500)));
    vyberKartu(Math.round(m.p) + shift);
    setTimeout(() => { fan.moved = false; });
  };
  g.onpointerup = pusti; g.onpointercancel = pusti;
  new ResizeObserver(fanDraw).observe(g);
}
function buildVariants() {
  const m = motiv();
  if (!m.farby[+S.farba]) S.farba = '0';
  swatches($('swVar'), m.farby.map((f, i) => [String(i), f[0], f[1]]), 'farba');
  $('gVar').querySelector('.label').textContent = m.farby.length > 1 ? 'Farba motívu' : 'Farba motívu (máme ho v jednej farbe)';
}
/* S.nahrada: motive we put in only because the chosen one has no such orientation */
function buildOrient() {
  const el = $('segOrient');
  const pocet = (o) => MOTIVY.filter((m) => m[o]).length;
  el.innerHTML = ORIENT.map(([o, lab]) => `<button type="button" class="or ${S.orient === o ? 'is-on' : ''}" data-v="${o}" aria-pressed="${S.orient === o}"><i class="or-ic ${o}"></i>${lab} · ${pocet(o)}</button>`).join('');
  el.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.v === S.orient) return;
    S['posl' + S.orient] = S.motiv + '|' + S.farba;
    S.orient = b.dataset.v;
    const povodny = S.motiv;
    const vratit = S.nahrada === povodny; S.nahrada = '';
    if (vratit || !MOTIVY.find((m) => m.id === S.motiv)[S.orient]) {
      const [id, f] = S['posl' + S.orient].split('|');   // back to what was chosen here before
      const m = dostupne().find((x) => x.id === id);
      S.motiv = m ? id : dostupne()[0].id; S.farba = m ? f : '0';
      if (!vratit) S.nahrada = S.motiv;
    }
    upozorni('orNote', !S.nahrada ? '' : `Tento motív máme len ${S.orient === 'L' ? 'na výšku' : 'na šírku'}. Zatiaľ sme vybrali iný.`);
    buildOrient(); buildGrid(); buildVariants(); render();
    el.querySelector('.is-on').focus({ preventScroll: true });
  };
}
function bindInput(id, key, ev = 'input', after) {
  const el = $(id); el.value = S[key];
  el.addEventListener(ev, () => { S[key] = el.value; if (after) after(); render(); });
}

buildOrient();
buildGrid();
buildVariants();
swatches($('swInk'), INKY.map(([c, l]) => [c, l, c]), 'ink');
seg($('segFormat'), FORMATY, 'format');
$('naA4').onclick = () => {
  $('segFormat').querySelector('[data-v=A4]').click();
  $('live').textContent = 'Formát je teraz A4.';
  document.querySelector('.step.is-on h2').focus({ preventScroll: true });
};
new ResizeObserver(() => document.documentElement.style.setProperty('--stageh', $('stage').offsetHeight + 'px')).observe($('stage'), { box: 'border-box' });
seg($('segSym'), SYMBOLY, 'sym');
seg($('segFoto'), FOTKY, 'foto', () => $('wFoto').classList.toggle('p-hide', S.foto === 'ziadna'));
seg($('segPohl'), [['m', 'Zosnulého'], ['z', 'Zosnulú']], 'pohl', onPohlavie);
seg($('segFont'), PISMA, 'pismo');
seg($('segPob'), POBOCKY.map((p) => [p, p]), 'pob');
/* the slider and the field show the same number; a wrong number in the field is put right when the field is left */
{
  const os = $('fKs'), pole = $('fKsN');
  const daj = (n, pis = true) => { S.ks = String(n); os.value = S.ks; os.style.setProperty('--v', (n - 1) / 99); os.setAttribute('aria-valuetext', n + ' ks'); if (pis) pole.value = S.ks; };
  daj(Number(S.ks));
  os.addEventListener('input', () => { daj(Number(os.value)); render(); });
  pole.addEventListener('focus', () => pole.select());
  pole.addEventListener('input', () => {
    pole.value = pole.value.replace(/\D/g, '');
    const n = Number(pole.value);
    if (n >= 1 && n <= 100) { daj(n, false); render(); }
  });
  pole.addEventListener('change', () => { daj(pole.value === '' ? Number(S.ks) : Math.max(1, Math.min(100, Number(pole.value)))); render(); });
}
$('wFoto').classList.toggle('p-hide', S.foto === 'ziadna');

/* ---------- text catalogue ---------- */
function katList() {
  return ['vseobecne', zena() ? 'matka' : 'otec', 'biblia', 'vlastny'];
}
function buildKat() {
  if (!katList().includes(S.kat)) S.kat = S.kat === 'matka' || S.kat === 'otec' ? (zena() ? 'matka' : 'otec') : 'vseobecne';
  const pocet = (k) => TEXTY.filter((t) => t.kat === k && fitsGender(t)).length;
  $('segKat').innerHTML = katList().map((k) => `<button type="button" data-v="${k}" class="${S.kat === k ? 'is-on' : ''}" aria-pressed="${S.kat === k}">${KATEGORIE[k]}${k === 'vlastny' ? '' : ' · ' + pocet(k)}</button>`).join('');
  $('segKat').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S.kat = b.dataset.v; vsetky = false; buildKat(); buildTexts(); save();
    $('segKat').querySelector('.is-on').focus({ preventScroll: true });
  };
}
let vsetky = false, zvysok = 0;
function buildTexts() {
  zvysok = 0;
  const list = $('txList');
  let html;
  if (S.kat === 'vlastny') {
    html = [['ziaden', 'Bez textu', 'Parte začne rovno oznámením.'], ['vlastny', 'Vlastný text', 'Napíšete ho sami, napríklad obľúbený citát alebo verš.']]
      .map(([v, h, p]) => `<button type="button" class="tx tx-alt ${S.txt === v ? 'is-on' : ''}" data-t="${v}" aria-pressed="${S.txt === v}"><span class="n">${h}</span><p>${p}</p></button>`).join('');
    $('katNote').textContent = '';
  } else {
    /* the chosen text first, then a few; the whole catalogue is one tap away */
    const all = TEXTY.filter((t) => t.kat === S.kat && fitsGender(t)), je = (t) => String(t.n) === String(S.txt);
    const items = [...all.filter(je), ...all.filter((t) => !je(t))].slice(0, vsetky ? undefined : 7);
    zvysok = all.length - items.length;
    html = items.map((t) => `<button type="button" class="tx ${String(t.n) === String(S.txt) ? 'is-on' : ''}" data-t="${t.n}" aria-pressed="${String(t.n) === String(S.txt)}">
      <span class="n">Text č. ${t.n}</span><p>${esc(textZnenie(t))}</p>${t.src ? `<small>${esc(t.src)}</small>` : ''}</button>`).join('');
    $('katNote').textContent = S.kat === 'matka' || S.kat === 'otec' ? '' : `Ukazujeme texty, ktoré sa hodia pre ${zena() ? 'zosnulú' : 'zosnulého'}.`;
  }
  list.innerHTML = html;
  $('viac').classList.toggle('p-hide', !zvysok);
  $('viac').textContent = `Zobraziť ďalšie texty (${zvysok})`;
  list.onclick = (e) => {
    const b = e.target.closest('.tx'); if (!b) return;
    S.txt = b.dataset.t;
    list.querySelectorAll('.tx').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    textState(); render();
  };
  textState();
}
/* custom text box, "edit this text" link and the gender warning */
function textState() {
  $('wVlastny').classList.toggle('p-hide', S.txt !== 'vlastny');
  const t = vybranyText();
  const w = $('txWarn');
  if (t && !fitsGender(t)) {
    w.innerHTML = `Text č. ${t.n} je napísaný pre ${t.g === 'z' ? 'ženu' : 'muža'}. Vyberte iný, alebo ho <button type="button" class="linkbtn" id="txUprav">upravte vo vlastnom texte</button>.`;
  } else if (t) {
    w.innerHTML = `Chcete v texte niečo zmeniť? <button type="button" class="linkbtn" id="txUprav">Upraviť text č. ${t.n}</button>`;
  } else {
    w.innerHTML = '';
  }
  w.classList.toggle('p-hide', !t);
  const u = $('txUprav');
  if (u) u.onclick = () => {
    const novy = textZnenie(t) + (t.src ? '\n' + t.src : '');
    if (S.vlastny.trim() && S.vlastny !== S.vlastnyKopia) S.vlastnyStary = S.vlastny;   // never lose what the family wrote
    S.vlastny = S.vlastnyKopia = novy; vlastnyPlati(); ukazSpat();
    if (!fitsGender(t)) S.vlastnyPohl = t.g;   // copied, not corrected yet: keep warning
    $('fVlastny').value = S.vlastny;
    S.txt = 'vlastny'; S.kat = 'vlastny'; buildKat(); buildTexts(); render();
    $('fVlastny').focus();
  };
}
/* switching Zosnulý / Zosnulá: swap to the twin text, move between "Za matkou" and "Za otcom" */
function onPohlavie() {
  const t = vybranyText();
  if (t && !fitsGender(t) && t.par) {
    S.txt = String(t.par);
    if (S.kat !== 'vlastny') S.kat = vybranyText().kat;   // show the group the twin text lives in
  }
  buildKat(); buildTexts();
}
const vlastnyPlati = () => { S.vlastnyMeno = krstne(); S.vlastnyPohl = S.pohl; };
$('viac').onclick = () => { const n = $('txList').children.length; vsetky = true; buildTexts(); $('txList').children[n].focus(); };
bindInput('fVlastny', 'vlastny', 'input', vlastnyPlati);
const ukazSpat = () => $('vlastnySpat').classList.toggle('p-hide', !S.vlastnyStary);
ukazSpat();
$('vlastnySpat').onclick = () => { S.vlastny = S.vlastnyStary; S.vlastnyStary = ''; $('fVlastny').value = S.vlastny; vlastnyPlati(); ukazSpat(); render(); $('fVlastny').focus(); };
bindInput('fMeno', 'meno', 'input', () => { if (S.kat !== 'vlastny') buildTexts(); });
buildKat();
buildTexts();

/* dates are typed the Slovak way (12. 3. 1941, 12.3.1941, 12,3,1941 or 12031941) and kept as ISO */
const MESIACE = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const citajDatum = (s) => {
  s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[a-z]+/, (w) => { const i = MESIACE.indexOf(w.slice(0, 3)); return i < 0 ? w : ` ${i + 1} `; }); // 9. októbra 2026
  let p = s.match(/\d+/g) || [];
  if (p.length === 1 && p[0].length === 8) p = [p[0].slice(0, 2), p[0].slice(2, 4), p[0].slice(4)];
  if (p.length !== 3 || p[2].length !== 4) return null;
  const [d, m, y] = p.map(Number), t = new Date(Date.UTC(y, m - 1, d));
  if (y < 1850 || y > 2100 || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};
const citajCas = (s) => {
  let p = s.match(/\d+/g) || [];
  if (p.length === 1 && p[0].length > 2) p = [p[0].slice(0, -2), p[0].slice(-2)];
  if (!p.length || p.length > 2 || (p[1] && p[1].length !== 2)) return null;
  const [h, m = 0] = p.map(Number);
  return h < 24 && m < 60 ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` : null;
};
function bindTyped(id, key, citaj, ukaz, msg, after) {
  const el = $(id); el.value = ukaz(S[key]);
  el.addEventListener('input', () => {
    const v = citaj(el.value);
    if (v || !el.value.trim()) { S[key] = v || ''; fmt[id] = ''; if (after) after(); render(); }
  });
  el.addEventListener('change', () => {
    const v = citaj(el.value);
    S[key] = v || '';   // a half-typed date must not leave the old one on the parte
    if (v) el.value = ukaz(v);
    fmt[id] = !v && el.value.trim() ? msg : '';
    if (after) after();
    render();
  });
}
const DAT = 'Napíšte deň, mesiac a rok, napríklad 12. 3. 1941.';
bindTyped('fNar', 'nar', citajDatum, sk, DAT, syncIntro);
bindTyped('fUmr', 'umr', citajDatum, sk, DAT, syncIntro);
bindTyped('fRDat', 'rDat', citajDatum, sk, 'Napíšte deň, mesiac a rok, napríklad 15. 10. 2026.');
/* date picker: typing stays, a click on the field or on the icon opens the calendar */
{
  const kal = $('kal'), dotyk = matchMedia('(pointer: coarse)');
  const MES = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];
  const DNI = [['Po', 'pondelok'], ['Ut', 'utorok'], ['St', 'streda'], ['Št', 'štvrtok'], ['Pi', 'piatok'], ['So', 'sobota'], ['Ne', 'nedeľa']];
  const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const rok = () => +dnes().slice(0, 4);
  const sipka = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  /* only dates that make sense can be picked: birth <= death <= today, farewell >= death */
  const POLIA = {
    fNar: { key: 'nar', nazov: 'Dátum narodenia', od: () => '1900-01-01', po: () => S.umr && S.umr < dnes() ? S.umr : dnes() },
    fUmr: { key: 'umr', nazov: 'Dátum úmrtia', od: () => [S.nar, iso(rok() - 10, 1, 1)].sort().pop(), po: dnes, rychle: [['Dnes', 0], ['Včera', -1]] },
    fRDat: { key: 'rDat', nazov: 'Dátum rozlúčky', od: () => S.umr || iso(rok() - 1, 1, 1), po: () => iso(rok() + 1, 12, 31) },
  };
  let pole = null, y = 0, m = 0; // 0 = not chosen yet: a year of birth is never guessed
  const P = () => POLIA[pole.id];
  const tlac = () => pole.parentElement.querySelector('.dat-b');

  function umiestni() {
    const b = pole.getBoundingClientRect(), w = kal.offsetWidth, h = kal.offsetHeight;
    const dole = b.bottom + 6 + h <= innerHeight - 8, hore = b.top - 6 - h >= 8;
    kal.style.left = Math.max(8, Math.min(b.left, innerWidth - w - 8)) + 'px';
    kal.style.top = (dole ? b.bottom + 6 : hore ? b.top - 6 - h : Math.max(8, innerHeight - h - 8)) + 'px';
  }
  function kresli(naDen) {
    const od = P().od(), po = P().po(), val = S[P().key];
    const roky = []; for (let r = +po.slice(0, 4); r >= +od.slice(0, 4); r--) roky.push(r);
    if (y && !roky.includes(y)) roky.push(y);
    const vol = (v, lab, je) => `<option value="${v}"${je ? ' selected' : ''}>${lab}</option>`;
    let telo = `<p class="kal-n">${y ? 'Vyberte mesiac.' : m ? 'Vyberte rok.' : 'Vyberte rok a mesiac.'}</p>`;
    if (y && m) {
      const pocetDni = new Date(Date.UTC(y, m, 0)).getUTCDate(), prvy = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
      let bunky = '<td></td>'.repeat(prvy), riadky = '';
      const mozne = []; for (let d = 1; d <= pocetDni; d++) { const i = iso(y, m, d); if (i >= od && i <= po) mozne.push(i); }
      const tab = [naDen, val, dnes()].find((i) => mozne.includes(i)) || mozne[0];
      for (let d = 1; d <= pocetDni; d++) {
        const i = iso(y, m, d);
        bunky += `<td><button type="button" data-d="${i}" class="${i === val ? 'is-on' : ''}${i === dnes() ? ' je-dnes' : ''}" tabindex="${i === tab ? 0 : -1}" aria-label="${d}. ${m}. ${y}, ${DNI[(prvy + d - 1) % 7][1]}"${i === val ? ' aria-pressed="true"' : ''}${mozne.includes(i) ? '' : ' disabled'}>${d}</button></td>`;
        if ((prvy + d) % 7 === 0 || d === pocetDni) { riadky += `<tr>${bunky}</tr>`; bunky = ''; }
      }
      telo = `<table><thead><tr>${DNI.map(([a, b]) => `<th scope="col" abbr="${b}">${a}</th>`).join('')}</tr></thead><tbody>${riadky}</tbody></table>`;
    }
    const uplny = y && m, k = uplny ? iso(y, m, 1).slice(0, 7) : '';
    kal.setAttribute('aria-label', P().nazov);
    kal.innerHTML = `<div class="kal-h"><button type="button" data-k="-1" aria-label="Predošlý mesiac"${uplny && k > od.slice(0, 7) ? '' : ' disabled'}>${sipka('m15 5-7 7 7 7')}</button>
      <select id="kalM" aria-label="Mesiac">${m ? '' : vol('', 'Mesiac', 1)}${MES.map((n, i) => vol(i + 1, n, i + 1 === m)).join('')}</select>
      <select id="kalR" aria-label="Rok">${y ? '' : vol('', 'Rok', 1)}${roky.map((r) => vol(r, r, r === y)).join('')}</select>
      <button type="button" data-k="1" aria-label="Ďalší mesiac"${uplny && k < po.slice(0, 7) ? '' : ' disabled'}>${sipka('m9 5 7 7-7 7')}</button></div>${telo}<div class="kal-f">${
      (P().rychle || []).filter(([, n]) => denOd(n) >= od).map(([lab, n]) => `<button type="button" class="linkbtn" data-d="${denOd(n)}">${lab}</button>`).join('')}${val ? '<button type="button" class="linkbtn" data-d="">Vymazať</button>' : ''}<button type="button" class="linkbtn kal-x">Zavrieť</button></div>`;
    umiestni();
  }
  const naDatum = (i) => { [y, m] = i.split('-').map(Number); };
  function otvor(el, dnu) {
    if (pole && pole !== el) zavri();
    pole = el;
    if (S[P().key]) naDatum(S[P().key]); else if (el.id === 'fNar') y = m = 0; else naDatum(el.id === 'fRDat' && S.umr > dnes() ? S.umr : dnes());
    kal.showPopover(); tlac().setAttribute('aria-expanded', 'true');
    kresli();
    if (dnu) (kal.querySelector('td button[tabindex="0"]') || $('kalR')).focus({ preventScroll: true });
  }
  function zavri(spat) {
    if (!pole) return;
    const el = pole, b = tlac(); pole = null;
    b.setAttribute('aria-expanded', 'false'); kal.hidePopover();
    if (spat) (dotyk.matches ? b : el).focus({ preventScroll: true }); // on a phone the field would bring up the keyboard
  }
  function vyber(i) {
    const el = pole; el.value = sk(i);
    el.dispatchEvent(new Event('change')); // the same way as a typed date
    zavri(true);
  }
  Object.keys(POLIA).forEach((id) => {
    const el = $(id), b = el.parentElement.querySelector('.dat-b');
    el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') e.preventDefault(); });
    el.addEventListener('click', () => { if (dotyk.matches) el.blur(); if (pole !== el) otvor(el, dotyk.matches); });
    el.addEventListener('input', () => { if (pole === el) { const v = citajDatum(el.value); if (v) naDatum(v); kresli(); } });
    el.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); otvor(el, true); } else if (e.key === 'Enter') zavri(); });
    b.addEventListener('click', () => { if (pole === el) zavri(true); else otvor(el, true); });
  });
  kal.addEventListener('change', (e) => {
    if (e.target.id === 'kalM') m = +e.target.value; else y = +e.target.value;
    const f = e.target.id; kresli(); $(f).focus({ preventScroll: true });
  });
  kal.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('d' in b.dataset) return vyber(b.dataset.d);
    if (b.matches('.kal-x')) return zavri(true);
    const n = y * 12 + m - 1 + +b.dataset.k; y = Math.floor(n / 12); m = n % 12 + 1;
    kresli();
    const z = kal.querySelector(`[data-k="${b.dataset.k}"]`); (z.disabled ? $('kalM') : z).focus({ preventScroll: true });
  });
  kal.addEventListener('keydown', (e) => {
    const krok = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], teraz = e.target.dataset.d;
    if (!krok || !teraz || !e.target.closest('td')) return;
    e.preventDefault();
    const t = new Date(teraz + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + krok);
    const i = t.toISOString().slice(0, 10);
    if (i < P().od() || i > P().po()) return;
    naDatum(i); kresli(i); kal.querySelector(`td [data-d="${i}"]`).focus({ preventScroll: true });
  });
  const mimo = (x) => pole && x && !kal.contains(x) && !pole.parentElement.contains(x);
  document.addEventListener('pointerdown', (e) => { if (mimo(e.target)) zavri(); });
  document.addEventListener('focusin', (e) => { if (mimo(e.target)) zavri(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pole) { e.preventDefault(); zavri(true); } });
  addEventListener('scroll', () => { if (pole) umiestni(); }, true);
  addEventListener('resize', () => { if (pole) umiestni(); });
}
bindTyped('fRCas', 'rCas', citajCas, (t) => t.replace(':', '.'), 'Napíšte hodinu a minúty, napríklad 14.00.');
bindInput('fRMiesto', 'rMiesto');
bindInput('fRod', 'rod');
if (!ADMIN) ['kMeno', 'kTel', 'kMail'].forEach((k) => bindInput(k, k));
const overMail = () => {
  const v = S.kMail.trim(), zly = !!v && !/^\S+@\S+\.\S+$/.test(v);
  chyba('kMail', 'eKMail', zly ? 'Skontrolujte e-mail, napríklad meno@email.sk.' : '');
  return zly;
};
if (!ADMIN) $('kMail').addEventListener('change', () => { if (overMail()) $('live').textContent = $('eKMail').textContent; });
if (!ADMIN) { $('kWeb').checked = S.web; $('kWeb').onchange = () => { S.web = $('kWeb').checked; save(); }; }

function syncIntro() { if (!S.introVlastne) $('fIntro').value = navrhIntro(); }
$('fIntro').value = S.introVlastne ? S.intro : navrhIntro();
$('fIntro').addEventListener('input', () => { S.intro = $('fIntro').value; S.introVlastne = true; S.introAuto = navrhIntro(); $('introReset').classList.remove('p-hide'); render(); });
$('introReset').classList.toggle('p-hide', !S.introVlastne);
$('introReset').onclick = () => { S.introVlastne = false; S.intro = ''; syncIntro(); $('introReset').classList.add('p-hide'); render(); $('fIntro').focus(); };
$('segPohl').addEventListener('click', syncIntro);

$('fotoBtn').onclick = () => $('fFoto').click();
$('fFoto').onchange = () => {
  const file = $('fFoto').files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); const s = Math.min(1, (ADMIN ? 1600 : 600) / Math.max(img.width, img.height));
      c.width = Math.max(1, img.width * s); c.height = Math.max(1, img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.fotoData = c.toDataURL('image/jpeg', 0.85); $('fotoInfo').textContent = file.name; render(); $('live').textContent = 'Fotografia je na parte.';
    };
    img.onerror = () => { $('fotoInfo').textContent = 'Túto fotografiu nevieme otvoriť. Skúste inú, vo formáte JPG alebo PNG.' + (S.fotoData ? ' Na parte ostáva predošlá fotografia.' : ''); $('live').textContent = $('fotoInfo').textContent; };
    img.src = r.result;
  };
  r.readAsDataURL(file);
};
if (S.fotoData) $('fotoInfo').textContent = 'Fotografia je nahratá.';

/* ---------- steps ---------- */
function summary() {
  const m = motiv(), f0 = farba();
  const rows = [
    ['Meno', S.meno.trim() || 'Chýba'],
    ['Narodenie', sk(S.nar) || 'Neuvedené'],
    ['Úmrtie', sk(S.umr) || 'Chýba'],
    ['Text', S.txt === 'ziaden' ? 'Bez textu' : (S.txt === 'vlastny' ? 'Vlastný text' : `Č. ${S.txt}`) + '\n' + ((versText() || {}).t || 'Zatiaľ prázdny'), 1],
    ['Oznámenie', S.introVlastne ? S.intro : navrhIntro(), 1],
    ['Rozlúčka', rozlText() || 'Doplníme neskôr', 1],
    ['Smútiaca rodina', S.rod.trim() || 'Neuvedená', 1],
    ['Motív', `${m.nazov}, ${f0[0].toLowerCase()}`],
    ['Formát', `${S.format} ${orientText()}`],
    ['Písmo', `${PISMA.find((p) => p[0] === S.pismo)[1]}, ${INKY.find((i) => i[0] === S.ink)[1].toLowerCase()}`],
    ['Fotografia', FOTKY.find((f) => f[0] === S.foto)[1]],
  ];
  $('summary').innerHTML = rows.map(([a, b, dlhy]) => `<div${dlhy ? ' class="long"' : ''}><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  const p = skontroluj();
  $('problemy').classList.toggle('p-hide', !p.length);
  const zoznam = (nadpis, x) => x.length ? `<p>${nadpis}</p>` + x.map((y) => `<button type="button" class="linkbtn" data-go="${y.krok}" data-pole="${y.pole}">${esc(y.text)}</button>`).join('') : '';
  const stop = p.filter((x) => x.stop);
  $('problemy').classList.toggle('tried', skusil && stop.length > 0);
  $('problemy').innerHTML = zoznam(skusil ? NEJDE + ' Doplňte alebo opravte, prosím:' : 'Doplňte alebo opravte, prosím:', stop) + zoznam('Odporúčame skontrolovať:', p.filter((x) => !x.stop));
  return p;
}
const NAZVY = ['Motív', 'Vzhľad', 'Údaje', 'Rozlúčka', 'Text', ADMIN ? 'Uložiť' : 'Odoslať'];
const NEJDE = ADMIN ? 'Parte sa zatiaľ nedá uložiť.' : 'Návrh zatiaľ nemôžeme odoslať.';
const KROKOV = NAZVY.length;
function go(n, user = true) {
  S.krok = Math.max(1, Math.min(KROKOV, n || 1));
  document.querySelectorAll('.step').forEach((s) => s.classList.toggle('is-on', +s.dataset.step === S.krok));
  const chyby = skontroluj().filter((x) => x.stop).map((x) => +x.krok);
  document.querySelectorAll('#dock button').forEach((b) => {
    const on = +b.dataset.go === S.krok; b.classList.toggle('is-on', on);
    b.classList.toggle('is-done', +b.dataset.go < S.krok && !chyby.includes(+b.dataset.go));
    if (on) { b.setAttribute('aria-current', 'step'); $('dock').scrollLeft = b.offsetLeft - ($('dock').clientWidth - b.offsetWidth) / 2; } else b.removeAttribute('aria-current');
  });
  $('next').textContent = S.krok === KROKOV ? (ADMIN ? 'Uložiť a vytvoriť PDF' : 'Odoslať návrh') : S.krok === KROKOV - 1 ? 'Ďalej: Kontrola' : 'Ďalej: ' + NAZVY[S.krok];
  $('back').classList.toggle('p-hide', S.krok === 1);
  if (S.krok === KROKOV) summary();
  $('done').classList.add('p-hide');
  if (S.krok === 5) { vsetky = false; buildTexts(); }
  skusil = false;
  save();
  $('scroll').scrollTop = 0;
  if (user) {
    window.scrollTo(0, 0);
    document.querySelector('.step.is-on h2').focus({ preventScroll: true });
  }
}
$('problemy').onclick = (e) => { const b = e.target.closest('button'); if (!b) return;
  go(+b.dataset.go);
  const e2 = b.dataset.pole && $(b.dataset.pole), c = e2 && (e2.matches('.seg') ? e2.querySelector('button') : e2);
  if (c && c.checkVisibility()) { c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'center' }); }
};
$('kSuhrnu').onclick = () => { $('hSuhrn').focus({ preventScroll: true }); $('hSuhrn').scrollIntoView({ block: 'start' }); };
$('dock').onclick = (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.go); };
$('back').onclick = () => go(S.krok - 1);
$('next').onclick = () => {
  if (S.krok < KROKOV) return go(S.krok + 1);
  skusil = true;
  if (summary().some((x) => x.stop)) { $('done').classList.add('p-hide'); $('problemy').scrollIntoView({ block: 'nearest' }); $('problemy').querySelector('button').focus(); $('live').textContent = NEJDE; return; }
  if (ADMIN) return ADMIN.uloz(S, { nahlad: $('sheet'), obrazok: obrazok(), ziara: !!motiv().glow });
  const bezMena = !S.kMeno.trim(), bezTel = S.kTel.replace(/\D/g, '').length < 9;
  chyba('kMeno', 'eKMeno', bezMena ? 'Napíšte svoje meno.' : '');
  chyba('kTel', 'eKTel', bezTel ? 'Napíšte telefónne číslo, na ktoré vám zavoláme.' : '');
  const zlyMail = overMail();
  if (bezMena || bezTel || zlyMail) { $('done').classList.add('p-hide'); $(bezMena ? 'kMeno' : bezTel ? 'kTel' : 'kMail').focus(); return; }
  $('done').classList.remove('p-hide');
  $('done').scrollIntoView({ block: 'center' });
  $('done').querySelector('h3').focus({ preventScroll: true });
};
if (!ADMIN) [['kMeno', 'eKMeno'], ['kTel', 'eKTel'], ['kMail', 'eKMail']].forEach(([a, b]) => $(a).addEventListener('input', () => chyba(a, b, '')));

/* ---------- enlarged parte ---------- */
function zvacsi() {
  const c = $('sheet').cloneNode(true);
  c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
  if (ADMIN) ADMIN.zamkni($('sheet'), c); // same line breaks as in the preview and in the PDF
  $('bigIn').replaceChildren(c);
  $('big').classList.toggle('wide', S.orient === 'L');
  $('big').showModal();
  const bi = $('bigIn'); bi.scrollLeft = (bi.scrollWidth - bi.clientWidth) / 2;
}
$('zoom').onclick = zvacsi;
$('sheet').onclick = zvacsi;
/* the card leans a little towards the mouse, the same to every side; mouse over its middle or away = straight */
if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  const s = $('sheet').style, c = { x: 0, y: 0 }, g = { x: 0, y: 0 }; let raf = 0;
  const tik = () => {
    c.x += (g.x - c.x) * 0.09; c.y += (g.y - c.y) * 0.09;
    const ide = Math.abs(g.x - c.x) + Math.abs(g.y - c.y) > 0.02;
    if (!ide) { c.x = g.x; c.y = g.y; }
    s.setProperty('--rx', c.x.toFixed(2)); s.setProperty('--ry', c.y.toFixed(2));
    raf = ide ? requestAnimationFrame(tik) : 0;
  };
  const ciel = (x, y) => { g.x = x; g.y = y; raf = raf || requestAnimationFrame(tik); };
  const po = (v) => Math.max(-1, Math.min(1, v)) * 3;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || innerWidth <= 980) return ciel(0, 0);
    const b = $('stage').getBoundingClientRect(), q = $('sheet').getBoundingClientRect();
    ciel(-po((e.clientY - (b.top + b.bottom) / 2) / (innerHeight / 2)), po((e.clientX - (q.left + q.right) / 2) / (innerWidth / 2)));
  });
  document.documentElement.addEventListener('pointerleave', () => ciel(0, 0));
}
$('bigX').onclick = () => $('big').close();
$('big').onclick = (e) => { if (e.target === $('big')) $('big').close(); };

/* browsers bring only the caret into view, show the whole box */
document.querySelectorAll('textarea').forEach((t) => t.addEventListener('focus', () => requestAnimationFrame(() => t.scrollIntoView({ block: 'nearest' }))));
/* the phone number stays reachable when the header scrolls away */
new IntersectionObserver(([e]) => $('stage').classList.toggle('top-away', !e.isIntersecting)).observe(document.querySelector('.top'));
new ResizeObserver(() => fit()).observe($('sheet'));
if (document.fonts) { document.fonts.ready.then(fit); document.fonts.addEventListener('loadingdone', () => fit()); }
go(S.krok, false);
render();

export {};
