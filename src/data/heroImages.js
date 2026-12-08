import { tileUrl } from '../config/assets.js';

// Photos affichées en tête d'une fiche collection : les rendus d'ambiance, sinon l'image principale
// (ou la vignette du premier produit). Seules les clés R2 (« tiles/… ») ont des versions 1200 px (-md) et 800 px (-800),
// générée par scripts/r2/hero-variants.mjs.
const isTileKey = key => typeof key === 'string' && key.startsWith('tiles/');

export const heroKeys = collData => {
  if (!collData) return [];
  const renders = (collData.renders || []).filter(Boolean);
  if (renders.length) return renders.filter(isTileKey);
  const main = collData.mainImage || collData.products?.[0]?.thumbnail;
  return isTileKey(main) ? [main] : [];
};

// srcset/sizes communs à la page et au pré-rendu (mêmes valeurs → le navigateur choisit le même
// fichier et ne télécharge la photo qu'une fois). url : version 1600 px d'une clé de heroKeys.
export const HERO_SIZES = '100vw';
export const heroSrcSet = url => `${url.replace(/\.webp$/, '-800.webp')} 800w, ${url.replace(/\.webp$/, '-md.webp')} 1200w, ${url} 1600w`;

// URL des photos de tête dans l'ordre d'affichage (page et pré-rendu). fallback : image du produit.
export const heroRenders = (collData, fallback) => {
  if (!collData) return [];
  const keys = (collData.renders || []).filter(Boolean);
  if (keys.length) return keys.map(k => tileUrl(k));
  const main = tileUrl(collData.mainImage || collData.products?.[0]?.thumbnail || null) || fallback;
  return main ? [main] : [];
};
