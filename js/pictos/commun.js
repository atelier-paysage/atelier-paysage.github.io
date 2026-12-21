// COPIE de l'Atelier (app/shared/pictos/commun.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 (18 et 21/12/2026) : la base de pictogrammes « maison » de l'Atelier (remplace les émojis, jugés « pas terribles »).
// UN SEUL STYLE : une tuile arrondie dont la couleur dit la FAMILLE, des formes pleines, un contour foncé régulier
// (3 px, bouts arrondis), 3 couleurs au plus par dessin, rien d'enfantin (élèves de 15 à 20 ans).
// Règles suivies (étude idée 283) : une image = une idée, toujours avec son mot, la même image pour la même notion,
// aucune image décorative, des objets concrets du métier. Dessins SVG 96 × 96 : nets à toutes les tailles, imprimables.
// Ces dessins appartiennent à l'Atelier (aucune licence à respecter). Sans DOM : page, programme principal, tests.

export const T = '#22331f';                                    // contour
export const S = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
export const SF = `stroke="${T}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;   // contour fin

// Les familles : [fond de la tuile, couleur forte, nom]
export const FAMILLES = {
  vegetal: ['#e4f2d7', '#4f8f3a', 'Végétaux'],
  sol: ['#f1e6d6', '#8a5a33', 'Sol, eau et climat'],
  outil: ['#e6e9ef', '#5c6b7a', 'Outils à main'],
  machine: ['#e3e7f3', '#4a5a8a', 'Machines'],
  securite: ['#fff2c2', '#d99a00', 'Sécurité'],
  geste: ['#fde3d2', '#d8692a', 'Gestes du métier'],
  chantier: ['#e0f0f0', '#2f7f7f', 'Chantier et métier'],
  dechet: ['#e9e4f3', '#6a54a3', 'Déchets et tri'],
  repere: ['#f3f0e6', '#6b6250', 'Repères'],
  rubrique: ['#e8f1e2', '#3d6b2c', 'Rubriques de la fiche'],
};

// La palette (toujours les mêmes couleurs pour les mêmes choses : vert = végétal / juste, rouge = attention).
export const C = {
  V: '#5fa043', VF: '#3d7a2c', VC: '#9fd27a', BOIS: '#8a5a33', BOISC: '#b57d4c', TERRE: '#9b6a3f', TERREC: '#c79a6a', TERREF: '#6e4a2a',
  ACIER: '#c9d3dc', ACIERF: '#8796a5', ROUGE: '#d9433f', JAUNE: '#f6c343', ORANGE: '#f08a3c', BLEU: '#4a9ad8', BLEUC: '#9fd0f2',
  ROSE: '#ef8fb3', VIOLET: '#8a6fc4', PEAU: '#f0c9a6', GRIS: '#7d8b96', NOIR: '#3c3c3c', BLANC: '#ffffff', CREME: '#fbf6ea',
};

// Petits morceaux réutilisés (même dessin = même sens partout).
export const sousSol = (y = 66, h = 16) => `<path d="M10 ${y}h76v${h}H10z" fill="${C.TERRE}" ${S}/>`;
export const pousse = (x = 48, y = 52, h = 22) => `<path d="M${x} ${y}V${y - h}" ${S}/><path d="M${x} ${y - h + 8}c-9-9-20-6-22 0 7 7 15 7 22 0zM${x} ${y - h + 4}c8-9 19-7 21-1-7 7-15 7-21 1z" fill="${C.V}" ${S}/>`;
export const roue = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.NOIR}" ${S}/><circle cx="${x}" cy="${y}" r="${r / 2.6}" fill="${C.ACIER}"/>`;
export const manche = (x1, y1, x2, y2, couleur = C.BOISC) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${T}" stroke-width="9" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${couleur}" stroke-width="4.5" stroke-linecap="round"/>`;
export const fleche = (x1, y1, x2, y2, couleur = C.ORANGE) => {
  const a = Math.atan2(y2 - y1, x2 - x1), l = 7, b = 0.6;
  const p = (s) => `${(x2 - l * Math.cos(a + s * b)).toFixed(1)} ${(y2 - l * Math.sin(a + s * b)).toFixed(1)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(1)}L${x2} ${y2}L${p(-1)}" fill="none" stroke="${couleur}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
};
export const barre = `<path d="M20 20l56 56" stroke="${C.ROUGE}" stroke-width="7" stroke-linecap="round"/>`;   // « ne pas »

// Une entrée de la base : p(famille, 'Nom affiché', 'mots|clés*', corps SVG)
export const p = (famille, nom, mots, corps) => ({ famille, nom, mots, corps });
