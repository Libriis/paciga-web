/* Parte na tlač: /admin/parte/na-tlac

   Zoznam parte, ktoré zamestnanci vytvorili s rodinou v konfigurátore
   (/admin/parte/vytvorit). Každý riadok má hotové PDF a dá sa znova
   otvoriť na opravu. Nič z toho sa samo nedostane na verejný web. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Chipy, HlavaStranky, Hladanie, Hlaska, Nacitavam, OdkazTlacidlo, Prazdno, Ramec, Tlacidlo, usePobocka,
} from './ui';
import { getClient, fmtD, fmtDT, POBOCKY, POBOCKY_FARBY } from '@/scripts/admin-core.js';
import { KOS, menoSuboru, zmazSubory } from '@/scripts/parte-tlac.js';

const NOVE = '/admin/parte/vytvorit';
const NARAZ = 200;

type Riadok = {
  id: string; meno: string; datum_umrtia: string | null; pobocka: string;
  format: string; orientacia: string; pocet_ks: number; pdf_path: string; foto_path: string | null;
  vytvoril_email: string | null; created_at: string; updated_at: string;
};
const STLPCE = 'id,meno,datum_umrtia,pobocka,format,orientacia,pocet_ks,pdf_path,foto_path,vytvoril_email,created_at,updated_at';

/** Hľadanie bez diakritiky: „novak" nájde Nováka. */
const holy = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const naLogin = (email: string | null) => String(email ?? '').replace(/@paciga\.sk$/, '');

