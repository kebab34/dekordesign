import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { loadLanguage } from '../../i18n';
import { roomCategoriesData } from '../../data/content';
import './Header.css';
import logo from '../../image/logo2.png';
import { realisations } from '../../data/realisations';
import { company } from '../../config/company';

const NavDropdown = ({ label, to, children }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="nav-item-dropdown"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link to={to} className="nav-link nav-link-arrow">
        {label}
        <svg className="nav-arrow" viewBox="0 0 10 6" width="8" height="5">
          <path d="M0 0l5 6 5-6z" fill="currentColor"/>
        </svg>
      </Link>
      {open && (
        <div className="dropdown-menu">
          {children}
        </div>
      )}
    </div>
  );
};

const LangSwitcher = () => {
  const { i18n } = useTranslation();
  const current = i18n.language;

  const toggle = (lang) => {
    loadLanguage(lang);
    try { localStorage.setItem('lang', lang); } catch { /* stockage indisponible */ }
  };

  return (
    <div className="lang-switcher">
      <button
        className={`lang-btn ${current === 'fr' ? 'lang-btn--active' : ''}`}
        onClick={() => toggle('fr')}
      >
        FR
      </button>
      <span className="lang-sep">|</span>
      <button
        className={`lang-btn ${current === 'en' ? 'lang-btn--active' : ''}`}
        onClick={() => toggle('en')}
      >
        EN
      </button>
    </div>
  );
};

