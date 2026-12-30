import type { APIRoute } from 'astro';
import { zdrojFotky, SIRKY_MALE } from '../../../lib/foto-male';

export const prerender = false;

/* Zmenšená fotka zo Supabase, napr. /foto/220/parte-foto/meno-123.webp
   (audit 30. 12. 2026). Karty parte ukazujú fotku v kruhu 84 px, ale
   sťahovali originál 675 px. Zmenšovanie priamo v Supabase je platené nad
   100 fotiek mesačne, preto ho robíme sami a výsledok drží CDN.

   Platnosť je len deň: keď rodina požiada o zmazanie fotky, nesmie tu visieť
   dlho. Keď sa čokoľvek pokazí, pošleme človeka na originál, aby fotka na
   stránke nikdy nechýbala. Sharp sa preto načíta až tu, nie hore v súbore:
   chyba v ňom by inak zhodila celú serverovú časť webu. */
export const GET: APIRoute = async ({ params }) => {
  const sirka = Number(params.sirka);
  const zdroj = zdrojFotky(params.cesta ?? '');
  if (!zdroj || !SIRKY_MALE.map(String).includes(params.sirka ?? '')) return new Response('Nenájdené', { status: 404 });

  try {
    const r = await fetch(zdroj, { signal: AbortSignal.timeout(6000) });
    if (r.status === 400 || r.status === 404) return new Response('Nenájdené', { status: 404 });
    if (!r.ok) throw new Error(`zdroj ${r.status}`);
    const { default: sharp } = await import('sharp');
    const mala = await sharp(Buffer.from(await r.arrayBuffer()))
      .rotate()
      .resize({ width: sirka, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    return new Response(new Uint8Array(mala), {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (e) {
    console.error('[foto]', e instanceof Error ? e.message : e);
    return new Response(null, { status: 302, headers: { Location: zdroj, 'Cache-Control': 'no-store' } });
  }
};
