import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fullAddress } from '../../config/company';
import { rangeGuides } from '../../data/rangeGuides';
import '../CannesPage/CannesPage.css';
import '../ThemePage/ThemePage.css';
import './RangeGuide.css';

// Conseils et questions fréquentes affichés sous les produits des pages de gammes (data/rangeGuides.js).
// Rendu une fois les chiffres de la gamme calculés ; rien sur les autres pages.
const RangeGuide = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const guide = rangeGuides[pathname];
  const [vars, setVars] = useState(null);

  useEffect(() => {
    setVars(null);
    if (!guide) return undefined;
    let alive = true;
    guide.vars().then(v => { if (alive) setVars(v); }).catch(() => {});
    return () => { alive = false; };
  }, [guide]);

  if (!guide || !vars) return null;
  const k = `ranges.${guide.key}`;
  const values = { ...vars, address: fullAddress };

  return (
    <section className="cannes-page range-guide">
      <div className="theme-tips">
        <h2>{t(`${k}.title`)}</h2>
        <p className="range-guide-intro">{t(`${k}.intro`, values)}</p>
        {t(`${k}.tips`, { returnObjects: true }).map(tip => <p key={tip}>{tip}</p>)}
      </div>
      <div className="cannes-faq theme-faq">
        <h2>{t('themes.faqTitle')}</h2>
        {t(`${k}.faq`, { returnObjects: true, ...values }).map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <nav className="cannes-more-links range-guide-links">
          <Link to="/carrelage-cannes">{t('themes.cannes')}</Link>
          <Link to="/conseils">{t('guides.title')}</Link>
          <Link to="/contact">{t('themes.quote')}</Link>
        </nav>
      </div>
    </section>
  );
};

export default RangeGuide;
