import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SEO from '../SEO/SEO';
import { company, fullAddress } from '../../config/company';
import { tileThemes, themeByKey } from '../../data/tileThemes';
import '../CannesPage/CannesPage.css';
import './ThemePage.css';

// Page thématique du carrelage (effet marbre, effet bois, extérieur…) : conseils, chiffres et toutes
// les collections concernées. Thèmes et collections : data/tileThemes.js ; textes : i18n themes.<key>.
const formatSize = s => s.replace('x', '×');

const ThemePage = ({ themeKey }) => {
  const { t } = useTranslation();
  const theme = themeByKey[themeKey];
  const count = theme.collections.length;
  const k = `themes.${themeKey}`;

  return (
    <section className="cannes-page theme-page">
      <SEO {...theme.seo} />

      <div className="cannes-header">
        <div className="gold-line"></div>
        <p className="cannes-kicker">{t('themes.kicker')}</p>
        <h1 className="cannes-title">{t(`${k}.title`)}</h1>
        <p className="cannes-intro">{t(`${k}.intro`, { count })}</p>
      </div>

      <ul className="theme-facts">
        <li><strong>{count}</strong><span>{t('themes.facts.collections')}</span></li>
        <li><span>{t('themes.facts.formats')}</span><strong>{theme.sizes.map(formatSize).join(' · ')}</strong></li>
        <li><span>{t('themes.facts.finishes')}</span><strong>{theme.finishes.join(' · ')}</strong></li>
      </ul>

      <div className="theme-tips">
        <h2>{t('themes.tipsTitle')}</h2>
        {t(`${k}.tips`, { returnObjects: true }).map(tip => <p key={tip}>{tip}</p>)}
      </div>

      <h2 className="theme-grid-title">{t('themes.gridTitle', { count })}</h2>
      <div className="theme-grid">
        {theme.collections.map(p => (
          <Link key={p.name} to={`/collection/${encodeURIComponent(p.name)}`} className="theme-card">
            <div className="theme-card-img">
              <img src={p.image} alt={`Carrelage ${p.name}`} loading="lazy" />
            </div>
            <h3>{p.name}</h3>
            <span>{p.sizes.slice(0, 3).map(formatSize).join(' · ')}</span>
          </Link>
        ))}
      </div>

      <div className="cannes-faq theme-faq">
        <h2>{t('themes.faqTitle')}</h2>
        {[...t(`${k}.faq`, { returnObjects: true }), t('themes.poseFaq', { returnObjects: true })].map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>

      <div className="cannes-showroom">
        <h2>{t('themes.ctaTitle')}</h2>
        <p>{t('themes.ctaText', { address: fullAddress })}</p>
        <div className="cannes-actions">
          <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="cannes-btn">{t('themes.directions')}</a>
          <a href={`tel:${company.phoneHref}`} className="cannes-btn">{company.phone}</a>
          <Link to="/contact" className="cannes-btn cannes-btn--gold">{t('themes.quote')}</Link>
        </div>
        <p className="cannes-more">{t('themes.otherThemes')}</p>
        <nav className="cannes-more-links">
          {tileThemes.filter(o => o.key !== themeKey).map(o => (
            <Link key={o.key} to={o.path}>{t(`themes.${o.key}.nav`)}</Link>
          ))}
          <Link to="/carrelage-cannes">{t('themes.cannes')}</Link>
          <Link to="/conseils">{t('guides.title')}</Link>
          <Link to="/collections">{t('themes.allCollections')}</Link>
          {themeKey === 'outdoor' && <Link to="/catalogues">{t('themes.catalogues')}</Link>}
        </nav>
      </div>
    </section>
  );
};

export default ThemePage;
