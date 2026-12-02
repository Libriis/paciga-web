/*
  Náhľad pre Facebook a iné siete pri parte bez fotky.
  Výstup: public/og/parte-bez-fotky.jpg (1200x630).
  Tmavé grafitové pozadie s jemným svetlom v strede a biele logo Paciga.
  Spustenie: node scripts/og-parte-bez-fotky.mjs
*/
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const koren = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const logoSvg = readFileSync(path.join(koren, 'scripts', 'assets', 'logo-paciga-white.svg'));

const W = 1200, H = 630;

const pozadie = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g" cx="50%" cy="46%" r="70%">
      <stop offset="0" stop-color="#34343a"/>
      <stop offset="0.55" stop-color="#1c1c20"/>
      <stop offset="1" stop-color="#0e0e10"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
</svg>`);

/* Facebook pri odkaze v komentári ukáže len stredný štvorec (630x630).
   Logo preto musí byť celé v ňom, s okrajom. */
const sirkaLoga = 480;
const logo = await sharp(logoSvg, { density: 300 }).resize({ width: sirkaLoga }).png().toBuffer();
const { height: vyskaLoga } = await sharp(logo).metadata();

await sharp(pozadie)
  .composite([{ input: logo, left: Math.round((W - sirkaLoga) / 2), top: Math.round((H - vyskaLoga) / 2) }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(path.join(koren, 'public', 'og', 'parte-bez-fotky.jpg'));

console.log('OK public/og/parte-bez-fotky.jpg', W + 'x' + H, 'logo', sirkaLoga + 'x' + vyskaLoga);
