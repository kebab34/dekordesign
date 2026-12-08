/**
 * Versions intermédiaires des photos d'ambiance affichées en tête des fiches collection.
 * Sur téléphone, ces photos carrées s'affichent sur toute la largeur de l'écran :
 *  - <clé>-md.webp (1200 px) : nette même en écran 3x, deux fois plus légère que la version 1600 px ;
 *  - <clé>-800.webp (800 px) : pour les écrans moins denses (≤ 800 pixels réels de large),
 *    deux à trois fois plus légère encore sur les photos très texturées.
 *
 * Sources : originaux de public/tiles/ retrouvés via .r2-build/manifest-tiles.json (convert-images.js).
 * Sortie : .r2-build/<clé>-md.webp et -800.webp, puis envoi : node scripts/r2/upload.js tiles-md
 *
 * Usage : node scripts/r2/hero-variants.mjs
 */
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { collectionsData } from '../../src/data/collectionsData.js';
import { heroKeys } from '../../src/data/heroImages.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BUILD = path.join(ROOT, '.r2-build');
const manifest = JSON.parse(fs.readFileSync(path.join(BUILD, 'manifest-tiles.json'), 'utf8'));
const sourceOf = Object.fromEntries(Object.entries(manifest).map(([from, to]) => [to, from]));

const SIZES = { md: 1200, 800: 800 }; // suffixe → largeur (mêmes valeurs que heroSrcSet)
const keys = [...new Set(Object.values(collectionsData).flatMap(heroKeys))];
const errors = [];
let made = 0;
for (const key of keys) {
  const src = sourceOf[key.replace(/^tiles\//, '')];
  if (!src) { errors.push(`${key} : original introuvable dans le manifeste`); continue; }
  for (const [suffix, width] of Object.entries(SIZES)) {
    const dest = path.join(BUILD, `${key}-${suffix}.webp`);
    if (fs.existsSync(dest)) continue; // reprise possible
    await sharp(path.join(ROOT, 'public', 'tiles', src)).rotate()
      .resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(dest);
    made++;
  }
}
const kb = suffix => keys.reduce((s, k) => s + (fs.existsSync(path.join(BUILD, `${k}${suffix}.webp`)) ? fs.statSync(path.join(BUILD, `${k}${suffix}.webp`)).size : 0), 0) / 1024;
console.log(`${keys.length} photos de tête, ${made} version(s) créée(s)`);
console.log(`Poids total : 1600 px ${Math.round(kb('') / 1024)} Mo, 1200 px ${Math.round(kb('-md') / 1024)} Mo, 800 px ${Math.round(kb('-800') / 1024)} Mo`);
if (errors.length) { console.log(`❌ ${errors.length} erreur(s) :\n  ${errors.join('\n  ')}`); process.exit(1); }
