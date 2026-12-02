/**
 * Classe chaque collection de carrelage par aspect (marbre, bois, pierre & béton) à partir du filtre
 * « Doku » (texture) du site du fournisseur Bien Seramik, et écrit src/data/tileLooks.js.
 *
 * Usage : node scripts/data/tile-looks.mjs
 * À relancer quand des collections sont ajoutées ; les pages thématiques se mettent à jour au build suivant.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SOURCE = 'https://www.bienseramik.com.tr/karolar/tum-karolar';
const OUT = path.join(ROOT, 'src', 'data', 'tileLooks.js');

const { productsData } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'collectionsIndex.js')).href);

const res = await fetch(SOURCE, { headers: { 'User-Agent': 'Mozilla/5.0 (DekorDesign catalogue sync)' } });
if (!res.ok) throw new Error(`${SOURCE} : HTTP ${res.status}`);
const html = await res.text();

// Chaque produit du fournisseur : <div class="col … prd-col" data-collection="Adel Grey" data-doku="Mermer" …>
const rows = [...html.matchAll(/data-collection="([^"]+)" data-doku="([^"]*)"/g)].map(m => ({ name: m[1], doku: m[2] }));
if (rows.length < 500) throw new Error(`Seulement ${rows.length} produits lus : la structure du site a peut-être changé`);

// Le nom fournisseur ajoute la couleur ou la variante (« Adel Grey », « Abella Decofon ») : on retrouve la collection
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const names = productsData.map(p => p.name).sort((a, b) => b.length - a.length);
const collectionOf = supplierName => names.find(n => norm(supplierName) === norm(n) || norm(supplierName).startsWith(`${norm(n)} `));

const textures = {};
for (const { name, doku } of rows) {
  const collection = collectionOf(name);
  if (collection && doku) (textures[collection] ||= new Set()).add(doku);
}

// Un seul aspect par collection, dans cet ordre de priorité
const LOOKS = [['bois', ['Ahşap']], ['marbre', ['Mermer']], ['pierre', ['Taş-Beton', 'Taş', 'Beton']]];
const looks = {};
for (const name of productsData.map(p => p.name).sort((a, b) => a.localeCompare(b))) {
  const found = LOOKS.find(([, dokus]) => dokus.some(d => textures[name]?.has(d)));
  if (found) looks[name] = found[0];
}

const count = look => Object.values(looks).filter(l => l === look).length;
fs.writeFileSync(OUT, `// Généré par scripts/data/tile-looks.mjs depuis le filtre « Doku » de ${SOURCE}
// Aspect de chaque collection : 'marbre' | 'bois' | 'pierre' (pierre et béton). Ne pas modifier à la main.
export const tileLooks = ${JSON.stringify(looks, null, 2)};
`);
console.log(`${Object.keys(looks).length}/${productsData.length} collections classées : `
  + `${count('marbre')} marbre, ${count('bois')} bois, ${count('pierre')} pierre & béton → ${path.relative(ROOT, OUT)}`);
