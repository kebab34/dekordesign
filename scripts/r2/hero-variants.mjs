/**
 * Version intermédiaire (1200 px) des photos d'ambiance affichées en tête des fiches collection.
 * Sur téléphone, ces photos carrées s'affichent sur toute la largeur de l'écran : 1200 px suffisent
 * à la netteté (même en écran 3x), pour environ deux fois moins de poids que la version 1600 px.
 *
 * Sources : originaux de public/tiles/ retrouvés via .r2-build/manifest-tiles.json (convert-images.js).
 * Sortie : .r2-build/tiles/<clé>-md.webp, puis envoi avec : node scripts/r2/upload.js tiles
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

const keys = [...new Set(Object.values(collectionsData).flatMap(heroKeys))];
const errors = [];
let made = 0;
for (const key of keys) {
  const dest = path.join(BUILD, `${key}-md.webp`);
  if (fs.existsSync(dest)) continue; // reprise possible
  const src = sourceOf[key.replace(/^tiles\//, '')];
  if (!src) { errors.push(`${key} : original introuvable dans le manifeste`); continue; }
  await sharp(path.join(ROOT, 'public', 'tiles', src)).rotate()
    .resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 78 }).toFile(dest);
  made++;
}
const kb = suffix => keys.reduce((s, k) => s + (fs.existsSync(path.join(BUILD, `${k}${suffix}.webp`)) ? fs.statSync(path.join(BUILD, `${k}${suffix}.webp`)).size : 0), 0) / 1024;
console.log(`${keys.length} photos de tête, ${made} version(s) 1200 px créée(s)`);
console.log(`Poids total : 1600 px ${Math.round(kb('') / 1024)} Mo → 1200 px ${Math.round(kb('-md') / 1024)} Mo`);
if (errors.length) { console.log(`❌ ${errors.length} erreur(s) :\n  ${errors.join('\n  ')}`); process.exit(1); }
