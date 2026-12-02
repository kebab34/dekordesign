/**
 * Signale aux moteurs compatibles IndexNow (Bing, Yandex, Seznam, Naver…) les pages ajoutées, modifiées
 * ou supprimées depuis la mise en ligne précédente, en comparant les empreintes de build-seo.mjs.
 *
 * Usage : node scripts/seo/indexnow.mjs <empreintes-précédentes.json> <empreintes-actuelles.json>
 * Sans fichier précédent (premier passage), toutes les pages sont signalées. `--dry-run` : affiche sans envoyer.
 * Lancé automatiquement après chaque déploiement en production (.github/workflows/indexnow.yml).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HOST = 'www.dekordesign.fr';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH = 10000; // maximum par requête IndexNow

// La clé est le nom du fichier public/<clé>.txt, qui contient la clé elle-même (preuve de propriété du site)
const keyFile = fs.readdirSync(path.join(ROOT, 'public')).find(f => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('Fichier de clé IndexNow introuvable dans public/');
const key = keyFile.slice(0, -4);
if (fs.readFileSync(path.join(ROOT, 'public', keyFile), 'utf8').trim() !== key) {
  throw new Error(`Le contenu de public/${keyFile} doit être la clé elle-même`);
}

const dryRun = process.argv.includes('--dry-run');
const [previousPath, currentPath] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!currentPath) throw new Error('Usage : indexnow.mjs <précédent.json> <actuel.json>');
const read = file => (file && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);
const previous = read(previousPath);
const current = read(currentPath);
if (!current) throw new Error(`${currentPath} introuvable`);

// Pages nouvelles ou modifiées, et pages supprimées (les moteurs constatent alors leur disparition)
const changed = Object.keys(current).filter(url => !previous || previous[url] !== current[url]);
const removed = previous ? Object.keys(previous).filter(url => !(url in current)) : [];
const urls = [...changed, ...removed];

if (!urls.length) {
  console.log('IndexNow : aucune page modifiée, rien à signaler');
  process.exit(0);
}

const keyLocation = `https://${HOST}/${keyFile}`;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Juste après un déploiement, la clé peut ne pas être encore servie partout : on attend qu'elle soit en ligne
// (sans bloquer si la page reste inaccessible depuis ici, par exemple derrière la protection anti-robots)
if (!dryRun) {
  for (let attempt = 1; attempt <= 12; attempt++) {
    const body = await fetch(keyLocation).then(r => (r.ok ? r.text() : ''), () => '');
    if (body.trim() === key) break;
    if (attempt === 12) console.warn(`Clé non lue sur ${keyLocation} : envoi tenté quand même`);
    else await sleep(15000);
  }
}

// Envoi avec nouvelles tentatives en cas de refus temporaire (clé pas encore vérifiée, surcharge, réseau)
const submit = async urlList => {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation, urlList }),
    }).catch(err => ({ status: 0, text: async () => err.message }));
    // 200 : reçu ; 202 : reçu, clé en cours de vérification
    if (res.status === 200 || res.status === 202) return;
    const detail = `HTTP ${res.status} ${await res.text()}`;
    if (attempt === 5 || res.status === 400 || res.status === 422) throw new Error(`IndexNow a refusé l'envoi : ${detail}`);
    console.warn(`Tentative ${attempt} refusée (${detail.trim()}), nouvel essai dans 30 s`);
    await sleep(30000);
  }
};

for (let i = 0; !dryRun && i < urls.length; i += BATCH) await submit(urls.slice(i, i + BATCH));

console.log(`IndexNow${dryRun ? ' (essai, rien envoyé)' : ''} : ${urls.length} page(s) signalée(s) — ${changed.length} nouvelle(s) ou modifiée(s), ${removed.length} supprimée(s)`
  + (previous ? '' : ' (premier envoi : toutes les pages)'));
urls.slice(0, 15).forEach(url => console.log(`  ${url}`));
if (urls.length > 15) console.log(`  … et ${urls.length - 15} autre(s)`);
