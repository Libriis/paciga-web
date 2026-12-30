import { supabase } from './supabase';
import seed from '../data/parte-seed.json';

export interface Parte {
  id: string;
  slug: string;
  meno: string;
  pohlavie: 'zena' | 'muz';
  datum_narodenia: string | null;
  datum_umrtia: string;
  vek: number | null;
  foto_url: string | null;
  rozlucka_datum: string | null;
  rozlucka_cas: string | null;
  rozlucka_miesto: string | null;
  /** vyplnené len keď sa pochováva inde, než je rozlúčka */
  miesto_pohrebu: string | null;
  odkaz_rodine: string | null;
  sviecky: number;
  /** posúva ho trigger pri každej úprave; mapa stránok z neho berie lastmod */
  updated_at?: string | null;
}

export interface Kondolencia {
  id: string;
  meno: string;
  odkaz: string;
  created_at: string;
}

const SEED = seed as Parte[];

export async function getParteList(): Promise<Parte[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('parte')
      .select('*')
      .eq('published', true)
      .order('datum_umrtia', { ascending: false })
      .order('created_at', { ascending: false });
    if (!error && data) return data as Parte[];
  }
  return SEED;
}

/* ---------- Opustili nás: postupné načítanie po mesiacoch (4. 12. 2026) ----------
   Stránka nenačíta všetky parte naraz. Krok 0 = najnovší mesiac celý a prvé
   4 parte z mesiaca pred ním. Každé „Zobraziť ďalšie parte“ (krok n) pridá
   zvyšok mesiaca n a prvé 4 parte z mesiaca n + 1. Mesiac = mesiac úmrtia,
   ráta sa len mesiac, v ktorom nejaké parte je. */

export const NAHLAD_MESIACA = 4;

export type ParteMesiac = { kluc: string; label: string; items: Parte[] };

/** Zoznam (zoradený od najnovších) rozdelený na mesiace úmrtia. */
export function parteMesiace(list: Parte[]): ParteMesiac[] {
  const out: ParteMesiac[] = [];
  for (const p of list) {
    const kluc = p.datum_umrtia.slice(0, 7);
    const last = out[out.length - 1];
    if (last && last.kluc === kluc) last.items.push(p);
    else out.push({ kluc, label: mesiacLabel(p.datum_umrtia), items: [p] });
  }
  return out;
}

/** Je po kroku `n` ešte čo zobraziť? */
export function maDalsieParte(mesiace: ParteMesiac[], n: number): boolean {
  const nasl = mesiace[n + 1];
  return (!!nasl && nasl.items.length > NAHLAD_MESIACA) || mesiace.length > n + 2;
}

/** Mesiace viditeľné po kroku `n`: mesiace 0..n celé, mesiac n + 1 len prvé 4. */
export function parteDoKroku(mesiace: ParteMesiac[], n: number): ParteMesiac[] {
  const out = mesiace.slice(0, n + 1);
  const nasl = mesiace[n + 1];
  if (nasl) out.push({ ...nasl, items: nasl.items.slice(0, NAHLAD_MESIACA) });
  return out;
}

/** Čo pribudne krokom `n` (n ≥ 1). Pri `vsetko` pribudne všetko od kroku n do konca.
    `pokracovanie` = zvyšok mesiaca n, ktorého prvé 4 parte už na stránke sú. */
export function parteKrok(mesiace: ParteMesiac[], n: number, vsetko = false): { pokracovanie: ParteMesiac | null; nove: ParteMesiac[] } {
  const m = mesiace[n];
  const zvysok = m ? m.items.slice(NAHLAD_MESIACA) : [];
  const pokracovanie = m && zvysok.length ? { ...m, items: zvysok } : null;
  const nove = vsetko ? mesiace.slice(n + 1) : parteDoKroku(mesiace, n).slice(n + 1);
  return { pokracovanie, nove };
}

/** Parte podľa adresy. null = parte nie je. Pri chybe databázy vyhodí výnimku,
    aby stránka vrátila 503 a nie „parte už nie je“ (SEO fáza 3, 11/2026). */
export async function getParteBySlug(slug: string): Promise<Parte | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from('parte')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();
    if (error) throw new Error('parte: ' + error.message);
    return (data as Parte) ?? null;
  }
  return SEED.find((p) => p.slug === slug) ?? null;
}

/** Má zverejnené parte s rovnakým menom ešte iného človeka? (SEO audit
    4. 12. 2026, krok 4: rovnaké title rozlíši dátum úmrtia.) Chyba = false,
    title sa len nerozlíši. */
export async function maMenovca(p: Parte): Promise<boolean> {
  if (supabase) {
    const { count, error } = await supabase
      .from('parte')
      .select('id', { count: 'exact', head: true })
      .eq('meno', p.meno)
      .eq('published', true)
      .neq('id', p.id);
    return !error && (count ?? 0) > 0;
  }
  return SEED.some((x) => x.meno === p.meno && x.id !== p.id);
}

