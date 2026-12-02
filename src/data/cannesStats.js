import { productsData } from './collectionsIndex.js';
import { collectionsData } from './collectionsData.js';

// Chiffres de la page « Carrelage à Cannes », calculés depuis le catalogue pour rester exacts
// quand des collections sont ajoutées. Partagés par la page et par le pré-rendu SEO.
const withCategory = cat => productsData.filter(p => p.categories?.includes(cat));
const withSize = size => productsData.filter(p => p.sizes?.includes(size));
const withFinish = re => productsData.filter(p => re.test(p.material || ''));

// Quelques collections illustrées par thème : seulement celles qui ont une photo de mise en situation
// (les scans de carreaux seuls ont parfois des bandes blanches), chacune une seule fois sur la page
const used = new Set();
const pick = (list, n = 4) => {
  const chosen = list.filter(p => /-render/.test(p.image || '') && !used.has(p.name)).slice(0, n);
  chosen.forEach(p => used.add(p.name));
  return chosen;
};

export const cannesStats = {
  collections: productsData.length,
  references: Object.values(collectionsData).reduce((sum, c) => sum + (c.products?.length || 0), 0),
  bathroom: withCategory('Salle de Bain').length,
  kitchen: withCategory('Cuisine').length,
  outdoor: withCategory('Extérieur').length,
  large: withSize('60x120').length,
  mat: withFinish(/^mat/i).length,
  lappato: withFinish(/lappato/i).length,
  brillant: withFinish(/brillant/i).length,
};

export const cannesShowcase = {
  bathroom: pick(withCategory('Salle de Bain').filter(p => p.sizes?.includes('30x60'))),
  kitchen: pick(withCategory('Cuisine').filter(p => p.material === 'Brillant')),
  outdoor: pick(withCategory('Extérieur')),
  large: pick(productsData.filter(p => p.sizes?.some(s => ['120x120', '100x100'].includes(s)))),
};
