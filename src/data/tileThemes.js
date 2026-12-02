import { productsData } from './collectionsIndex.js';
import { tileLooks } from './tileLooks.js';

// Pages thématiques du carrelage (aspect, usage, format). Textes : i18n themes.<key> ;
// collections et chiffres calculés ici, partagés par la page et par le pré-rendu SEO.
const LARGE_SIZES = ['60x120', '80x80', '100x100', '120x120'];

const THEMES = [
  { key: 'marble', path: '/carrelage-effet-marbre', label: 'effet marbre', match: p => tileLooks[p.name] === 'marbre' },
  { key: 'wood', path: '/carrelage-effet-bois', label: 'effet bois', match: p => tileLooks[p.name] === 'bois' },
  { key: 'stone', path: '/carrelage-effet-pierre-beton', label: 'effet pierre et béton', match: p => tileLooks[p.name] === 'pierre' },
  { key: 'outdoor', path: '/carrelage-exterieur', label: 'extérieur', match: p => p.categories?.includes('Extérieur') },
  { key: 'large', path: '/carrelage-grand-format', label: 'grand format', match: p => p.sizes?.some(s => LARGE_SIZES.includes(s)) },
];

// Valeurs les plus fréquentes d'une liste (formats, finitions)
const top = (values, n) => {
  const counts = {};
  values.filter(Boolean).forEach(v => { counts[v] = (counts[v] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, n).map(([v]) => v);
};

export const tileThemes = THEMES.map(theme => {
  const collections = productsData.filter(theme.match);
  const sizes = theme.key === 'large'
    ? top(collections.flatMap(p => p.sizes).filter(s => LARGE_SIZES.includes(s)), 4)
    : top(collections.flatMap(p => p.sizes), 5);
  const finishes = top(collections.map(p => p.material), 3);
  return {
    ...theme,
    collections,
    sizes,
    finishes,
    seo: {
      title: `Carrelage ${theme.label} à Cannes — ${collections.length} collections`,
      description: `Carrelage ${theme.label} : ${collections.length} collections, formats ${sizes.slice(0, 3).join(', ')}. `
        + 'Conseils et devis au showroom Dekor & Design à Cannes.',
      canonical: theme.path,
      image: collections.find(p => /-render/.test(p.image || ''))?.image,
    },
  };
});

export const themeByKey = Object.fromEntries(tileThemes.map(t => [t.key, t]));

// Pages thématiques auxquelles appartient une collection (liens depuis sa fiche)
export const themesOf = product => tileThemes.filter(theme => theme.match(product));

// Collections proches : même aspect (marbre, bois, pierre) en priorité, puis catégories communes.
// À score égal, les voisines suivantes dans la liste : chaque fiche renvoie vers des collections différentes.
export const similarCollections = (product, n = 4) => {
  const look = tileLooks[product.name];
  const shared = p => p.categories?.some(cat => product.categories?.includes(cat));
  const score = p => (look && tileLooks[p.name] === look ? 2 : 0) + (shared(p) ? 1 : 0);
  const total = productsData.length;
  const from = productsData.findIndex(p => p.name === product.name);
  const distance = p => (productsData.indexOf(p) - from + total) % total;
  return productsData
    .filter(p => p.name !== product.name && score(p) > 0)
    .sort((a, b) => score(b) - score(a) || distance(a) - distance(b))
    .slice(0, n);
};
