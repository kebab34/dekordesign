// Fiche entreprise unique : Footer, Contact, mentions légales, confidentialité et données structurées
// lisent toutes ces valeurs. Un champ vide ('' ou null) n'est simplement pas affiché.

export const SITE_URL = 'https://www.dekordesign.fr';

export const company = {
  brand: 'Dekor & Design',

  // ── Identité légale (mentions légales) — source : extrait Kbis ────────────
  legalName: 'DEKOR ET DESIGN',
  legalForm: 'SAS à associé unique au capital de 1 000 €',
  siren: '929 726 941',
  siret: '',              // 14 chiffres : SIREN + n° d'établissement (absent de l'extrait Kbis)
  rcs: 'RCS Montpellier 929 726 941',
  vatNumber: 'FR58929726941', // calculé à partir du SIREN (clé officielle) — à confirmer sur une facture
  president: 'SAMRA, SAS immatriculée au RCS de Montpellier sous le n° 925 017 402',
  publicationDirector: '', // Personne physique : le représentant légal de SAMRA, présidente de la société
  headOffice: {
    street: '535 Avenue André Ampère',
    postalCode: '34170',
    city: 'Castelnau-le-Lez',
  },

  // ── Coordonnées ───────────────────────────────────────────────────────────
  email: 'contact@dekordesign.fr',
  phone: '+33 6 86 16 64 09',
  phoneHref: '+33686166409',
  whatsapp: '',           // Numéro mobile au format international sans « + », ex. 33612345678
  address: {
    street: '4 Bd Etienne Astegiano',
    postalCode: '06150',
    city: 'Cannes',
    country: 'France',
  },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=4+Bd+Etienne+Astegiano+06150+Cannes',
  geo: { lat: 43.5528, lng: 7.0174 },

  // ── Horaires (page Contact + données Google) — À VÉRIFIER ─────────────────
  // Chaque jour : liste de créneaux [ouverture, fermeture] ; [] = fermé
  hours: {
    Monday:    [['09:30', '12:00'], ['14:00', '18:30']],
    Tuesday:   [['09:30', '12:00'], ['14:00', '18:30']],
    Wednesday: [['09:30', '12:00'], ['14:00', '18:30']],
    Thursday:  [['09:30', '12:00'], ['14:00', '18:30']],
    Friday:    [['09:30', '12:00'], ['14:00', '18:30']],
    Saturday:  [['09:30', '12:00'], ['14:00', '18:30']],
    Sunday:    [],
  },

  // ── Réseaux sociaux : laisser vide tant que le compte n'existe pas ────────
  social: {
    instagram: '',        // ex. https://www.instagram.com/dekordesign
    facebook: '',
    pinterest: '',
    linkedin: '',
  },

  // ── Hébergement (obligatoire dans les mentions légales) ───────────────────
  hosts: [
    { role: 'Hébergement du site', name: 'Vercel Inc.', address: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis', url: 'https://vercel.com' },
    { role: 'Hébergement des images et documents', name: 'Cloudflare, Inc.', address: '101 Townsend St, San Francisco, CA 94107, États-Unis', url: 'https://www.cloudflare.com' },
  ],
};

export const fullAddress = `${company.address.street}, ${company.address.postalCode} ${company.address.city}`;
export const headOfficeAddress = `${company.headOffice.street}, ${company.headOffice.postalCode} ${company.headOffice.city}`;

// Lien préremplissant le formulaire de contact avec le produit : demande de devis, ou de fiche technique (kind 'fiche')
export const quoteUrl = (product, kind) =>
  `/contact?produit=${encodeURIComponent(product)}${kind === 'fiche' ? '&demande=fiche' : ''}`;
