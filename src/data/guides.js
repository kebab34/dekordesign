// Guides « Conseils » (en français : ce sont les recherches visées). Chaque section : titre, paragraphes, liste facultative.
// Pages : /conseils (sommaire) et /conseils/<slug> ; pré-rendues avec leur texte complet par scripts/seo/build-seo.mjs.
export const guides = [
  {
    slug: 'choisir-son-carrelage',
    title: 'Comment choisir son carrelage',
    description: 'Pièce, matériau, aspect, format, finition, classements UPEC et glissance, quantité à prévoir : la méthode complète pour bien choisir son carrelage.',
    intro: "Aspect, format, finition, usage de la pièce : choisir un carrelage demande de croiser plusieurs critères. Voici la méthode que nous suivons avec nos clients au showroom de Cannes, étape par étape.",
    sections: [
      {
        title: 'Partir de la pièce et de son usage',
        paragraphs: [
          "Un sol de séjour, une douche à l'italienne et une terrasse n'ont pas les mêmes contraintes. Commencez par lister les pièces concernées et ce qu'elles subissent : passages fréquents, eau, soleil, gel, chaises que l'on tire, animaux.",
        ],
        list: [
          'Séjour, entrée, couloir : résistance à l’usure et aspect avant tout.',
          'Salle de bain, cuisine : sol peu glissant une fois mouillé, entretien facile.',
          'Terrasse, piscine : carrelage prévu pour l’extérieur, résistant au gel, avec une bonne adhérence.',
        ],
      },
      {
        title: 'Grès cérame ou faïence ?',
        paragraphs: [
          "Le grès cérame (ou grès porcelainé) est très dense et très peu poreux : il convient aux sols comme aux murs, et à l'extérieur pour les références prévues pour cet usage. C'est le choix le plus polyvalent.",
          "La faïence, plus légère et plus poreuse, est réservée aux murs intérieurs : murs de salle de bain, crédence de cuisine. Elle permet des décors et des reliefs plus variés.",
        ],
      },
      {
        title: "L'aspect : marbre, bois, pierre ou béton",
        paragraphs: [
          "L'effet marbre apporte de la lumière et un côté élégant, surtout en finition brillante ou lappato. L'effet bois réchauffe une pièce comme un parquet, sans craindre l'eau. Les effets pierre et béton donnent un caractère minéral, du plus brut au plus épuré.",
          "Pour vous décider, regardez les échantillons en grand : un aspect qui plaît sur un petit carreau peut sembler très différent sur toute une pièce.",
        ],
      },
      {
        title: 'Le format',
        paragraphs: [
          "Les grands formats (60×120 et plus) limitent les joints et agrandissent visuellement l'espace ; ils demandent un support très plan et une pose soignée. Les formats moyens (60×60, 30×60) sont les plus polyvalents. Les lames longues (20×120) imitent le parquet.",
        ],
      },
      {
        title: 'La finition',
        paragraphs: [
          "Le mat est sobre et le moins glissant : c'est le choix sûr pour les sols de salle de bain et de cuisine. Le lappato, semi-poli, offre un reflet satiné. Le brillant reflète la lumière et met en valeur les effets marbre, plutôt au mur ou dans les pièces sèches.",
        ],
      },
      {
        title: 'Les classements à connaître',
        paragraphs: [
          'Plus les chiffres sont élevés, plus le carrelage est résistant. Demandez-nous le classement adapté à chaque pièce.',
        ],
        list: [
          'UPEC (classement français des sols) : U pour l’usure, P pour le poinçonnement, E pour la tenue à l’eau, C pour la tenue aux produits chimiques.',
          'PEI (de 1 à 5) : résistance à l’abrasion des carreaux émaillés ; visez au moins la classe 3 pour les sols d’une maison.',
          'Glissance : de R9 à R13 pour les sols chaussés (R10 conseillé en salle de bain et cuisine, R11 et plus à l’extérieur), classes A, B et C pour les zones pieds nus (B ou C autour d’une piscine).',
        ],
      },
      {
        title: 'Prévoir la bonne quantité',
        paragraphs: [
          "Comptez environ 10 % de plus que la surface pour les coupes et la casse, et 15 % pour une pose en diagonale ou en chevrons. Gardez aussi quelques carreaux de côté : d'une fabrication à l'autre, les teintes peuvent légèrement varier, et vous serez content de les avoir en cas de réparation.",
        ],
      },
    ],
    related: [
      { label: 'Carrelage effet marbre', to: '/carrelage-effet-marbre' },
      { label: 'Carrelage effet bois', to: '/carrelage-effet-bois' },
      { label: 'Carrelage effet pierre et béton', to: '/carrelage-effet-pierre-beton' },
      { label: 'Carrelage grand format', to: '/carrelage-grand-format' },
    ],
  },
  {
    slug: 'carrelage-salle-de-bain',
    title: 'Carrelage de salle de bain : sol, murs et douche',
    description: 'Sol non glissant, douche à l’italienne, murs, petites salles de bain, joints et étanchéité : nos conseils pour réussir le carrelage de sa salle de bain.',
    intro: "La salle de bain est la pièce où le carrelage travaille le plus : eau, vapeur, produits, pieds nus. Voici les points à ne pas négliger, du sol de douche aux joints.",
    sections: [
      {
        title: 'Au sol : la sécurité d’abord',
        paragraphs: [
          "Un sol de salle de bain doit rester peu glissant une fois mouillé : privilégiez une finition mate ou légèrement structurée, avec une glissance d'au moins R10. Les finitions brillantes sont à réserver aux murs.",
        ],
      },
      {
        title: 'La douche à l’italienne',
        paragraphs: [
          "Le sol d'une douche à l'italienne doit être en pente vers l'évacuation. Avec un siphon central, les petits formats ou des découpes en enveloppe suivent mieux la pente. Avec un caniveau linéaire, la pente se fait dans un seul sens et l'on peut garder un grand format, pour un rendu continu avec le reste de la pièce.",
        ],
      },
      {
        title: 'Aux murs : jusqu’où carreler ?',
        paragraphs: [
          "Dans la douche, carrelez au moins jusqu'à 2 mètres de hauteur. Pour le reste de la pièce, une hauteur partielle suffit, mais un carrelage toute hauteur donne un rendu plus net et protège mieux des éclaboussures.",
          "Utiliser le même carrelage au sol et aux murs crée une pièce très épurée ; un mur de décor ou un effet marbre derrière la vasque ou dans la douche apporte un point focal.",
        ],
      },
      {
        title: 'Petite salle de bain : agrandir l’espace',
        list: [
          'Des teintes claires, qui renvoient la lumière.',
          'Des grands formats, avec moins de joints visibles.',
          'Le même carrelage au sol et aux murs, pour effacer les limites.',
          'Des joints fins, dans une couleur proche du carreau.',
        ],
      },
      {
        title: 'Joints et étanchéité',
        paragraphs: [
          "Le carrelage n'est pas étanche à lui seul : dans la douche, un système d'étanchéité sous carrelage (SPEC) est indispensable sur le sol et sur les murs exposés aux projections.",
          "Pour les joints des zones très exposées à l'eau, un joint époxy résiste mieux aux taches et à l'humidité qu'un joint ciment classique. Il demande une pose plus technique : nous en parlons avec vous lors du devis de pose.",
        ],
      },
    ],
    related: [
      { label: 'Carrelage effet marbre', to: '/carrelage-effet-marbre' },
      { label: 'Carrelage grand format', to: '/carrelage-grand-format' },
      { label: 'Meubles de salle de bain', to: '/meubles' },
      { label: 'Systèmes de douche', to: '/douche' },
    ],
  },
  {
    slug: 'entretien-carrelage',
    title: 'Entretenir son carrelage : mat, lappato et brillant',
    description: 'Nettoyage de fin de chantier, entretien quotidien, produits à éviter selon la finition, joints et taches : comment garder un carrelage comme neuf.',
    intro: "Le carrelage en grès cérame est l'un des revêtements les plus simples à entretenir, à condition d'utiliser les bons gestes. Les erreurs les plus courantes viennent d'un excès de produit.",
    sections: [
      {
        title: 'Le nettoyage de fin de chantier',
        paragraphs: [
          "Après la pose, un léger voile de ciment reste souvent sur les carreaux. Il s'élimine une seule fois, avec un nettoyant spécial « laitance de ciment », en suivant la notice et en testant d'abord sur un carreau peu visible. Sans ce nettoyage, le carrelage paraît terne et se salit plus vite.",
        ],
      },
      {
        title: 'Au quotidien',
        list: [
          'Aspirez ou balayez d’abord, pour retirer les grains qui rayent.',
          'Lavez avec de l’eau tiède et un nettoyant au pH neutre, bien dilué.',
          'Rincez si besoin et essorez bien la serpillière : trop de produit laisse un film qui accroche la saleté.',
        ],
      },
      {
        title: 'Selon la finition',
        paragraphs: [
          "Mat ou structuré : une brosse souple ou une serpillière microfibre fait sortir la saleté du relief. Lappato et brillant : une microfibre suffit ; évitez les poudres et éponges abrasives, qui peuvent ternir la surface.",
          "Dans tous les cas, évitez la cire et les produits « brillance » : ils laissent une pellicule qui marque les traces de pas.",
        ],
      },
      {
        title: 'Les joints et les taches',
        paragraphs: [
          "Les joints ciment s'encrassent plus vite que les carreaux : une brosse à joints et un peu de bicarbonate en viennent à bout. Après nettoyage, un produit hydrofuge pour joints limite les taches.",
          "Contre le calcaire, du vinaigre blanc dilué convient sur les carreaux, mais rincez bien et ne l'utilisez pas de façon répétée sur les joints ciment, que les acides abîment.",
        ],
      },
      {
        title: 'À l’extérieur',
        paragraphs: [
          "Un brossage à l'eau suffit la plupart du temps. Au nettoyeur haute pression, gardez une pression modérée et une distance suffisante pour ne pas creuser les joints.",
        ],
      },
    ],
    related: [
      { label: 'Toutes nos collections', to: '/collections' },
      { label: 'Carrelage extérieur', to: '/carrelage-exterieur' },
    ],
  },
  {
    slug: 'carrelage-terrasse-piscine',
    title: 'Carrelage de terrasse et de piscine',
    description: 'Gel, adhérence, pieds nus, pose collée ou sur plots, continuité avec l’intérieur, soleil : bien choisir son carrelage de terrasse et de plage de piscine.',
    intro: "Une terrasse ou une plage de piscine doit résister au soleil, à la pluie, parfois au gel, et rester sûre pieds nus. Voici les critères qui comptent en extérieur, notamment sur la Côte d'Azur.",
    sections: [
      {
        title: 'Un carrelage fait pour l’extérieur',
        paragraphs: [
          "Choisissez un carrelage expressément prévu pour l'extérieur. Le grès cérame, très peu poreux, résiste au gel ; ses couleurs ne passent pas au soleil. Pour l'adhérence, visez une glissance R11 ou plus pour les zones chaussées.",
        ],
      },
      {
        title: 'Autour d’une piscine',
        list: [
          'Une adhérence adaptée aux pieds nus mouillés : classe B ou C.',
          'Des teintes claires, qui chauffent moins au soleil.',
          'Des margelles assorties au carrelage, si la collection en propose : renseignez-vous au showroom.',
        ],
      },
      {
        title: 'Pose collée ou sur plots',
        paragraphs: [
          "La pose collée se fait sur une chape avec une légère pente (environ 1 à 2 %) pour évacuer l'eau. La pose sur plots, avec des dalles épaisses de 2 cm, convient aux toits-terrasses et permet d'accéder facilement à l'étanchéité ou aux réseaux en dessous.",
        ],
      },
      {
        title: 'Prolonger l’intérieur vers l’extérieur',
        paragraphs: [
          "Certaines collections existent en version intérieure et en version extérieure, avec un aspect identique mais une finition plus adhérente dehors. Le séjour se prolonge alors vers la terrasse sans rupture visuelle, ce qui agrandit l'espace de vie.",
        ],
      },
      {
        title: 'Et la pierre naturelle ?',
        paragraphs: [
          "Granit, pierres naturelles et galets sont une alternative pour les allées, les bordures et l'aménagement paysager. Nos catalogues pierre naturelle les présentent en détail.",
        ],
      },
    ],
    related: [
      { label: 'Carrelage extérieur et terrasse', to: '/carrelage-exterieur' },
      { label: 'Carrelage effet pierre et béton', to: '/carrelage-effet-pierre-beton' },
      { label: 'Catalogues pierre naturelle', to: '/catalogues' },
      { label: 'Pergolas', to: '/exterieur' },
    ],
  },
];

// Durée de lecture approximative (200 mots par minute)
export const readingMinutes = guide => {
  const text = [guide.intro, ...guide.sections.flatMap(s => [s.title, ...(s.paragraphs || []), ...(s.list || [])])].join(' ');
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
};

export const guideBySlug = Object.fromEntries(guides.map(g => [g.slug, g]));
