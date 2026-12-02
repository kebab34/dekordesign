import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SEO from '../SEO/SEO';
import { PAGE_SEO } from '../../config/seoPages';
import { company, fullAddress } from '../../config/company';
import { cannesStats, cannesShowcase } from '../../data/cannesStats';
import { tileThemes } from '../../data/tileThemes';
import './CannesPage.css';

// Page d'atterrissage « Carrelage à Cannes » : contenu rédigé pour la recherche locale,
// chiffres calculés depuis le catalogue (data/cannesStats.js), collections réelles en illustration.
const SECTIONS = [
  { key: 'bathroom', count: cannesStats.bathroom, to: '/collections?category=Salle%20de%20Bain' },
  { key: 'kitchen', count: cannesStats.kitchen, to: '/collections?category=Cuisine' },
  { key: 'outdoor', count: cannesStats.outdoor, to: '/collections?category=Ext%C3%A9rieur' },
  { key: 'large', count: cannesStats.large, to: '/collections' },
];

const OTHER_LINKS = [
  ['/sanitaire', 'nav.sanitaryAppliances'], ['/meubles', 'nav.bathroomFurniture'], ['/cuisines', 'nav.kitchens'],
  ['/menuiserie', 'nav.joinery'], ['/portes-pivot', 'nav.pivotDoors'], ['/exterieur', 'nav.exterior'],
];

const CannesPage = () => {
  const { t } = useTranslation();
  const vars = { ...cannesStats, address: fullAddress, phone: company.phone };

  return (
    <section className="cannes-page">
      <SEO {...PAGE_SEO['/carrelage-cannes']} canonical="/carrelage-cannes" />

      <div className="cannes-header">
        <div className="gold-line"></div>
        <p className="cannes-kicker">{t('cannes.kicker')}</p>
        <h1 className="cannes-title">{t('cannes.title')}</h1>
        <p className="cannes-intro">{t('cannes.intro1', vars)}</p>
        <p className="cannes-intro">{t('cannes.intro2')}</p>
      </div>

      <ul className="cannes-stats">
        {['collections', 'references', 'large', 'outdoor'].map(key => (
          <li key={key}>
            <strong>{cannesStats[key]}</strong>
            <span>{t(`cannes.stats.${key}`)}</span>
          </li>
        ))}
      </ul>

      {SECTIONS.map(({ key, count, to }) => (
        <article key={key} className="cannes-section">
          <div className="cannes-section-text">
            <h2>{t(`cannes.sections.${key}.title`)}</h2>
            <p>{t(`cannes.sections.${key}.text`, { count })}</p>
            <Link to={to} className="cannes-link">{t('cannes.seeCollections')} →</Link>
          </div>
          <div className="cannes-showcase">
            {cannesShowcase[key].map(p => (
              <Link key={p.name} to={`/collection/${encodeURIComponent(p.name)}`} className="cannes-tile">
                <img src={p.image} alt={`Carrelage ${p.name}`} loading="lazy" />
                <span>{p.name}</span>
              </Link>
            ))}
          </div>
        </article>
      ))}

      <article className="cannes-section cannes-section--solo">
        <div className="cannes-section-text">
          <h2>{t('cannes.sections.finishes.title')}</h2>
          <p>{t('cannes.sections.finishes.text', vars)}</p>
          <nav className="cannes-more-links">
            {tileThemes.map(theme => <Link key={theme.key} to={theme.path}>{t(`themes.${theme.key}.nav`)}</Link>)}
          </nav>
        </div>
      </article>

      <div className="cannes-showroom">
        <h2>{t('cannes.showroom.title')}</h2>
        <p>{t('cannes.showroom.text', vars)}</p>
        <div className="cannes-actions">
          <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="cannes-btn">{t('cannes.showroom.directions')}</a>
          <a href={`tel:${company.phoneHref}`} className="cannes-btn">{t('cannes.showroom.call')} · {company.phone}</a>
          <Link to="/contact" className="cannes-btn cannes-btn--gold">{t('cannes.showroom.quote')}</Link>
        </div>
        <p className="cannes-more">{t('cannes.showroom.more')}</p>
        <nav className="cannes-more-links">
          {OTHER_LINKS.map(([to, key]) => <Link key={to} to={to}>{t(key)}</Link>)}
          <Link to="/catalogues">{t('nav.catalogues')}</Link>
          <Link to="/contact">{t('cannes.showroom.hours')}</Link>
        </nav>
      </div>

      <div className="cannes-faq">
        <h2>{t('cannes.faqTitle')}</h2>
        {t('cannes.faq', { returnObjects: true, ...vars }).map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default CannesPage;
