import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { menuiserieProducts, menuiserieCategories, menThumb } from '../../data/menuiserieData';
import './MenuiserieDetailPage.css';
import { quoteUrl } from '../../config/company';
import SEO from '../SEO/SEO';
import NotFoundPage from '../NotFoundPage/NotFoundPage';
import { menuiserieSeo } from '../../config/seo';
import { useTranslation } from 'react-i18next';

const MenuiserieDetailPage = () => {
  const { t } = useTranslation();
  const { productId } = useParams();
  const [lightbox, setLightbox] = useState(false);
  const [variantIdx, setVariantIdx] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);

  const product = menuiserieProducts.find(p => p.id === productId);
  const catLabel = menuiserieCategories.find(c => c.slug === product?.mainCategory)?.name;
  const catText = catLabel && t(`menuiserie.cats.${product.mainCategory}`, catLabel);
  const similar = product
    ? menuiserieProducts.filter(p => p.mainCategory === product.mainCategory && p.id !== product.id).slice(0, 4)
    : [];

  // Reset variant et description quand on change de produit
  useEffect(() => { setVariantIdx(0); setDescExpanded(false); }, [productId]);

  // Escape pour fermer la lightbox
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e) => { if (e.key === 'Escape') setLightbox(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightbox]);

  // Bloquer le scroll quand lightbox ouverte
  useEffect(() => {
    document.body.style.overflow = lightbox ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [lightbox]);

  if (!product) return <NotFoundPage back={{ to: '/menuiserie', label: t('menuiserie.crumb') }} />; // modèle inexistant (ancien lien) : page introuvable, non indexée

  const hasVariants = product.variants && product.variants.length > 0;
  const activeVariant = hasVariants ? product.variants[variantIdx] : null;
  const displayDesc  = product.description;
  const variantDesc  = activeVariant ? activeVariant.description : null;
  const displaySpecs = activeVariant ? activeVariant.specs        : product.specs;
  const displayImage = (activeVariant && activeVariant.image) ? activeVariant.image : product.image;

  return (
    <section className="mdet-page">
      <SEO {...menuiserieSeo(product, catLabel)} />
      {/* Breadcrumb */}
      <div className="mdet-breadcrumb">
        <Link to="/menuiserie" className="mdet-bread-link">{t('menuiserie.crumb')}</Link>
        <span className="mdet-bread-sep">/</span>
        <Link to={`/menuiserie?cat=${product.mainCategory}`} className="mdet-bread-link">{catText}</Link>
        <span className="mdet-bread-sep">/</span>
        <span className="mdet-bread-current">{product.name}</span>
      </div>

      {/* Main content */}
      <div className="mdet-content">
        {/* Image cliquable */}
        <div
          className={`mdet-img-wrapper ${product.cover ? 'mdet-img-wrapper--cover' : ''}`}
          onClick={() => setLightbox(true)}
          title={t('catalog.viewLarge')}
        >
          <img
            src={displayImage}
            alt={product.name}
            className="mdet-img"
            onError={e => { e.target.style.opacity = '0.1'; }}
          />
          <div className="mdet-img-zoom-hint">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="20" height="20">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
            </svg>
          </div>
        </div>

        <div className="mdet-info">
          <span className="mdet-cat">{catLabel}</span>
          <h1 className="mdet-name">{product.name}</h1>
          <div className="mdet-gold-line"></div>

          {/* Sélecteur de variantes */}
          {hasVariants && (
            <div className="mdet-variants">
              {product.variants.map((v, i) => (
                <button
                  key={v.label}
                  className={`mdet-variant-btn ${variantIdx === i ? 'active' : ''}`}
                  onClick={() => setVariantIdx(i)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          <div className={`mdet-desc-wrap ${descExpanded ? 'mdet-desc-wrap--open' : ''}`}>
            <p className="mdet-desc">{displayDesc}</p>
            {variantDesc && variantDesc !== displayDesc && (
              <p className="mdet-desc mdet-desc--variant">{variantDesc}</p>
            )}
          </div>
          <button className="mdet-desc-toggle" onClick={() => setDescExpanded(e => !e)}>
            {descExpanded ? t('catalog.seeLess') : t('catalog.seeMore')}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"
              style={{ transform: descExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>

          {displaySpecs && Object.keys(displaySpecs).length > 0 && (
            <div className="mdet-specs">
              <h2 className="mdet-specs-title">{t('catalog.specsTitle')}</h2>
              <table className="mdet-specs-table">
                <tbody>
                  {Object.entries(displaySpecs).map(([key, val]) => (
                    <tr key={key}>
                      <td className="mdet-spec-key">{key}</td>
                      <td className="mdet-spec-val">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Link to={quoteUrl(product.name)} className="mdet-cta">{t('catalog.requestQuote')}</Link>
        </div>
      </div>

      {/* Similar products */}
      {similar.length > 0 && (
        <div className="mdet-similar">
          <h3 className="mdet-similar-title">{t('catalog.otherProducts')}</h3>
          <div className="mdet-similar-grid">
            {similar.map(p => (
              <Link key={p.id} to={`/menuiserie/${p.id}`} className="mdet-similar-card">
                <div className="mdet-similar-img-wrap">
                  <img
                    src={menThumb(p.image)}
                    alt=""
                    className="mdet-similar-img"
                    loading="lazy"
                    onError={e => { e.target.style.opacity = '0.1'; }}
                  />
                </div>
                <span className="mdet-similar-name">{p.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="mdet-lightbox" onClick={() => setLightbox(false)}>
          <button className="mdet-lightbox-close" onClick={() => setLightbox(false)} aria-label="Fermer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <img
            src={displayImage}
            alt={product.name}
            className="mdet-lightbox-img"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
};

export default MenuiserieDetailPage;