const Header = () => {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState('');
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);

  // En-tête intelligent : compact dès qu'on quitte le haut de page, masqué quand on descend,
  // de retour dès qu'on remonte (jamais masqué menu ouvert)
  useEffect(() => {
    let last = window.scrollY, ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY, delta = y - last;
      setCompact(y > 40);
      if (Math.abs(delta) > 6) { setHidden(delta > 0 && y > 320); last = y; }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => { setMenuOpen(false); setMobileExpanded(''); };
  const toggleSection = (key) =>
    setMobileExpanded(prev => (prev === key ? '' : key));

  return (
    <header className={`header ${compact ? 'is-compact' : ''} ${hidden && !menuOpen ? 'is-hidden' : ''}`}>
      <div className="header-content">
        <Link to="/" onClick={closeMenu}>
          <img src={logo} alt="DEKOR & DESIGN" className="logo" width="361" height="81" />
        </Link>

        {/* Desktop nav */}
        <nav className="nav">
          <Link to="/" className="nav-link">{t('nav.home')}</Link>

          <NavDropdown label={t('nav.collections')} to="/collections">
            <Link to="/collections" className="dropdown-item">{t('nav.allCollections')}</Link>
            <div className="dropdown-divider"></div>
            {roomCategoriesData.map((category, index) => (
              <Link
                key={index}
                to={`/collections?category=${encodeURIComponent(category.name)}`}
                className="dropdown-item"
              >
                {category.name}
              </Link>
            ))}
          </NavDropdown>

          <NavDropdown label={t('nav.bathroom')} to="/sanitaire">
            <Link to="/sanitaire" className="dropdown-item">{t('nav.sanitaryAppliances')}</Link>
            <Link to="/meubles" className="dropdown-item">{t('nav.bathroomFurniture')}</Link>
            <Link to="/armaturler" className="dropdown-item">{t('nav.faucets')}</Link>
            <Link to="/douche" className="dropdown-item">{t('nav.showerSystems')}</Link>
            <Link to="/accessoires" className="dropdown-item">{t('nav.complementaryProducts')}</Link>
            <Link to="/bain-accessoires" className="dropdown-item">{t('nav.bathroomAccessories')}</Link>
          </NavDropdown>

          <NavDropdown label={t('nav.kitchens')} to="/cuisines">
            <Link to="/cuisines" className="dropdown-item">{t('nav.seeAll')}</Link>
            <div className="dropdown-divider"></div>
            <Link to="/cuisines?marque=atolye" className="dropdown-item">Atölye Mutfak</Link>
            <Link to="/cuisines?marque=soprano" className="dropdown-item">Soprano</Link>
          </NavDropdown>

          <NavDropdown label={t('nav.joinery')} to="/menuiserie">
            <Link to="/menuiserie" className="dropdown-item">{t('nav.seeAll')}</Link>
            <div className="dropdown-divider"></div>
            <Link to="/menuiserie?cat=pvc" className="dropdown-item">{t('nav.pvcDoors')}</Link>
            <Link to="/menuiserie?cat=alu" className="dropdown-item">{t('nav.aluDoors')}</Link>
            <Link to="/menuiserie?cat=volets" className="dropdown-item">{t('nav.rollerShutters')}</Link>
            <Link to="/menuiserie?cat=guillotine" className="dropdown-item">{t('nav.guillotineSystems')}</Link>
            <Link to="/menuiserie?cat=portes-garage" className="dropdown-item">{t('nav.garageDoors')}</Link>
            <Link to="/menuiserie?cat=portes-entree" className="dropdown-item">{t('nav.entryDoors')}</Link>
            <Link to="/menuiserie?cat=moustiquaires" className="dropdown-item">{t('nav.mosquitoNets')}</Link>
            <Link to="/menuiserie?cat=solutions-verre" className="dropdown-item">{t('nav.glassSolutions')}</Link>
            <div className="dropdown-divider"></div>
            <Link to="/portes-pivot" className="dropdown-item">{t('nav.pivotDoors')}</Link>
          </NavDropdown>

          <NavDropdown label={t('nav.exterior')} to="/exterieur">
            <Link to="/exterieur" className="dropdown-item">{t('nav.seeAll')}</Link>
            <div className="dropdown-divider"></div>
            <Link to="/exterieur?cat=pergola" className="dropdown-item">{t('nav.pergolas')}</Link>
            <Link to="/exterieur?cat=protection" className="dropdown-item">{t('nav.sunProtection')}</Link>
          </NavDropdown>

          <Link to="/catalogues" className="nav-link">{t('nav.catalogues')}</Link>
          {realisations.length > 0 && <Link to="/realisations" className="nav-link">{t('nav.realizations')}</Link>}
          <Link to="/contact" className="nav-link">{t('nav.contact')}</Link>

          <Link to="/recherche" className="nav-link header-search" aria-label={t('search.open')} title={t('search.open')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </Link>

          <LangSwitcher />
        </nav>

        {/* Mobile : recherche + hamburger */}
        <div className="header-mobile-actions">
        <Link to="/recherche" className="header-search header-search--mobile" onClick={closeMenu} aria-label={t('search.open')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </Link>
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="mobile-nav">
          <Link to="/" className="mobile-link" onClick={closeMenu}>{t('nav.home')}</Link>

          <div className="mobile-section">
            <button className="mobile-section-toggle" onClick={() => toggleSection('collections')}>
              {t('nav.collections')}
              <svg viewBox="0 0 10 6" width="8" height="5" className={mobileExpanded === 'collections' ? 'rotated' : ''}>
                <path d="M0 0l5 6 5-6z" fill="currentColor"/>
              </svg>
            </button>
            {mobileExpanded === 'collections' && (
              <div className="mobile-submenu">
                <Link to="/collections" className="mobile-sublink" onClick={closeMenu}>{t('nav.allCollections')}</Link>
                {roomCategoriesData.map((cat, i) => (
                  <Link key={i} to={`/collections?category=${encodeURIComponent(cat.name)}`} className="mobile-sublink" onClick={closeMenu}>{cat.name}</Link>
                ))}
              </div>
            )}
          </div>

          <div className="mobile-section">
            <button className="mobile-section-toggle" onClick={() => toggleSection('bain')}>
              {t('nav.bathroom')}
              <svg viewBox="0 0 10 6" width="8" height="5" className={mobileExpanded === 'bain' ? 'rotated' : ''}>
                <path d="M0 0l5 6 5-6z" fill="currentColor"/>
              </svg>
            </button>
            {mobileExpanded === 'bain' && (
              <div className="mobile-submenu">
                <Link to="/sanitaire" className="mobile-sublink" onClick={closeMenu}>{t('nav.sanitaryAppliances')}</Link>
                <Link to="/meubles" className="mobile-sublink" onClick={closeMenu}>{t('nav.bathroomFurniture')}</Link>
                <Link to="/armaturler" className="mobile-sublink" onClick={closeMenu}>{t('nav.faucets')}</Link>
                <Link to="/douche" className="mobile-sublink" onClick={closeMenu}>{t('nav.showerSystems')}</Link>
                <Link to="/accessoires" className="mobile-sublink" onClick={closeMenu}>{t('nav.complementaryProducts')}</Link>
                <Link to="/bain-accessoires" className="mobile-sublink" onClick={closeMenu}>{t('nav.bathroomAccessories')}</Link>
              </div>
            )}
          </div>

          <div className="mobile-section">
            <button className="mobile-section-toggle" onClick={() => toggleSection('cuisines')}>
              {t('nav.kitchens')}
              <svg viewBox="0 0 10 6" width="8" height="5" className={mobileExpanded === 'cuisines' ? 'rotated' : ''}>
                <path d="M0 0l5 6 5-6z" fill="currentColor"/>
              </svg>
            </button>
            {mobileExpanded === 'cuisines' && (
              <div className="mobile-submenu">
                <Link to="/cuisines" className="mobile-sublink" onClick={closeMenu}>{t('nav.seeAll')}</Link>
                <Link to="/cuisines?marque=atolye" className="mobile-sublink" onClick={closeMenu}>Atölye Mutfak</Link>
                <Link to="/cuisines?marque=soprano" className="mobile-sublink" onClick={closeMenu}>Soprano</Link>
              </div>
            )}
          </div>

          <div className="mobile-section">
            <button className="mobile-section-toggle" onClick={() => toggleSection('menuiserie')}>
              {t('nav.joinery')}
              <svg viewBox="0 0 10 6" width="8" height="5" className={mobileExpanded === 'menuiserie' ? 'rotated' : ''}>
                <path d="M0 0l5 6 5-6z" fill="currentColor"/>
              </svg>
            </button>
            {mobileExpanded === 'menuiserie' && (
              <div className="mobile-submenu">
                <Link to="/menuiserie" className="mobile-sublink" onClick={closeMenu}>{t('nav.seeAll')}</Link>
                <Link to="/menuiserie?cat=pvc" className="mobile-sublink" onClick={closeMenu}>{t('nav.pvcDoors')}</Link>
                <Link to="/menuiserie?cat=alu" className="mobile-sublink" onClick={closeMenu}>{t('nav.aluDoors')}</Link>
                <Link to="/menuiserie?cat=volets" className="mobile-sublink" onClick={closeMenu}>{t('nav.rollerShutters')}</Link>
                <Link to="/menuiserie?cat=guillotine" className="mobile-sublink" onClick={closeMenu}>{t('nav.guillotineSystems')}</Link>
                <Link to="/menuiserie?cat=portes-garage" className="mobile-sublink" onClick={closeMenu}>{t('nav.garageDoors')}</Link>
                <Link to="/menuiserie?cat=portes-entree" className="mobile-sublink" onClick={closeMenu}>{t('nav.entryDoors')}</Link>
                <Link to="/menuiserie?cat=moustiquaires" className="mobile-sublink" onClick={closeMenu}>{t('nav.mosquitoNets')}</Link>
                <Link to="/menuiserie?cat=solutions-verre" className="mobile-sublink" onClick={closeMenu}>{t('nav.glassSolutions')}</Link>
                <Link to="/portes-pivot" className="mobile-sublink" onClick={closeMenu}>{t('nav.pivotDoors')}</Link>
              </div>
            )}
          </div>

          <div className="mobile-section">
            <button className="mobile-section-toggle" onClick={() => toggleSection('exterieur')}>
              {t('nav.exterior')}
              <svg viewBox="0 0 10 6" width="8" height="5" className={mobileExpanded === 'exterieur' ? 'rotated' : ''}>
                <path d="M0 0l5 6 5-6z" fill="currentColor"/>
              </svg>
            </button>
            {mobileExpanded === 'exterieur' && (
              <div className="mobile-submenu">
                <Link to="/exterieur" className="mobile-sublink" onClick={closeMenu}>{t('nav.seeAll')}</Link>
                <Link to="/exterieur?cat=pergola" className="mobile-sublink" onClick={closeMenu}>{t('nav.pergolas')}</Link>
                <Link to="/exterieur?cat=protection" className="mobile-sublink" onClick={closeMenu}>{t('nav.sunProtection')}</Link>
              </div>
            )}
          </div>

          <Link to="/catalogues" className="mobile-link" onClick={closeMenu}>{t('nav.catalogues')}</Link>
          {realisations.length > 0 && <Link to="/realisations" className="mobile-link" onClick={closeMenu}>{t('nav.realizations')}</Link>}
          <Link to="/contact" className="mobile-link" onClick={closeMenu}>{t('nav.contact')}</Link>

          {/* Accès direct au showroom : ce que cherche d'abord un visiteur sur téléphone */}
          <div className="mobile-contact">
            <a href={`tel:${company.phoneHref}`} className="mobile-contact-btn mobile-contact-call" onClick={closeMenu}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <span>{t('nav.call')} · {company.phone}</span>
            </a>
            <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="mobile-contact-btn" onClick={closeMenu}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>{t('nav.directions')}</span>
            </a>
          </div>

          <div className="mobile-lang">
            <LangSwitcher />
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
