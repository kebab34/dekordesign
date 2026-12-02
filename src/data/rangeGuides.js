// Bloc « conseils + questions fréquentes » en bas des pages de gammes (cuisines, sanitaires, menuiserie…).
// Textes : i18n ranges.<key> ; chiffres calculés depuis les données de la gamme. Chaque gamme ne charge que
// ses propres données (déjà chargées par la page elle-même : aucun surcoût). Pré-rendu par build-seo.mjs.
const catalog = name => import(`../components/BienCatalog/catalogs/${name}.js`).then(m => m.default.data);
const countBy = (items, field, value) => items.filter(p => p[field] === value).length;

export const rangeGuides = {
  '/cuisines': {
    key: 'cuisines',
    vars: async () => {
      const [{ cuisineData }, { sopranoData }] = await Promise.all([import('./cuisineData.js'), import('./sopranoData.js')]);
      return { total: cuisineData.length + sopranoData.length, atelier: cuisineData.length, soprano: sopranoData.length };
    },
  },
  '/meubles': {
    key: 'meubles',
    vars: async () => ({ count: (await import('./kobosData.js')).kobosData.length }),
  },
  '/sanitaire': {
    key: 'sanitaire',
    vars: async () => {
      const data = await catalog('sanitaire');
      return { count: data.length, lavabos: countBy(data, 'category', 'Lavabo'), wc: countBy(data, 'category', 'WC Suspendu') + countBy(data, 'category', 'WC Compact') };
    },
  },
  '/douche': {
    key: 'douche',
    vars: async () => {
      const data = await catalog('dus');
      return { count: data.length, complets: countBy(data, 'category', 'Systèmes de douche complets'), colonnes: countBy(data, 'category', 'Colonnes de douche') };
    },
  },
  '/armaturler': {
    key: 'robinetterie',
    vars: async () => ({ count: (await catalog('armaturler')).length }),
  },
  '/menuiserie': {
    key: 'menuiserie',
    vars: async () => {
      const { menuiserieProducts } = await import('./menuiserieData.js');
      return { count: menuiserieProducts.length, entree: countBy(menuiserieProducts, 'mainCategory', 'portes-entree') };
    },
  },
  '/exterieur': {
    key: 'exterieur',
    vars: async () => ({ pergolas: countBy((await import('./exterieurData.js')).exterieurProducts, 'mainCategory', 'pergola') }),
  },
  '/portes-pivot': {
    key: 'portesPivot',
    vars: async () => {
      const { aderkaData } = await import('./aderkaData.js');
      return { count: aderkaData.length, series: new Set(aderkaData.map(d => d.series)).size };
    },
  },
};
