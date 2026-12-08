import React from 'react';

// Contenu pré-généré (scripts/seo/build-seo.mjs) gardé à l'écran pendant que le code de la première
// page se charge : sans cela, React remplace la page déjà affichée (photo de tête comprise) par un
// écran vide le temps de charger la page, d'où un flash noir. Après la première page, attente vide.
let ssrHtml = null;

export const captureSsr = root => {
  const copy = root.cloneNode(true);
  copy.querySelector('.ssr-top')?.remove(); // la vraie barre du haut est affichée par React
  ssrHtml = copy.innerHTML.trim() || null;
};

export const releaseSsr = () => { ssrHtml = null; };

export const PageFallback = () => (ssrHtml
  ? <div dangerouslySetInnerHTML={{ __html: ssrHtml }} />
  : <div style={{ minHeight: '100vh' }} />);
