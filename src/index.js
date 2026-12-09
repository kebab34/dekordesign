import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './motion/motion.css'
import { i18nReady } from './i18n/index.js'
import { captureSsr } from './ssrFallback.jsx'

// Les balises SEO pré-générées dans le HTML (scripts/seo/build-seo.mjs) servent aux robots et aux aperçus
// de partage ; une fois l'application lancée, React Helmet pose les siennes : on retire les anciennes pour éviter les doublons.
document.querySelectorAll('head [data-rh]').forEach(el => el.remove())

const rootEl = document.getElementById('root')
captureSsr(rootEl)

// En français (cas courant) i18nReady est déjà résolu : l'affichage n'attend rien
i18nReady.then(() => ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
))