/** „12. 8. 2025" (krátky dátum bez núl, do title) */
export function fmtBezNul(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${d}. ${m}. ${y}`;
}

export async function getKondolencie(parteId: string): Promise<Kondolencia[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('kondolencie')
    .select('id, meno, odkaz, created_at')
    .eq('parte_id', parteId)
    .eq('schvalene', true)
    .order('created_at', { ascending: false })
    .limit(100);
  return (data as Kondolencia[]) ?? [];
}

/* ---------- formátovanie ---------- */

const MES_GEN = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const MES_NOM = ['Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún', 'Júl', 'August', 'September', 'Október', 'November', 'December'];

function parts(iso: string): [number, number, number] {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return [y, m, d];
}

/** „9. júla 2026" */
export function fmtDlhy(iso: string | null): string {
  if (!iso) return '';
  const [y, m, d] = parts(iso);
  return `${d}. ${MES_GEN[m - 1]} ${y}`;
}

/** „9. júla" (bez roka — formát kariet) */
export function fmtDenMesiac(iso: string | null): string {
  if (!iso) return '';
  const [, m, d] = parts(iso);
  return `${d}. ${MES_GEN[m - 1]}`;
}

/** „09. 07. 2026" */
export function fmtKratky(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${String(d).padStart(2, '0')}. ${String(m).padStart(2, '0')}. ${y}`;
}

/** „Júl 2026" — nadpis mesačnej skupiny */
export function mesiacLabel(iso: string): string {
  const [y, m] = parts(iso);
  return `${MES_NOM[m - 1]} ${y}`;
}

/* ---------- časová logika rozlúčok ---------- */

const DNI = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'];

/** Dnešný dátum na Slovensku ako YYYY-MM-DD (server môže bežať v UTC). */
export function dnesnyDatum(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Bratislava' });
}

/**
 * Posun slovenského času voči UTC v daný deň: „+01:00" v zime, „+02:00" v lete.
 * Natvrdo zapísané +02:00 posúvalo zimné rozlúčky v schema.org o hodinu.
 * Poludnie UTC je bezpečne mimo nočnej zmeny času.
 */
export function posunBratislava(datumIso: string): string {
  const den = new Date(`${datumIso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(den.getTime())) return '+01:00';
  const cast = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Bratislava', timeZoneName: 'longOffset' })
    .formatToParts(den)
    .find((c) => c.type === 'timeZoneName')?.value;
  const posun = cast?.replace('GMT', '');
  return posun && /^[+-]\d\d:\d\d$/.test(posun) ? posun : '+01:00';
}

/** „Dnes" / „Zajtra" / názov dňa — návestie pre pás najbližších rozlúčok. */
export function denLabel(iso: string, dnes: string): string {
  const den = iso.slice(0, 10);
  if (den === dnes) return 'Dnes';
  const d = new Date(dnes + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  if (den === d.toISOString().slice(0, 10)) return 'Zajtra';
  return DNI[new Date(den + 'T00:00:00Z').getUTCDay()];
}

/**
 * Rozlúčka sa už skončila: od začiatku prešli dve hodiny slovenského času
 * (kritika 30. 12. 2026). Predtým sa porovnával len deň, takže ranný obrad
 * bol medzi najbližšími až do polnoci. Nečitateľný čas = rozhoduje deň.
 */
export function rozluckaSkoncila(p: Parte, teraz: Date = new Date()): boolean {
  if (!p.rozlucka_datum) return false;
  const den = p.rozlucka_datum.slice(0, 10);
  const cas = /^(\d{1,2})[:.](\d{2})/.exec(p.rozlucka_cas ?? '');
  const zaciatok = cas
    ? new Date(`${den}T${cas[1].padStart(2, '0')}:${cas[2]}:00${posunBratislava(den)}`).getTime()
    : NaN;
  if (Number.isNaN(zaciatok)) return den < teraz.toLocaleDateString('sv-SE', { timeZone: 'Europe/Bratislava' });
  return teraz.getTime() > zaciatok + 2 * 3600_000;
}

/** Rozlúčka má kompletné údaje a ešte sa neskončila. */
export function maNadchadzajucuRozlucku(p: Parte, dnes: string): boolean {
  return !!(p.rozlucka_datum && p.rozlucka_cas && p.rozlucka_miesto && p.rozlucka_datum.slice(0, 10) >= dnes) && !rozluckaSkoncila(p);
}

/** „AK" z „Anna Kičáková" */
export function inicialky(meno: string): string {
  const w = meno.trim().split(/\s+/);
  return ((w[0]?.[0] ?? '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
}

/** „1 zapálená sviečka / 3 zapálené sviečky / 12 zapálených sviečok" */
export function svieckyText(n: number): string {
  if (n === 1) return '1 zapálená sviečka';
  if (n >= 2 && n <= 4) return `${n} zapálené sviečky`;
  return `${n} zapálených sviečok`;
}

export function mapUrl(miesto: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(miesto)}`;
}

/** data: URL s .ics pozvánkou na rozlúčku (rovnaký princíp ako pôvodné parte) */
export function icsDataUrl(p: Parte): string | null {
  if (!p.rozlucka_datum || !p.rozlucka_cas) return null;
  const d = p.rozlucka_datum.replaceAll('-', '');
  const [hh, mm] = p.rozlucka_cas.split(':').map(Number);
  const start = `${d}T${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
  const end = `${d}T${String(hh + 1).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Paciga//Parte//SK',
    'BEGIN:VEVENT',
    `UID:${p.slug}@paciga.sk`,
    // DTSTAMP je podľa RFC 5545 povinný. Bez neho ho niektoré kalendáre odmietnu.
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Posledna rozlucka: ${p.meno}`,
    `LOCATION:${p.rozlucka_miesto ?? ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}
