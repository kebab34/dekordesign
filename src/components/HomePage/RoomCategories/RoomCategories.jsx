import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { roomCategoriesData, HERO_LOADED_EVENT } from '../../../data/content';
import './RoomCategories.css';

const RoomCategories = () => {
  const { t } = useTranslation();
  // Ces photos sont juste sous le carrousel : sur mobile, le navigateur les chargerait en même temps
  // que la grande photo d'accueil. Elles attendent qu'elle soit affichée (ou 2,5 s au plus).
  const [ready, setReady] = useState(() => typeof window !== 'undefined' && !!window.__ddHeroLoaded);
  useEffect(() => {
    if (ready) return undefined;
    const go = () => setReady(true);
    if (window.__ddHeroLoaded) { go(); return undefined; } // photo arrivée entre l'affichage et l'écoute
    window.addEventListener(HERO_LOADED_EVENT, go);
    const id = setTimeout(go, 2500);
    return () => { window.removeEventListener(HERO_LOADED_EVENT, go); clearTimeout(id); };
  }, [ready]);
  return (
    <section className="section">
      <div className="section-header">
        <div className="gold-line"></div>
        <h2 className="section-title">{t('roomCategories.sectionTitle', 'ESPACES PAR DESTINATION')}</h2>
        <p className="section-subtitle">{t('roomCategories.sectionSubtitle', 'Des solutions sur mesure pour chaque environnement')}</p>
      </div>
      <div className="room-grid">
        {roomCategoriesData.map((room, index) => (
          <Link
            key={index}
            to={`/collections?category=${encodeURIComponent(room.name)}`}
            className="room-card"
          >
            <img src={ready ? room.image : undefined} alt={room.name} className="room-image" loading="lazy" decoding="async" />
            <div className="room-overlay">
              <h3 className="room-name">{t(`roomCategories.${room.name}`, room.name)}</h3>
              <div className="room-line"></div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default RoomCategories;