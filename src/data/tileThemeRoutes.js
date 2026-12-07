// Clés et adresses des pages thématiques du carrelage, sans données : importé par le routeur et le pied de
// page (chargés sur toutes les pages). Les collections de chaque thème sont calculées dans tileThemes.js,
// qui dépend de toute la base carrelage et ne doit être importé que par des pages chargées à la demande.
export const tileThemeRoutes = [
  { key: 'marble', path: '/carrelage-effet-marbre', label: 'effet marbre' },
  { key: 'wood', path: '/carrelage-effet-bois', label: 'effet bois' },
  { key: 'stone', path: '/carrelage-effet-pierre-beton', label: 'effet pierre et béton' },
  { key: 'outdoor', path: '/carrelage-exterieur', label: 'extérieur' },
  { key: 'large', path: '/carrelage-grand-format', label: 'grand format' },
];
