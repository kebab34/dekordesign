import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productsData } from '../../data/collectionsIndex';
import { collectionsData } from '../../data/collectionsData';
import { fichesTechniques } from '../../data/fichesTechniques';
import { themesOf, similarCollections } from '../../data/tileThemes';
import { heroKeys, heroSrcSet, HERO_SIZES } from '../../data/heroImages';
import { tileUrl, assetUrl } from '../../config/assets';
import { quoteUrl } from '../../config/company';
import SEO from '../SEO/SEO';
import './CollectionDetailPage.css';
import { collectionSeo } from '../../config/seo';

const CollectionDetailPage = () => {
  const { t } = useTranslation();
  const { collectionName } = useParams();
  const decodedName = decodeURIComponent(collectionName);

  const [lightbox, setLightbox] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const heroTimerRef = useRef(null);

  const product = productsData.find(p => p.name === decodedName);
  const collData = collectionsData[decodedName];

  // Les photos d'ambiance suivantes ne se chargent qu'une fois la première affichée :
  // sur mobile, elles ne lui prennent pas la bande passante (la 2e n'apparaît qu'au bout de 5 s)
  const [othersReady, setOthersReady] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0); setHeroIndex(0); setOthersReady(false);
    const id = setTimeout(() => setOthersReady(true), 2500); // au cas où l'image était déjà en cache
    return () => clearTimeout(id);
  }, [collectionName]);

  const closeLightbox = useCallback(() => setLightbox(null), []);

  useEffect(() => {
    if (!lightbox) return;
    const handler = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') setLightbox(lb => lb && lb.index < lb.images.length - 1 ? { ...lb, index: lb.index + 1 } : lb);
      if (e.key === 'ArrowLeft')  setLightbox(lb => lb && lb.index > 0 ? { ...lb, index: lb.index - 1 } : lb);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightbox, closeLightbox]);

  const hasProducts = collData ? collData.products && collData.products.length > 0 : false;
  const mainImage = collData ? (tileUrl(collData.mainImage || (hasProducts ? collData.products[0].thumbnail : null)) || product?.image) : null;
  const renderKeys = (collData?.renders || []).filter(Boolean);
  const renders = renderKeys.length > 0 ? renderKeys.map(k => tileUrl(k)) : (mainImage ? [mainImage] : []);
  // Version 1200 px pour les téléphones quand elle existe (photos R2) ; sinon l'image seule
  const withMd = new Set(heroKeys(collData).map(k => tileUrl(k)));
  // Fiche technique PDF hébergée sur R2 si disponible ; sinon seulement les documents avec un vrai lien
  const documents = collData && fichesTechniques.has(collData.slug)
    ? [{ name: t('collectionDetail.techSheet', 'Fiche technique'), file: assetUrl(`fiches/${collData.slug}.pdf`), type: 'PDF' }]
    : (collData?.documents || []).filter(d => d.file);
  const commonSpecs = collData?.commonSpecs || collData?.specs || {};

  // Auto-avance du slider hero
  useEffect(() => {
    if (renders.length <= 1) return;
    heroTimerRef.current = setInterval(() => {
      setHeroIndex(i => (i + 1) % renders.length);
    }, 5000);
    return () => clearInterval(heroTimerRef.current);
  }, [renders.length, collectionName]);

  if (!product || !collData) {
    return (
      <section className="cdp">
        <div className="cdp-not-found">
          <h2>{t('collectionDetail.notFound')}</h2>
          <Link to="/collections" className="cdp-back-btn">{t('collectionDetail.back')}</Link>
        </div>
      </section>
    );
  }

  const similarProducts = similarCollections(product);
  const themes = themesOf(product);

  const goHero = (idx) => {
    setOthersReady(true);
    setHeroIndex(idx);
    clearInterval(heroTimerRef.current);
    heroTimerRef.current = setInterval(() => {
      setHeroIndex(i => (i + 1) % renders.length);
    }, 5000);
  };

  const openProduct = (prod) => {
    const validFaces = (prod.faces || []).filter(f => f && f.trim() !== '');
    const images = (validFaces.length > 0 ? validFaces : [prod.thumbnail]).filter(Boolean).map(k => tileUrl(k));
    if (images.length === 0) return;
    setLightbox({ images, index: 0 });
  };

  const openRenders = () => setLightbox({ images: renders, index: heroIndex });

  // Construit le label traduit depuis les champs structurés
  const buildProductLabel = (prod) => {
    const colorLabel = prod.color ? t(`colors.${prod.color}`, prod.color) : '';
    const surfaceLabel = prod.surface ? t(`surfaces.${prod.surface}`, prod.surface) : '';
    const sizeLabel = prod.size || '';
    const label = [colorLabel, surfaceLabel, sizeLabel].filter(Boolean).join(' ');
    if (label.trim()) return label;
    // Fallback : retire le préfixe collection du nom brut
    return prod.name
      .replace(new RegExp(`^${decodedName}\\s+`, 'i'), '')
      .replace(/\s+/g, ' ').trim();
  };

  return (
    <section className="cdp">
      <SEO {...collectionSeo(product, collData)} />

      {/* ── Lightbox ── */}
      {lightbox && (
        <div className="cdp-lb" onClick={closeLightbox}>
          <button className="cdp-lb-close" onClick={closeLightbox}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <img
            src={lightbox.images[lightbox.index]}
            alt={t('collectionDetail.zoomAlt')}
            className="cdp-lb-img"
            onClick={e => e.stopPropagation()}
          />
          {lightbox.images.length > 1 && (
            <>
              <button className="cdp-lb-nav cdp-lb-prev" disabled={lightbox.index === 0}
                onClick={e => { e.stopPropagation(); setLightbox(lb => ({ ...lb, index: lb.index - 1 })); }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <button className="cdp-lb-nav cdp-lb-next" disabled={lightbox.index === lightbox.images.length - 1}
                onClick={e => { e.stopPropagation(); setLightbox(lb => ({ ...lb, index: lb.index + 1 })); }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
              </button>
              <div className="cdp-lb-dots">
                {lightbox.images.map((_, i) => (
                  <button key={i} className={`cdp-lb-dot ${i === lightbox.index ? 'active' : ''}`}
                    onClick={e => { e.stopPropagation(); setLightbox(lb => ({ ...lb, index: i })); }} />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Hero Slider ── */}
      <div className="cdp-hero" onClick={openRenders}>

        {/* Images empilées avec transition */}
        {renders.map((src, i) => (
          <img
            key={src}
            src={i === 0 || othersReady ? src : undefined}
            srcSet={withMd.has(src) && (i === 0 || othersReady) ? heroSrcSet(src) : undefined}
            sizes={withMd.has(src) ? HERO_SIZES : undefined}
            onLoad={i === 0 ? () => setOthersReady(true) : undefined}
            fetchPriority={i === 0 ? 'high' : 'auto'}
            alt={`${product.name} render ${i + 1}`}
            className={`cdp-hero-img ${i === heroIndex ? 'active' : ''}`}
            onError={e => { if (e.target.src !== product.image) e.target.src = product.image; }}
          />
        ))}

        <div className="cdp-hero-overlay">
          <div className="cdp-breadcrumb">
            <Link to="/" onClick={e => e.stopPropagation()}>{t('collectionDetail.home')}</Link>
            <span>/</span>
            <Link to="/collections" onClick={e => e.stopPropagation()}>Collections</Link>
            <span>/</span>
            <span>{product.name}</span>
          </div>
          <div className="cdp-hero-content">
            <span className="cdp-hero-label">Collection</span>
            <h1 className="cdp-hero-title">{product.name}</h1>
            <div className="cdp-hero-line"><span className="cdp-hero-diamond">◆</span></div>
            <p className="cdp-hero-sub">{product.categories.map(c => t(`roomCategories.${c}`, c)).join(' · ')}</p>
          </div>

          {/* Bas du hero : dots + hint */}
          <div className="cdp-hero-bottom">
            {renders.length > 1 && (
              <div className="cdp-hero-dots">
                {renders.map((_, i) => (
                  <button
                    key={i}
                    className={`cdp-hero-dot ${i === heroIndex ? 'active' : ''}`}
                    onClick={e => { e.stopPropagation(); goHero(i); }}
                  />
                ))}
              </div>
            )}
            <div className="cdp-hero-zoom-hint">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="16" height="16">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
              </svg>
              <span>{renders.length > 1 ? `${renders.length} vues` : t('collectionDetail.viewRender')}</span>
            </div>
          </div>
        </div>

        {/* Flèches si plusieurs renders */}
        {renders.length > 1 && (
          <>
            <button className="cdp-hero-prev" onClick={e => { e.stopPropagation(); goHero((heroIndex - 1 + renders.length) % renders.length); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <button className="cdp-hero-next" onClick={e => { e.stopPropagation(); goHero((heroIndex + 1) % renders.length); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          </>
        )}
      </div>

      {/* ── Body ── */}
      <div className="cdp-body">

        {/* Colonne gauche — produits */}
        <div className="cdp-left">
          <h2 className="cdp-section-title">
            <span>{t('collectionDetail.availableProducts', 'Produits disponibles')}</span>
            <span className="cdp-count">{hasProducts ? collData.products.length : (collData.images || []).length}</span>
          </h2>

          {hasProducts ? (
            <div className="cdp-grid">
              {collData.products.map((prod) => (
                <div key={prod.id} className="cdp-card" onClick={() => openProduct(prod)}>
                  <div className="cdp-card-img">
                    <img src={tileUrl(prod.thumbnail, 'sm') || mainImage} alt={prod.name} loading="lazy"
                      onError={e => { if (e.target.src !== mainImage) e.target.src = mainImage; }} />
                    <div className="cdp-card-hover">
                      {prod.faces && prod.faces.filter(f => f && f.trim() !== '').length > 1 && (
                        <span className="cdp-faces-count">{prod.faces.filter(f => f && f.trim() !== '').length} faces</span>
                      )}
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="28" height="28">
                        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/>
                      </svg>
                    </div>
                  </div>
                  <div className="cdp-card-info">
                    <span className="cdp-card-name">{buildProductLabel(prod)}</span>
                    <div className="cdp-card-tags">
                      {prod.color  && <span className="cdp-tag cdp-tag--color">{t(`colors.${prod.color}`, prod.color)}</span>}
                      {prod.surface && <span className="cdp-tag cdp-tag--surface">{t(`surfaces.${prod.surface}`, prod.surface)}</span>}
                      {prod.size   && <span className="cdp-tag cdp-tag--size">{prod.size}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="cdp-grid">
              {(collData.images || [product.image]).map((img, i) => (
                <div key={i} className="cdp-card" onClick={() => setLightbox({ images: [img], index: 0 })}>
                  <div className="cdp-card-img">
                    <img src={img} alt={`Vue ${i + 1}`} loading="lazy" />
                    <div className="cdp-card-hover">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="28" height="28">
                        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/>
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Colonne droite — infos */}
        <div className="cdp-right">

          <div className="cdp-info-block">
            <span className="cdp-info-label">{t('collectionDetail.applications', 'Applications')}</span>
            <div className="cdp-usage-tags">
              {product.categories.map((cat, i) => (
                <span key={i} className="cdp-usage-tag">{t(`roomCategories.${cat}`, cat)}</span>
              ))}
            </div>
          </div>

          <div className="cdp-info-block">
            <span className="cdp-info-label">{t('collectionDetail.about', 'À propos')}</span>
            <p className="cdp-desc">
              {t('collectionDetail.aboutText', { name: product.name })}
            </p>
          </div>

          {Object.keys(commonSpecs).length > 0 && (
            <div className="cdp-info-block">
              <span className="cdp-info-label">{t('collectionDetail.specs', 'Caractéristiques')}</span>
              <div className="cdp-specs">
                {Object.entries(commonSpecs).map(([k, v]) => v && (
                  <div key={k} className="cdp-spec-row">
                    <span className="cdp-spec-key">{k}</span>
                    <span className="cdp-spec-val">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {documents.length > 0 && (
            <div className="cdp-info-block">
              <span className="cdp-info-label">{t('collectionDetail.documents')}</span>
              <div className="cdp-docs">
                {documents.map((doc, i) => (
                  <a key={i} href={doc.file} target="_blank" rel="noopener noreferrer" className="cdp-doc">
                    <div className="cdp-doc-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                    </div>
                    <div className="cdp-doc-info">
                      <span className="cdp-doc-name">{doc.name}</span>
                      <span className="cdp-doc-meta">{doc.type || t('collectionDetail.file')}{doc.size ? ` · ${doc.size}` : ''}</span>
                    </div>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16" className="cdp-doc-dl">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="cdp-info-block cdp-quote">
            <span className="cdp-info-label">{t('collectionDetail.quoteTitle')}</span>
            <p className="cdp-desc">{t('collectionDetail.quoteText')}</p>
            <Link to={quoteUrl(`Carrelage — collection ${product.name}`)} className="cdp-quote-btn">
              {t('collectionDetail.quoteButton')}
            </Link>
          </div>
        </div>
      </div>

      {/* ── Collections similaires ── */}
      {similarProducts.length > 0 && (
        <div className="cdp-similar">
          <div className="cdp-similar-header">
            <div className="cdp-gold-bar" />
            <h2 className="cdp-similar-title">{t('collectionDetail.otherCollections', 'AUTRES COLLECTIONS')}</h2>
            <div className="cdp-gold-bar" />
          </div>
          <div className="cdp-similar-grid">
            {similarProducts.map((item) => (
              <Link key={item.id} to={`/collection/${encodeURIComponent(item.name)}`} className="cdp-sim-card">
                <img src={item.image} alt={`Carrelage ${item.name}`} className="cdp-sim-img" loading="lazy" decoding="async" />
                <div className="cdp-sim-overlay">
                  <span className="cdp-sim-name">{item.name}</span>
                </div>
              </Link>
            ))}
          </div>
          {themes.length > 0 && (
            <nav className="cdp-themes" aria-label={t('collectionDetail.themesLabel')}>
              {themes.map(theme => (
                <Link key={theme.key} to={theme.path} className="cdp-theme-chip">{t(`themes.${theme.key}.title`)}</Link>
              ))}
              <Link to="/carrelage-cannes" className="cdp-theme-chip">{t('themes.cannes')}</Link>
            </nav>
          )}
          <div className="cdp-similar-cta">
            <Link to="/collections" className="cdp-view-all">{t('collectionDetail.viewAll')}</Link>
          </div>
        </div>
      )}

    </section>
  );
};

export default CollectionDetailPage;
