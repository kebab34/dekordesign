/**
 * Photos d'ambiance de l'accueil (carrousel, « Espaces par destination », catégories de produits),
 * hébergées sur R2 au lieu d'être chargées depuis images.unsplash.com : une connexion de moins vers
 * un domaine tiers au chargement de l'accueil, et des fichiers WebP réglés pour le site.
 *
 * Télécharge chaque photo une fois en grand (.r2-build/home-src/), puis écrit les largeurs utilisées
 * par le site dans .r2-build/home/<id>-<largeur>.webp. Envoi : node scripts/r2/upload.js home
 *
 * Usage : node scripts/r2/home-photos.mjs
 */
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { HOME_PHOTOS } from '../../src/data/homePhotos.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = path.join(ROOT, '.r2-build', 'home-src');
const OUT = path.join(ROOT, '.r2-build', 'home');
fs.mkdirSync(SRC, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

let made = 0;
for (const [id, widths] of Object.entries(HOME_PHOTOS)) {
  const src = path.join(SRC, `${id}.jpg`);
  if (!fs.existsSync(src)) {
    const res = await fetch(`https://images.unsplash.com/photo-${id}?w=${Math.max(...widths)}&q=92&fm=jpg&fit=crop`);
    if (!res.ok) throw new Error(`${id} : HTTP ${res.status}`);
    fs.writeFileSync(src, Buffer.from(await res.arrayBuffer()));
  }
  for (const w of widths) {
    const dest = path.join(OUT, `${id}-${w}.webp`);
    if (fs.existsSync(dest)) continue;
    await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(dest);
    made++;
  }
}
const files = fs.readdirSync(OUT);
const kb = Math.round(files.reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0) / 1024);
console.log(`${Object.keys(HOME_PHOTOS).length} photos, ${made} fichier(s) créé(s), ${files.length} au total (${kb} Ko)`);
