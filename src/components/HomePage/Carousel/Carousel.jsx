import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { carouselData, slideSrcSet, HERO_LOADED_EVENT } from '../../../data/content';
import './Carousel.css';
import { useTranslation } from 'react-i18next';

const Carousel = () => {
  const { t } = useTranslation();
  // Textes des slides traduits (i18n carousel.slideN), images et liens dans data/content.js
  const localizedSlides = carouselData.map((s, i) => ({
    ...s,
    title: t(`carousel.slide${i}.title`, s.title),
    subtitle: t(`carousel.slide${i}.subtitle`, s.subtitle),
    cta: { ...s.cta, label: t(`carousel.slide${i}.cta`, s.cta.label) },
  }));
  const [slides, setSlides] = useState({
    current: 0,
    previous: null
  });
  const currentRef = useRef(0);
  // Première photo : affichée d'emblée, sans fondu, car la page pré-générée la montre déjà au même endroit
  const hasTransitionedRef = useRef(false);
  const transitionTimeoutRef = useRef(null);
  // Les slides suivantes ne se chargent qu'une fois la première affichée : sur mobile, elles ne lui
  // prennent pas la bande passante (elles n'apparaissent qu'au bout de 7 s)
  const [othersReady, setOthersReady] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setOthersReady(true), 2500); // au cas où l'image était déjà en cache
    return () => clearTimeout(id);
  }, []);

  const transition = (nextIndex) => {
    const prevIndex = currentRef.current;

    if (nextIndex === prevIndex) return;
    setOthersReady(true);
    hasTransitionedRef.current = true;

    currentRef.current = nextIndex;

    setSlides({
      current: nextIndex,
      previous: prevIndex
    });

    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }

    transitionTimeoutRef.current = setTimeout(() => {
      setSlides(s => ({ ...s, previous: null }));
    }, 1800);
  };

  const goToNext = () => {
    const next = (currentRef.current + 1) % carouselData.length;
    transition(next);
  };

  const goToPrevious = () => {
    const prev = (currentRef.current - 1 + carouselData.length) % carouselData.length;
    transition(prev);
  };

  useEffect(() => {
    const interval = setInterval(goToNext, 7000);

    return () => {
      clearInterval(interval);
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getSlideClass = (index) => {
    if (index === slides.current) return hasTransitionedRef.current ? 'luxury-slide active entering' : 'luxury-slide active';
    if (index === slides.previous) return 'luxury-slide exiting';
    return 'luxury-slide';
  };

  return (
    <section className="luxury-carousel">
      {/* Particules dorées flottantes */}
      <div className="golden-particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${3 + Math.random() * 4}s`
          }} />
        ))}
      </div>

      {/* Vignette cinématique */}
      <div className="cinematic-vignette" />

      {/* Bordures dorées décoratives */}
      <div className="luxury-frame">
        <div className="frame-corner frame-top-left" />
        <div className="frame-corner frame-top-right" />
        <div className="frame-corner frame-bottom-left" />
        <div className="frame-corner frame-bottom-right" />
      </div>

      {/* Titre principal de la page d'accueil (h1 lu par Google) : les titres des slides restent décoratifs */}
      <h1 className="luxury-heading">{t('carousel.heading')}</h1>

      {/* Slides */}
      {localizedSlides.map((slide, index) => (
        <div
          key={index}
          className={getSlideClass(index)}
        >
          <div className="slide-image-wrapper">
            <img
              src={index === 0 || othersReady ? slide.url : undefined}
              srcSet={index === 0 || othersReady ? slideSrcSet(slide.url) : undefined}
              onLoad={index === 0 ? () => { setOthersReady(true); window.__ddHeroLoaded = true; window.dispatchEvent(new Event(HERO_LOADED_EVENT)); } : undefined}
              sizes="100vw"
              alt={slide.title}
              className="slide-image"
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />
          </div>

          <div className="slide-overlay">
            <div className="content-wrapper">
              {/* Ligne décorative animée */}
              <div className="decorative-line">
                <span className="line-left" />
                <span className="line-diamond">◆</span>
                <span className="line-right" />
              </div>

              {/* Titre avec animation lettre par lettre */}
              <h2 className="slide-title">
                {slide.title.split(' ').map((word, wi) => {
                  const offset = slide.title.split(' ').slice(0, wi).reduce((sum, w) => sum + w.length + 1, 0);
                  return (
                    <React.Fragment key={wi}>
                      {wi > 0 && ' '}
                      <span className="title-word">
                        {word.split('').map((char, ci) => (
                          <span
                            key={ci}
                            className="title-char"
                            style={{ animationDelay: `${0.8 + (offset + ci) * 0.03}s` }}
                          >
                            {char}
                          </span>
                        ))}
                      </span>
                    </React.Fragment>
                  );
                })}
              </h2>

              {/* Sous-titre avec effet reveal */}
              <p className="slide-subtitle">
                <span className="subtitle-inner">{slide.subtitle}</span>
              </p>

              {/* Bouton luxueux */}
              <div className="cta-wrapper">
                <Link to={slide.cta.to} className="luxury-cta">
                  <span className="cta-text">{slide.cta.label.toUpperCase()}</span>
                  <span className="cta-shine" />
                  <span className="cta-border" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation latérale élégante */}
      <div className="side-nav side-nav-left" onClick={goToPrevious}>
        <div className="nav-icon">
          <span className="nav-line nav-line-1" />
          <span className="nav-line nav-line-2" />
        </div>
      </div>
      <div className="side-nav side-nav-right" onClick={goToNext}>
        <div className="nav-icon">
          <span className="nav-line nav-line-1" />
          <span className="nav-line nav-line-2" />
        </div>
      </div>

      {/* Indicateurs de progression luxueux */}
      <div className="luxury-indicators">
        <div className="indicator-line">
          {carouselData.map((_, index) => (
            <button
              key={index}
              onClick={() => transition(index)}
              className={`luxury-indicator ${slides.current === index ? 'active' : ''}`}
            >
              <span className="indicator-number">0{index + 1}</span>
              <span className="indicator-progress" />
            </button>
          ))}
        </div>
        <div className="indicator-total">
          <span className="current">0{slides.current + 1}</span>
          <span className="separator">/</span>
          <span className="total">0{carouselData.length}</span>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="scroll-indicator">
        <div className="scroll-line" />
        <span className="scroll-text">SCROLL</span>
      </div>
    </section>
  );
};

export default Carousel;
