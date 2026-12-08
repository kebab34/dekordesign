import { ASSET_BASE } from '../config/assets.js';

// Photos d'ambiance de l'accueil (origine Unsplash), recopiées sur R2 par scripts/r2/home-photos.mjs.
// Clé = identifiant Unsplash, valeur = largeurs générées (celles qu'utilise le site).
export const SLIDE_WIDTHS = [640, 960, 1280, 1920];
const ROOM = [800];
const PRODUCT = [600];

export const HOME_PHOTOS = {
  // Carrousel
  '1600210492486-724fe5c67fb0': SLIDE_WIDTHS,
  '1600566753086-00f18fb6b3ea': SLIDE_WIDTHS,
  '1552321554-5fefe8c9ef14': [...SLIDE_WIDTHS, ...ROOM, ...PRODUCT],
  // Espaces par destination
  '1556911220-bff31c812dba': ROOM,
  '1616486338812-3dadae4b4ace': ROOM,
  '1600585154526-990dced4db0d': ROOM,
  '1585320806297-9794b3e4eeae': ROOM,
  '1600047509807-ba8f99d2cdde': ROOM,
  // Catégories de produits
  '1584622650111-993a426fbf0a': PRODUCT,
  '1507652313519-d4e9174996dd': PRODUCT,
  '1564540586988-aa4e53c3d799': PRODUCT,
};

export const homePhoto = (id, width) => {
  if (!HOME_PHOTOS[id]?.includes(width)) throw new Error(`Photo d'accueil ${id} absente en ${width} px`);
  return `${ASSET_BASE}/home/${id}-${width}.webp`;
};