export function ParteTlac() {
  const [zoznam, setZoznam] = useState<Riadok[] | null>(null);
  const [pobocka, setPobocka] = usePobocka();
  const [hladanie, setHladanie] = useState('');
  const [limit, setLimit] = useState(NARAZ);
  const [hlaska, setHlaska] = useState('');
  const [cakaId, setCakaId] = useState('');

  const nacitaj = async (n = limit) => {
    const { data, error } = await getClient().from('parte_tlac').select(STLPCE)
      .order('updated_at', { ascending: false }).limit(n);
    if (error) { setHlaska('Zoznam sa nepodarilo načítať. Obnovte stránku.'); setZoznam((z) => z ?? []); return; }
    setZoznam((data ?? []) as Riadok[]);
  };
  // Parte sa upravuje aj v inej karte alebo na inej pobočke: po návrate ukáž čerstvý zoznam.
  const obnov = useRef(nacitaj);
  obnov.current = nacitaj;
  useEffect(() => {
    const znova = () => { obnov.current(); };
    znova();
    window.addEventListener('focus', znova);
    window.addEventListener('pageshow', znova);
    return () => { window.removeEventListener('focus', znova); window.removeEventListener('pageshow', znova); };
  }, []);

  const riadky = useMemo(() => {
    const h = holy(hladanie.trim());
    return (zoznam ?? []).filter((r) => (!pobocka || r.pobocka === pobocka) && (!h || holy(r.meno).includes(h)));
  }, [zoznam, pobocka, hladanie]);

  const otvorPdf = async (r: Riadok) => {
    setHlaska('');
    // Okno treba otvoriť hneď pri kliknutí, inak ho prehliadač zablokuje.
    const okno = window.open('', '_blank');
    const sb = getClient();
    // Po každej oprave je PDF nový súbor, cesta v zozname už nemusí platiť.
    const { data: ter } = await sb.from('parte_tlac').select('pdf_path').eq('id', r.id).maybeSingle();
    const { data, error } = await sb.storage.from(KOS).createSignedUrl(ter?.pdf_path ?? r.pdf_path, 600);
    if (error || !data?.signedUrl) {
      okno?.close();
      nacitaj();
      setHlaska(`PDF pre „${r.meno}“ sa nepodarilo otvoriť. Skúste to znova.`);
      return;
    }
    if (okno) { okno.opener = null; okno.location.href = data.signedUrl; } else location.href = data.signedUrl;
  };

  const zmaz = async (r: Riadok) => {
    if (!confirm(`Zmazať parte „${r.meno}“ aj s PDF?\n\nNedá sa to vrátiť. Parte na webe ostane.`)) return;
    setHlaska(''); setCakaId(r.id);
    const sb = getClient();
    const { data, error } = await sb.from('parte_tlac').delete().eq('id', r.id).select('pdf_path,foto_path');
    setCakaId('');
    if (error) { setHlaska(`Parte „${r.meno}“ sa nepodarilo zmazať. Skúste to znova.`); return; }
    zmazSubory(sb, ((data ?? []) as Riadok[]).flatMap((x) => [x.pdf_path, x.foto_path]));
    setZoznam((z) => (z ?? []).filter((x) => x.id !== r.id));
  };

  const tlac = (r: Riadok) => `${r.format} ${r.orientacia === 'sirka' ? 'na šírku' : 'na výšku'}, ${r.pocet_ks} ks`;
  const akcie = (r: Riadok) => (
    <>
      <Tlacidlo maly variant="plne" aria-label={`Otvoriť PDF: ${r.meno}`} title={menoSuboru(r)} onClick={() => otvorPdf(r)}>Otvoriť PDF</Tlacidlo>
      <OdkazTlacidlo maly href={`${NOVE}?id=${r.id}`} aria-label={`Upraviť: ${r.meno}`}>Upraviť</OdkazTlacidlo>
      <Tlacidlo maly variant="nebezpecne" cakaj={cakaId === r.id} aria-label={`Zmazať: ${r.meno}`} onClick={() => zmaz(r)}>Zmazať</Tlacidlo>
    </>
  );

  return (
    <div className="flex flex-col gap-5">
      <HlavaStranky
        nadpis="Parte na tlač"
        popis="Parte vytvorené s rodinou na pobočke. Na web sa z tohto zoznamu nič nedostane."
        akcie={<OdkazTlacidlo variant="plne" href={NOVE}><Plus className="size-4" /> Vytvoriť parte</OdkazTlacidlo>}
      />
      {hlaska && <Hlaska text={hlaska} chyba />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Chipy
          polozky={[{ key: '', label: 'Všetky pobočky' }, ...POBOCKY.map((p: string) => ({ key: p, label: p, farba: (POBOCKY_FARBY as Record<string, string>)[p] }))]}
          vybrany={pobocka ?? ''} onVyber={(k) => setPobocka(k || null)}
        />
        <Hladanie hodnota={hladanie} onZmena={setHladanie} placeholder="Hľadať meno…" />
      </div>

      {zoznam === null ? <Nacitavam /> : (
        <Ramec>
          {riadky.length === 0 ? (
            <Prazdno text={zoznam.length ? 'Tomuto výberu nič nezodpovedá.' : 'Zatiaľ tu nie je žiadne parte.'} />
          ) : (
            <>
            <div className="max-lg:hidden"><Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Meno</TableHead><TableHead>Pobočka</TableHead><TableHead>Tlač</TableHead>
                  <TableHead>Uložené</TableHead><TableHead className="text-right"><span className="sr-only">Akcie</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {riadky.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <span className="font-semibold">{r.meno}</span>
                      <span className="block text-[13px] text-muted-foreground">† {fmtD(r.datum_umrtia)}</span>
                    </TableCell>
                    <TableCell>{r.pobocka}</TableCell>
                    <TableCell>{tlac(r)}</TableCell>
                    <TableCell>
                      {fmtDT(r.updated_at ?? r.created_at)}
                      {r.vytvoril_email && <span className="block text-[13px] text-muted-foreground">vytvoril účet {naLogin(r.vytvoril_email)}</span>}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">{akcie(r)}</div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table></div>
            {/* na telefóne a tablete by tlačidlá boli mimo obrazovky */}
            <ul className="divide-y divide-border lg:hidden">
              {riadky.map((r) => (
                <li key={r.id} className="flex flex-col gap-3 p-4">
                  <div>
                    <p className="font-semibold">{r.meno}</p>
                    <p className="text-[14px] text-muted-foreground">† {fmtD(r.datum_umrtia)}, {r.pobocka}</p>
                    <p className="text-[14px] text-muted-foreground">{tlac(r)}, uložené {fmtDT(r.updated_at ?? r.created_at)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 max-sm:*:grow">{akcie(r)}</div>
                </li>
              ))}
            </ul>
            </>
          )}
        </Ramec>
      )}
      {zoznam && zoznam.length >= limit && (
        <div><Tlacidlo onClick={() => { const n = limit + NARAZ; setLimit(n); nacitaj(n); }}>Načítať staršie</Tlacidlo></div>
      )}
    </div>
  );
}

export default ParteTlac;
