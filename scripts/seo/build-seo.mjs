/**
 * Étape post-build SEO (lancée par `npm run build`) :
 *  1. Recense toutes les pages du site à partir des données (collections, produits…)
 *  2. Écrit build/<page>/index.html : copie de index.html avec le titre, la description,
 *     l'URL canonique et l'image de partage propres à la page (lus par Google, WhatsApp,
 *     Facebook… sans exécuter le JavaScript)
 *     Le <div id="root"> reçoit aussi le contenu de la page en HTML (titre, description, fil d'Ariane,
 *     liens vers les produits) : lisible par les robots sans JavaScript, remplacé par React au chargement
 *  3. Génère build/sitemap.xml avec toutes ces pages, datées (<lastmod>) d'après build/seo-lastmod.json
 *
 * Avec `--fingerprints <fichier.json>` : écrit seulement l'empreinte du contenu de chaque page (sans build
 * préalable), utilisée par scripts/seo/indexnow.mjs pour ne signaler aux moteurs que les pages modifiées.
 *
 * Les règles SEO viennent de src/config/seo.js et src/config/seoPages.js, les mêmes que
 * celles du composant <SEO> : le HTML pré-généré et la page affichée concordent.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BUILD = path.join(ROOT, 'build');
const load = rel => import(pathToFileURL(path.join(ROOT, 'src', rel)).href);

const { SITE_URL, company, fullAddress } = await load('config/company.js');
const { PAGE_SEO } = await load('config/seoPages.js');
const seo = await load('config/seo.js');
const { collectionsData } = await load('data/collectionsData.js');
const { heroKeys, heroRenders, heroSrcSet, HERO_SIZES } = await load('data/heroImages.js');
// Photos de tête ayant une version 1200 px : même srcset que la page, pour un seul téléchargement
const { tileUrl } = await load('config/assets.js');
const heroUrls = new Set(Object.values(collectionsData).flatMap(heroKeys).map(k => tileUrl(k)));
const { productsData } = await load('data/collectionsIndex.js');
const { cuisineData } = await load('data/cuisineData.js');
const { kobosData } = await load('data/kobosData.js');
const { sopranoData } = await load('data/sopranoData.js');
const { menuiserieProducts, menuiserieCategories } = await load('data/menuiserieData.js');
const { exterieurProducts, exterieurCategories } = await load('data/exterieurData.js');
const { aderkaData } = await load('data/aderkaData.js');
const { realisations } = await load('data/realisations.js');
const { cannesStats } = await load('data/cannesStats.js');
const { tileThemes, themesOf, similarCollections } = await load('data/tileThemes.js');
const { guides } = await load('data/guides.js');
const { carouselData, slideSrcSet } = await load('data/content.js');
// data/catalogues.js importe des images (.png, via webpack) et ne se charge pas sous Node : on y lit
// la 1re couverture R2 (r2('<slug>')), celle de la 1re carte de CataloguePage
const firstCatalogue = fs.readFileSync(path.join(ROOT, 'src/data/catalogues.js'), 'utf8').match(/[.]{3}r2[(]'([^']+)'[)]/)?.[1];
if (!firstCatalogue) throw new Error('1re couverture introuvable dans src/data/catalogues.js');
const { assetUrl } = await load('config/assets.js');
const { rangeGuides } = await load('data/rangeGuides.js');
const rangeVars = Object.fromEntries(await Promise.all(Object.entries(rangeGuides).map(async ([p, g]) => [p, await g.vars()])));
const { default: fr } = await load('i18n/fr.js');
const catalogs = await Promise.all(['sanitaire', 'dus', 'armaturler', 'aksesuar', 'tamamlayici']
  .map(n => load(`components/BienCatalog/catalogs/${n}.js`).then(m => m.default)));

// ── 1. Inventaire des pages ────────────────────────────────────────────────────
const pages = [];
const add = (meta, priority = 0.6) => pages.push({ ...meta, priority });

for (const [canonical, meta] of Object.entries(PAGE_SEO)) {
  if (canonical === '/realisations' && !realisations.length) continue; // page masquée tant qu'elle est vide
  const legal = canonical === '/mentions-legales' || canonical === '/confidentialite';
  add({ ...meta, canonical }, canonical === '/' ? 1 : legal ? 0.2 : 0.8);
}

for (const product of productsData) {
  const collData = collectionsData[product.name];
  if (collData) add(seo.collectionSeo(product, collData), 0.7);
}

for (const catalog of catalogs) {
  if (catalog.seo) add({ ...catalog.seo, canonical: catalog.basePath }, 0.8);
  catalog.data.forEach(p => add(seo.bienProductSeo(catalog, p), 0.5));
}

cuisineData.forEach(p => add(seo.cuisineSeo(p)));
kobosData.forEach(p => add(seo.kobosSeo(p)));
sopranoData.forEach(p => add(seo.sopranoSeo(p)));
menuiserieProducts.forEach(p => add(seo.menuiserieSeo(p, menuiserieCategories.find(c => c.slug === p.mainCategory)?.name)));
exterieurProducts.forEach(p => add(seo.exterieurSeo(p, exterieurCategories.find(c => c.slug === p.mainCategory)?.name)));

const seriesNames = [...new Set(aderkaData.map(d => d.series))];
for (const name of seriesNames) {
  const slug = name.toLowerCase();
  const doors = aderkaData.filter(d => d.series === name);
  add(seo.aderkaSeriesSeo(slug, name, doors), 0.7);
  doors.forEach(d => add(seo.aderkaDoorSeo(slug, d)));
}

realisations.forEach(r => add(seo.realisationSeo(r), 0.7));
tileThemes.forEach(t => add(t.seo, 0.8));
guides.forEach(g => add({ title: g.title, description: g.description, canonical: `/conseils/${g.slug}` }, 0.7));

// Doublons éventuels : on garde la première occurrence
const seen = new Set();
const unique = pages.filter(p => !seen.has(p.canonical) && seen.add(p.canonical));

// ── 2. HTML par page ───────────────────────────────────────────────────────────
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const headFor = page => {
  const title = esc(seo.seoTitle(page.title));
  const desc = esc(page.description || seo.DEFAULT_DESCRIPTION);
  const url = esc(`${SITE_URL}${page.canonical}`);
  const img = esc(seo.shareImage(page.image));
  return `<title>${title}</title>`
    + `<meta data-rh="true" name="description" content="${desc}"/>`
    + `<link data-rh="true" rel="canonical" href="${url}"/>`
    + `<meta data-rh="true" property="og:url" content="${url}"/>`
    + `<meta data-rh="true" property="og:title" content="${title}"/>`
    + `<meta data-rh="true" property="og:description" content="${desc}"/>`
    + `<meta data-rh="true" property="og:image" content="${img}"/>`
    + `<meta data-rh="true" name="twitter:title" content="${title}"/>`
    + `<meta data-rh="true" name="twitter:description" content="${desc}"/>`
    + `<meta data-rh="true" name="twitter:image" content="${img}"/>`
    + breadcrumbFor(page);
};

// ── Contenu HTML de chaque page (dans #root, remplacé par React au chargement) ──
// Arborescence déduite des URL : /cuisines/12 a pour parent /cuisines ; les collections (/collection/x) dépendent de /collections
const byPath = new Map(unique.map(p => [p.canonical, p]));
const parentOf = canonical => {
  if (canonical === '/') return null;
  if (canonical.startsWith('/collection/')) return '/collections';
  const up = canonical.split('/').slice(0, -1).join('/') || '/';
  return byPath.has(up) ? up : '/';
};
const children = new Map();
for (const p of unique) {
  const parent = parentOf(p.canonical);
  if (parent !== null) children.set(parent, [...(children.get(parent) || []), p]);
}
const MAIN_NAV = [['/collections', 'Carrelage'], ['/sanitaire', 'Salle de bain'], ['/cuisines', 'Cuisines'], ['/meubles', 'Meubles de salle de bain'],
  ['/menuiserie', 'Menuiserie'], ['/exterieur', 'Extérieur'], ['/portes-pivot', 'Portes pivot'], ['/catalogues', 'Catalogues'], ['/contact', 'Contact']]
  .filter(([c]) => byPath.has(c));
const link = p => `<a href="${esc(p.canonical)}">${esc(p.title || seo.DEFAULT_TITLE)}</a>`;
const list = pages => `<ul>${pages.map(p => `<li>${link(p)}</li>`).join('')}</ul>`;

// Texte complet de certaines pages, repris des traductions françaises (mêmes phrases que la page affichée)
const fill = (text, vars) => text.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '');
const EXTRA = {
  '/carrelage-cannes': () => {
    const c = fr.cannes;
    const vars = { ...cannesStats, address: fullAddress, phone: company.phone };
    const sections = Object.entries(c.sections).map(([key, s]) =>
      `<h2>${esc(s.title)}</h2><p>${esc(fill(s.text, { ...vars, count: cannesStats[key] }))}</p>`).join('');
    return `<p>${esc(fill(c.intro1, vars))}</p><p>${esc(c.intro2)}</p>${sections}`
      + `<h2>${esc(c.showroom.title)}</h2><p>${esc(fill(c.showroom.text, vars))}</p><p>${esc(c.showroom.more)}</p>`
      + `<h2>${esc(c.faqTitle)}</h2>${c.faq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(fill(f.a, vars))}</p>`).join('')}`;
  },
  // Pages thématiques : introduction, conseils, questions fréquentes et liens vers toutes les collections
  ...Object.fromEntries(tileThemes.map(theme => [theme.path, () => {
    const c = fr.themes[theme.key];
    const count = theme.collections.length;
    return `<p>${esc(fill(c.intro, { count }))}</p>`
      + `<h2>${esc(fr.themes.tipsTitle)}</h2>${c.tips.map(tip => `<p>${esc(tip)}</p>`).join('')}`
      + `<h2>${esc(fill(fr.themes.gridTitle, { count }))}</h2>`
      + `<ul>${theme.collections.map(p => `<li><a href="/collection/${encodeURIComponent(p.name)}">Carrelage ${esc(p.name)}</a></li>`).join('')}</ul>`
      + `<h2>${esc(fr.themes.faqTitle)}</h2>${[...c.faq, fr.themes.poseFaq].map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`;
  }])),
  // Pages de gammes : description, puis conseils et questions fréquentes (mêmes textes que le bloc affiché)
  ...Object.fromEntries(Object.entries(rangeGuides).map(([pagePath, guide]) => [pagePath, () => {
    const c = fr.ranges[guide.key];
    const vars = { ...rangeVars[pagePath], address: fullAddress };
    const page = byPath.get(pagePath);
    return `<p>${esc(page?.description || '')}</p>`
      + `<h2>${esc(c.title)}</h2><p>${esc(fill(c.intro, vars))}</p>${c.tips.map(tip => `<p>${esc(tip)}</p>`).join('')}`
      + `<h2>${esc(fr.themes.faqTitle)}</h2>${c.faq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(fill(f.a, vars))}</p>`).join('')}`;
  }])),
  // Guides : texte complet de l'article
  ...Object.fromEntries(guides.map(guide => [`/conseils/${guide.slug}`, () => `<p>${esc(guide.intro)}</p>`
    + guide.sections.map(s => `<h2>${esc(s.title)}</h2>`
      + (s.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join('')
      + (s.list ? `<ul>${s.list.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : '')).join('')
    + `<h2>Pour aller plus loin</h2><ul>${guide.related.map(r => `<li><a href="${esc(r.to)}">${esc(r.label)}</a></li>`).join('')}</ul>`])),
};

const trailOf = page => {
  const trail = [];
  for (let c = parentOf(page.canonical); c !== null; c = parentOf(c)) trail.unshift(byPath.get(c));
  return trail;
};

// Fil d'Ariane en données structurées : Google peut l'afficher à la place de l'URL dans ses résultats
const breadcrumbFor = page => {
  const trail = trailOf(page);
  if (!trail.length) return '';
  // Libellé court : « Carrelage Abella » plutôt que « Carrelage Abella — Collection »
  const name = p => (p.canonical === '/' ? 'Accueil' : p.title.split(' — ')[0]);
  const items = [...trail, page].map((p, i) => ({
    '@type': 'ListItem', position: i + 1, name: name(p), item: `${SITE_URL}${p.canonical}`,
  }));
  const json = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items });
  return `<script type="application/ld+json">${json.replace(/</g, '\\u003c')}</script>`;
};

// Accueil : première photo du carrousel affichée dès le HTML, à la place exacte qu'elle occupera une
// fois la page chargée (barre du haut puis carrousel, mêmes cadrage et assombrissement), pour qu'elle
// apparaisse sans attendre le JavaScript. Mêmes src/srcset que la page et le préchargement.
const homeHero = () => {
  const url = carouselData[0].url;
  return '<div class="ssr-top"></div><div class="ssr-hero"><div>'
    + `<img src="${esc(url)}" srcset="${esc(slideSrcSet(url))}" sizes="100vw" alt="" fetchpriority="high"></div></div>`;
};

// Fiche collection : première photo de tête affichée dès le HTML, à sa place (sous la barre du haut),
// avec le cadrage (agrandissement de la parallaxe) et le dégradé de la page
const collectionHero = product => {
  const url = heroRenders(collectionsData[product.name], product.image)[0];
  if (!url) return '';
  const srcset = heroUrls.has(url) ? ` srcset="${esc(heroSrcSet(url))}" sizes="${HERO_SIZES}"` : '';
  return `<div class="ssr-top"></div><div class="ssr-cdp"><img src="${esc(url)}"${srcset} alt="${esc(`Carrelage ${product.name}`)}" fetchpriority="high"><div></div></div>`;
};

const bodyFor = page => {
  const trail = trailOf(page);
  const kids = children.get(page.canonical) || [];
  // Fiche collection : collections proches (même aspect) et pages thématiques, comme la page affichée
  const product = page.canonical.startsWith('/collection/')
    && productsData.find(p => `/collection/${encodeURIComponent(p.name)}` === page.canonical);
  const siblings = kids.length ? [] : product
    ? similarCollections(product, 8).map(p => byPath.get(`/collection/${encodeURIComponent(p.name)}`)).filter(Boolean)
    : (children.get(parentOf(page.canonical)) || []).filter(p => p !== page).slice(0, 12);
  const themeLinks = product
    ? [...themesOf(product).map(t => `<a href="${t.path}">${esc(fr.themes[t.key].title)}</a>`), '<a href="/carrelage-cannes">Carrelage à Cannes</a>'].join(' · ')
    : '';
  const h1 = page.canonical === '/' ? seo.DEFAULT_TITLE : page.title;
  return (page.canonical === '/' ? homeHero() : product ? collectionHero(product) : '') + '<div class="ssr">'
    + `<header><a href="/"><strong>${esc(company.brand)}</strong></a><nav>${MAIN_NAV.map(([c, label]) => `<a href="${c}">${esc(label)}</a>`).join(' · ')}</nav></header>`
    + '<main>'
    + (trail.length ? `<nav aria-label="Fil d'Ariane">${[...trail.map(link), esc(page.title)].join(' › ')}</nav>` : '')
    + `<h1>${esc(h1)}</h1>`
    + (EXTRA[page.canonical] ? EXTRA[page.canonical]() : `<p>${esc(page.description || seo.DEFAULT_DESCRIPTION)}</p>`)
    + (page.image && !product ? `<img src="${esc(page.image)}"${heroUrls.has(page.image) ? ` srcset="${esc(heroSrcSet(page.image))}" sizes="${HERO_SIZES}"` : ''} alt="${esc(page.title)}" width="600" loading="lazy">` : '')
    + (kids.length ? list(kids) : '')
    + (siblings.length ? `<h2>Voir aussi</h2>${list(siblings)}` : '')
    + (themeLinks ? `<p>${themeLinks}</p>` : '')
    + '</main>'
    + `<footer><p>${esc(company.brand)} — showroom carrelage, salle de bain, cuisine et menuiserie · ${esc(fullAddress)} · `
    + `<a href="tel:${esc(company.phoneHref)}">${esc(company.phone)}</a> · <a href="mailto:${esc(company.email)}">${esc(company.email)}</a></p></footer>`
    + '</div>';
};

// Empreinte du contenu propre à chaque page (balises SEO + contenu pré-généré), indépendante des fichiers JS du build
const fingerprint = page => crypto.createHash('sha1').update(headFor(page) + bodyFor(page)).digest('hex').slice(0, 16);
const fingerprintsArg = process.argv.indexOf('--fingerprints');
if (fingerprintsArg !== -1) {
  const out = process.argv[fingerprintsArg + 1];
  if (!out) throw new Error('Usage : build-seo.mjs --fingerprints <fichier.json>');
  const fingerprints = Object.fromEntries(unique.map(page => [
    `${SITE_URL}${page.canonical}`,
    fingerprint(page),
  ]));
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(fingerprints, null, 1));
  console.log(`Empreintes : ${unique.length} pages → ${out}`);
  process.exit(0);
}

// Mise en forme minimale du contenu pré-généré, le temps que React prenne le relais
const SSR_STYLE = '<style>body{background:#0a0a0a}.ssr{max-width:1100px;margin:0 auto;padding:40px 20px;color:#bbb;'
  + 'font-family:Georgia,serif;line-height:1.6}.ssr a{color:#d4af37}.ssr h1{color:#fff;font-weight:400}'
  + '.ssr ul{columns:3 220px;padding-left:18px}.ssr img{display:block;width:600px;max-width:100%;height:auto;aspect-ratio:4/3;object-fit:contain}.ssr header,.ssr footer{margin:20px 0}'
  // Photo d'accueil (homeHero) : hauteurs de la barre du haut (Header.css) et du carrousel (Carousel.css)
  + 'body{margin:0}.ssr-top{height:115px}.ssr-hero{position:relative;height:100vh;overflow:hidden}'
  + '.ssr-hero div{position:absolute;inset:-50px;overflow:hidden}'
  + '.ssr-hero img{width:100%;height:100%;object-fit:cover;filter:brightness(.5) saturate(1.1);transform:scale(1.1)}'
  + '@media(max-width:1600px){.ssr-top{height:97px}}@media(max-width:1350px){.ssr-top{height:87px}}'
  + '@media(max-width:1200px){.ssr-top{height:75px}}@media(max-width:768px){.ssr-top{height:71px}.ssr-hero{height:65vh}}'
  + '@media(max-width:480px){.ssr-hero{height:55vh}}'
  // Fiche collection (collectionHero) : hauteurs de .cdp-hero (CollectionDetailPage.css)
  + '.ssr-cdp{position:relative;height:72vh;min-height:460px;max-height:700px;overflow:hidden}'
  + '.ssr-cdp img,.ssr-cdp div{position:absolute;inset:0;width:100%;height:100%}'
  + '.ssr-cdp img{object-fit:cover;transform:scale(1.1)}'
  + '.ssr-cdp div{background:linear-gradient(to bottom,rgba(0,0,0,.35) 0%,rgba(0,0,0,.1) 30%,rgba(0,0,0,.55) 70%,rgba(0,0,0,.85) 100%)}'
  + '@media(max-width:900px){.ssr-cdp{height:55vh}}@media(max-width:600px){.ssr-cdp{height:50vh;min-height:320px}}</style>';

const template = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
// Le HTML de CRA est minifié (commentaires supprimés) : on repère le <title> et les balises data-rh
const TITLE = /<title>[\s\S]*?<\/title>/;
const RH_TAGS = /<(?:meta|link)\s[^>]*data-rh=["']?true["']?[^>]*>/g;
if (!TITLE.test(template) || !(template.match(RH_TAGS) || []).length) {
  throw new Error('Balises SEO (<title> et data-rh) introuvables dans build/index.html');
}

const ROOT_DIV = '<div id="root"></div>';
if (!template.includes(ROOT_DIV)) throw new Error('<div id="root"></div> introuvable dans build/index.html');

// Gabarit : on retire les balises de la page d'accueil et on laisse un point d'insertion à la place du <title>
const base = template.replace(RH_TAGS, '').replace(TITLE, '%%SEO%%').replace('</head>', SSR_STYLE + '</head>');

// Code propre à chaque page (chunks nommés dans App.jsx) : annoncé dès le HTML pour qu'il se télécharge
// en même temps que main.js, au lieu d'être découvert ensuite. Hors empreinte IndexNow : les noms de
// fichiers changent à chaque build sans que le contenu de la page change.
const CHUNK_FILES = Object.values(JSON.parse(fs.readFileSync(path.join(BUILD, 'asset-manifest.json'), 'utf8')).files);
const chunkFiles = name => CHUNK_FILES.filter(f => new RegExp(`^/static/(js|css)/${name}[.][0-9a-f]+[.]chunk[.](js|css)$`).test(f));
const BIEN = { '/sanitaire': 'sanitaire', '/douche': 'dus', '/armaturler': 'armaturler', '/bain-accessoires': 'aksesuar' };
const SIMPLE = {
  '/collections': 'CollectionsPage', '/catalogues': 'CataloguePage', '/contact': 'ContactPage',
  '/carrelage-cannes': 'CannesPage', '/conseils': 'GuidesPage', '/accessoires': 'TamamlayiciPage',
  '/cuisines': 'CuisinePage', '/meubles': 'KobosPage', '/cuisines-soprano': 'SopranoPage',
  '/menuiserie': 'MenuiseriePage', '/exterieur': 'ExterieurPage', '/portes-pivot': 'AderkaSeriesPage',
  '/mentions-legales': 'MentionsLegales', '/confidentialite': 'Confidentialite', '/realisations': 'RealisationsPage',
  ...Object.fromEntries(tileThemes.map(t => [t.path, 'ThemePage'])),
};
const DETAIL = {
  '/collection': 'CollectionDetailPage', '/conseils': 'GuidesPage', '/cuisines': 'CuisineDetailPage',
  '/meubles': 'KobosDetailPage', '/cuisines-soprano': 'SopranoDetailPage', '/menuiserie': 'MenuiserieDetailPage',
  '/exterieur': 'ExterieurDetailPage', '/accessoires': 'BienDetailPage', '/realisations': 'RealisationDetailPage',
};
const chunksFor = canonical => {
  const parts = canonical.split('/').filter(Boolean);
  const top = `/${parts[0] || ''}`;
  if (BIEN[top]) return [parts.length > 1 ? 'page-BienDetailPage' : 'page-BienListPage', `catalog-${BIEN[top]}`];
  if (top === '/accessoires' && parts.length > 1) return ['page-BienDetailPage', 'catalog-tamamlayici'];
  if (top === '/portes-pivot') return [['page-AderkaSeriesPage', 'page-AderkaPage', 'page-AderkaDetailPage'][Math.min(parts.length, 3) - 1]];
  const name = parts.length > 1 ? DETAIL[top] : SIMPLE[canonical];
  return name ? [`page-${name}`] : [];
};
// Fichiers partagés (ex. la base carrelage, commune à plusieurs pages) : main.js charge chaque page par
// Promise.all([x.e(410), x.e(301)]) ; on retrouve ces groupes et le nom des chunks (x.u = … {301:"page-…"})
// pour annoncer aussi les fichiers dont dépend chaque page. Si le format change, seuls les chunks nommés.
const MAIN_JS = fs.readFileSync(path.join(BUILD, CHUNK_FILES.find(f => /^\/static\/js\/main\.[0-9a-f]+\.js$/.test(f))), 'utf8');
const CHUNK_NAMES = Object.fromEntries([...(MAIN_JS.match(/"static\/js\/"\+\(\{([^}]*)\}/)?.[1] || '').matchAll(/(\d+):"([\w-]+)"/g)]
  .map(([, id, name]) => [name, id]));
const LOAD_GROUPS = [...MAIN_JS.matchAll(/Promise\.all\(\[((?:[\w$]+\.e\(\d+\),?)+)\]\)/g)]
  .map(([, list]) => [...list.matchAll(/\.e\((\d+)\)/g)].map(m => m[1]));
const NAME_OF = Object.fromEntries(Object.entries(CHUNK_NAMES).map(([name, id]) => [id, name]));
if (!Object.keys(CHUNK_NAMES).length || !LOAD_GROUPS.length) console.warn('⚠ Dépendances des chunks introuvables dans main.js : seuls les chunks nommés sont annoncés');
const withDeps = name => {
  const id = CHUNK_NAMES[name];
  const ids = new Set(LOAD_GROUPS.filter(g => g.includes(id)).flat());
  return ids.size ? [...ids].map(i => NAME_OF[i] || i) : [name];
};
// Accueil : la grande photo du carrousel n'apparaît qu'une fois le JavaScript exécuté ; annoncée
// dans le HTML, elle se télécharge dès le départ (même srcset que la page → un seul téléchargement)
// Pages en grille : la photo de la 1re carte (sans filtre, ordre des données) est l'élément principal de
// la page mais n'est demandée qu'une fois la page affichée par React ; annoncée ici, elle est prête à temps.
const FIRST_CARD = {
  '/cuisines': cuisineData[0]?.image, // CuisinePage : Atölye puis Soprano
  '/exterieur': exterieurProducts[0]?.image, // ExterieurPage
  '/catalogues': assetUrl(`catalogues/covers/${firstCatalogue}.webp`), // CataloguePage : 1er groupe
};
const heroPreload = canonical => {
  if (FIRST_CARD[canonical]) return `<link rel="preload" as="image" href="${esc(FIRST_CARD[canonical])}" fetchpriority="high">`;
  if (canonical !== '/') return '';
  const url = carouselData[0].url;
  return `<link rel="preload" as="image" href="${esc(url)}" imagesrcset="${esc(slideSrcSet(url))}" imagesizes="100vw" fetchpriority="high">`;
};
const preloadsFor = canonical => heroPreload(canonical) + [...new Set(chunksFor(canonical).flatMap(withDeps))].flatMap(chunkFiles)
  .map(f => f.endsWith('.css') ? `<link rel="stylesheet" href="${f}">` : `<link rel="preload" as="script" href="${f}">`).join('');

let written = 0;
for (const page of unique) {
  const html = base.replace('%%SEO%%', () => headFor(page) + preloadsFor(page.canonical))
    .replace(ROOT_DIV, () => `<div id="root">${bodyFor(page)}</div>`);
  if (page.canonical === '/') {
    fs.writeFileSync(path.join(BUILD, 'index.html'), html);
  } else {
    // Le serveur cherche le fichier sous le chemin décodé (« Yoga Wood », pas « Yoga%20Wood »)
    const dir = path.join(BUILD, ...page.canonical.split('/').filter(Boolean).map(decodeURIComponent));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  }
  written++;
}

// Pages hors sitemap, non indexées. 404.html : servie par Vercel avec le code 404 pour toute adresse
// inconnue (vercel.json n'a plus de renvoi général vers index.html), React y affiche NotFoundPage.
// /recherche : page de l'application sans contenu propre à pré-générer.
const noindexPage = (title, text) => base
  .replace(/<meta name="robots"[^>]*>/, '') // « index, follow » du modèle
  .replace('%%SEO%%', () => `<title>${esc(seo.seoTitle(title))}</title><meta name="robots" content="noindex"/>`)
  .replace(ROOT_DIV, () => '<div id="root"><div class="ssr">'
    + `<header><a href="/"><strong>${esc(company.brand)}</strong></a><nav>${MAIN_NAV.map(([c, label]) => `<a href="${c}">${esc(label)}</a>`).join(' · ')}</nav></header>`
    + `<main><h1>${esc(title)}</h1>${text}</main></div></div>`);
fs.writeFileSync(path.join(BUILD, '404.html'), noindexPage('Page introuvable',
  '<p>Cette page n’existe pas ou a été déplacée.</p><p><a href="/">Accueil</a> · <a href="/collections">Collections de carrelage</a> · <a href="/contact">Contact</a></p>'));
fs.mkdirSync(path.join(BUILD, 'recherche'), { recursive: true });
fs.writeFileSync(path.join(BUILD, 'recherche', 'index.html'), noindexPage('Recherche', ''));

// ── 3. Sitemap ─────────────────────────────────────────────────────────────────
// <lastmod> n'a de valeur que s'il est exact (Google ignore les dates peu fiables) : chaque mise en
// ligne publie seo-lastmod.json (empreinte et date de chaque page) ; le build suivant le relit sur le
// site en ligne et ne change la date que des pages dont l'empreinte a changé (ou des pages nouvelles).
// Date inconnue (premier passage, site injoignable) : pas de <lastmod> pour la page, comme avant.
const LASTMOD_FILE = 'seo-lastmod.json';
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date()); // AAAA-MM-JJ
let previous = null; // null : état précédent inconnu
try {
  const res = await fetch(`${SITE_URL}/${LASTMOD_FILE}`, { signal: AbortSignal.timeout(15000) });
  if (res.ok) previous = await res.json();
  else console.warn(`SEO : ${LASTMOD_FILE} absent du site en ligne (${res.status}) — dates inconnues pour ce build`);
} catch (e) {
  console.warn(`SEO : ${LASTMOD_FILE} illisible sur le site en ligne (${e.message}) — dates inconnues pour ce build`);
}
const lastmod = Object.fromEntries(unique.map(p => {
  const url = SITE_URL + p.canonical, fp = fingerprint(p), prev = previous?.[url];
  return [url, { fp, date: !previous ? null : !prev ? today : prev.fp === fp ? prev.date : today }];
}));
fs.writeFileSync(path.join(BUILD, LASTMOD_FILE), JSON.stringify(lastmod));
const dated = Object.values(lastmod).filter(v => v.date).length;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique.map(p => {
  const { date } = lastmod[SITE_URL + p.canonical];
  return `  <url><loc>${esc(SITE_URL + p.canonical)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}<priority>${p.priority.toFixed(1)}</priority></url>`;
}).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(BUILD, 'sitemap.xml'), sitemap);

console.log(`SEO : ${written} pages pré-générées, sitemap de ${unique.length} URLs (${dated} datées)`);
