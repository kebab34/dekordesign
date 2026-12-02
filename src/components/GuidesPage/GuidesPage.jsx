import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SEO from '../SEO/SEO';
import { PAGE_SEO } from '../../config/seoPages';
import { company, fullAddress } from '../../config/company';
import { guides, guideBySlug, readingMinutes } from '../../data/guides';
import '../CannesPage/CannesPage.css';
import './GuidesPage.css';

// Rubrique « Conseils » : sommaire (/conseils) et guides (/conseils/:slug), contenu dans data/guides.js.
// Les guides sont rédigés en français ; en anglais, l'interface est traduite et une mention le signale.

const FrenchOnly = () => {
  const { t, i18n } = useTranslation();
  return i18n.language === 'en' ? <p className="guide-lang">{t('guides.frenchOnly')}</p> : null;
};

export const GuidesPage = () => {
  const { t } = useTranslation();
  return (
    <section className="cannes-page guides-page">
      <SEO {...PAGE_SEO['/conseils']} canonical="/conseils" />
      <div className="cannes-header">
        <div className="gold-line"></div>
        <p className="cannes-kicker">{t('themes.kicker')}</p>
        <h1 className="cannes-title">{t('guides.title')}</h1>
        <p className="cannes-intro">{t('guides.intro')}</p>
        <FrenchOnly />
      </div>
      <div className="guides-list">
        {guides.map(guide => (
          <Link key={guide.slug} to={`/conseils/${guide.slug}`} className="guide-card">
            <span className="guide-card-time">{t('guides.minutes', { count: readingMinutes(guide) })}</span>
            <h2>{guide.title}</h2>
            <p>{guide.description}</p>
            <span className="cannes-link">{t('guides.read')} →</span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const GuidePage = () => {
  const { t } = useTranslation();
  const { slug } = useParams();
  const guide = guideBySlug[slug];
  if (!guide) return <Navigate to="/conseils" replace />;
  const others = guides.filter(g => g !== guide);

  return (
    <article className="cannes-page guide-page">
      <SEO title={guide.title} description={guide.description} canonical={`/conseils/${guide.slug}`} />
      <div className="cannes-header">
        <div className="gold-line"></div>
        <p className="cannes-kicker">
          <Link to="/conseils">{t('guides.title')}</Link> · {t('guides.minutes', { count: readingMinutes(guide) })}
        </p>
        <h1 className="cannes-title guide-title">{guide.title}</h1>
        <p className="cannes-intro">{guide.intro}</p>
        <FrenchOnly />
      </div>

      <div className="guide-body">
        {guide.sections.map(section => (
          <section key={section.title} className="guide-section">
            <h2>{section.title}</h2>
            {(section.paragraphs || []).map(p => <p key={p}>{p}</p>)}
            {section.list && <ul>{section.list.map(item => <li key={item}>{item}</li>)}</ul>}
          </section>
        ))}

        <aside className="guide-related">
          <h2>{t('guides.related')}</h2>
          <nav className="cannes-more-links">
            {guide.related.map(r => <Link key={r.to} to={r.to}>{r.label}</Link>)}
          </nav>
        </aside>
      </div>

      <div className="cannes-showroom">
        <h2>{t('themes.ctaTitle')}</h2>
        <p>{t('themes.ctaText', { address: fullAddress })}</p>
        <div className="cannes-actions">
          <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="cannes-btn">{t('themes.directions')}</a>
          <a href={`tel:${company.phoneHref}`} className="cannes-btn">{company.phone}</a>
          <Link to="/contact" className="cannes-btn cannes-btn--gold">{t('themes.quote')}</Link>
        </div>
        <p className="cannes-more">{t('guides.others')}</p>
        <nav className="cannes-more-links">
          {others.map(g => <Link key={g.slug} to={`/conseils/${g.slug}`}>{g.title}</Link>)}
        </nav>
      </div>
    </article>
  );
};
