// Les pions de l'Horti’Jardi Poursuit (demande d'Anthony, 27/11/2026) : des formes « à la Monopoly » sur le thème du
// jardin, et une couleur au choix. Deux joueurs n'ont jamais la même forme ni la même couleur.
// 13/12/2026 (Anthony) : beaucoup plus de pions, surtout des machines d'espaces verts, rangés par familles ; 14 couleurs.
// Dessins simples en SVG (24 × 24), remplis avec la couleur du joueur.
export const FORMES = {
  // Les outils
  arrosoir: { nom: 'Arrosoir', dessin: '<path d="M6 8h10v12H6z"/><path d="M16 11l6-5 .9 1.1-5.4 6V16H16z"/><path d="M6 10H3.5c-1 0-1.5.8-1.5 1.8v2.5c0 1.6 1.4 2.7 4 2.7" stroke-width="1.8" fill="none"/>' },
  secateur: { nom: 'Sécateur', dessin: '<path d="M9 2c2 0 3 2 3 4l-1 6 9 9-1.5 1.5-8.5-8-2 2c.5 2-1 4-3 4s-3-1.5-3-3 1.5-3 3.5-2.5l2-2-1-1C6 9 6 2 9 2z"/><path d="M13 3c2.5-.5 4 1 3.5 3.5L14 11l-2-1z"/>' },
  rateau: { nom: 'Râteau', dessin: '<rect x="11" y="2" width="2" height="14" rx="1"/><rect x="4" y="15" width="16" height="2.4" rx="1"/><path d="M5 17v5M8.5 17v5M12 17v5M15.5 17v5M19 17v5" stroke-width="1.6"/>' },
  beche: { nom: 'Bêche', dessin: '<rect x="11" y="1.5" width="2" height="11" rx="1"/><path d="M8.5 1.5h7v2.2h-7z"/><path d="M7 12h10v6c0 2.5-2.2 4.5-5 4.5S7 20.5 7 18z"/>' },
  brouette: { nom: 'Brouette', dessin: '<path d="M2 8h15l-2.5 7H5.5z"/><path d="M17 8l5-3 .8 1.3-4.6 2.8-2 6" stroke-width="1.6" fill="none"/><circle cx="8" cy="18.5" r="3"/><path d="M5 15l-2 6M13.5 15l1.5 6" stroke-width="1.6"/>' },
  // Les machines d'espaces verts
  tondeuse: { nom: 'Tondeuse', dessin: '<path d="M3 13h15l2 4H3z"/><path d="M14 13L19 3l1.4.7L16 13"/><circle cx="6" cy="19.5" r="2.5"/><circle cx="17" cy="19.5" r="2.5"/>' },
  autoportee: { nom: 'Autoportée', dessin: '<path d="M2 15l2-4h9l1-4h3l1 4h3v5H2z"/><rect x="9" y="4" width="2" height="6"/><rect x="7" y="3" width="6" height="1.8" rx=".9"/><circle cx="6" cy="18.5" r="3"/><circle cx="18.5" cy="19" r="2.4"/>' },
  debroussailleuse: { nom: 'Débroussailleuse', dessin: '<path d="M3 3.5l1.3-1.3L20 18l-1.3 1.3z"/><rect x="2" y="2" width="6" height="4.5" rx="1.5"/><path d="M8 9l3-2 1.2 1.6-3 2z"/><circle cx="19.5" cy="19.5" r="3.6" fill="none" stroke-width="1.6"/><circle cx="19.5" cy="19.5" r="1.2"/>' },
  taillehaie: { nom: 'Taille-haie', dessin: '<rect x="2" y="9" width="8" height="6" rx="2"/><path d="M4 9c0-3 2-5 5-5h2v2H9c-2 0-3 1.4-3 3z"/><rect x="10" y="11" width="12" height="2.2" rx=".6"/><path d="M11 11l1-2 1 2 1-2 1 2 1-2 1 2 1-2 1 2 1-2 1 2M11 13.2l1 2 1-2 1 2 1-2 1 2 1-2 1 2 1-2 1 2 1-2" stroke-width="1"/>' },
  tronconneuse: { nom: 'Tronçonneuse', dessin: '<rect x="2" y="9" width="9" height="8" rx="2"/><path d="M4 9V6.5C4 5 5 4 6.5 4H9v2H7c-.6 0-1 .4-1 1v2z"/><path d="M11 10.5h9.5a2.5 2.5 0 010 5H11z" fill="none" stroke-width="1.6"/><path d="M11 12h9.5a1 1 0 010 2H11z"/>' },
  souffleur: { nom: 'Souffleur', dessin: '<circle cx="7" cy="12" r="5"/><path d="M10 10l11-3.5.8 2.4L11.5 14z"/><path d="M5 7V4.5h5V7" stroke-width="1.6" fill="none"/><path d="M19 12.5c1 .5 2 1.3 2.5 2.5M18 15c.8.6 1.5 1.5 1.8 2.6" stroke-width="1.2" fill="none"/>' },
  motoculteur: { nom: 'Motoculteur', dessin: '<path d="M10 9h7l2 5H8z"/><path d="M16 9l5-6 1.3 1L18 10" stroke-width="1.4"/><circle cx="12" cy="18.5" r="4" fill="none" stroke-width="1.8"/><path d="M12 14.5v8M8 18.5h8M9.2 15.7l5.6 5.6M14.8 15.7l-5.6 5.6" stroke-width="1.2"/>' },
  minipelle: { nom: 'Mini-pelle', dessin: '<rect x="2" y="17" width="12" height="4" rx="2"/><path d="M3 17v-6h6l2 3v3z"/><path d="M10 12l6-7 4 4-1.5 1.5-2.7-2.6-4.3 5z"/><path d="M18.5 10l3 3.5-3 2.5-2-2.5z"/>' },
  tracteur: { nom: 'Tracteur', dessin: '<path d="M3 16v-5h5l1-5h6v6h4l2 4z"/><circle cx="7" cy="17.5" r="4"/><circle cx="18.5" cy="18.5" r="2.6"/><rect x="16" y="3" width="1.6" height="5"/>' },
  broyeur: { nom: 'Broyeur', dessin: '<path d="M4 4h10l-2 5H6z"/><rect x="4" y="9" width="12" height="8" rx="1.5"/><path d="M16 11l5 2v3h-5z"/><circle cx="7" cy="19.5" r="2.5"/><circle cx="14" cy="19.5" r="2.5"/>' },
  voiture: { nom: 'Camionnette', dessin: '<path d="M3 15v-3l2.6-5h12.8L21 12v3z"/><rect x="2" y="12" width="20" height="5" rx="1.5"/><circle cx="7" cy="18" r="2.4"/><circle cx="17" cy="18" r="2.4"/>' },
  // Les plantes
  fleur: { nom: 'Fleur', dessin: '<circle cx="12" cy="5.5" r="3.6"/><circle cx="18" cy="10" r="3.6"/><circle cx="15.8" cy="17" r="3.6"/><circle cx="8.2" cy="17" r="3.6"/><circle cx="6" cy="10" r="3.6"/><circle cx="12" cy="12" r="3" fill="#ffd54a"/>' },
  feuille: { nom: 'Feuille', dessin: '<path d="M20 3C10 3 4 8.5 4 15.5c0 1.7.4 3.2 1 4.5L3 22l1.2 1.2 2.2-2.2C7.7 21.6 9.2 22 11 22c6.8 0 9-8 9-19z"/>' },
  plante: { nom: 'Plante en pot', dessin: '<path d="M12 13C8 12 6 9 6 5c3.5 0 6 2.5 6 6 0-3.5 2.5-6 6-6 0 4-2 7-6 8z"/><path d="M6.5 13.5h11l-1.6 8H8.1z"/>' },
  sapin: { nom: 'Sapin', dessin: '<path d="M12 1l5 7h-2.5l4.5 6h-3l4 6H4l4-6H5l4.5-6H7z"/><rect x="10.6" y="20" width="2.8" height="3"/>' },
  chene: { nom: 'Chêne', dessin: '<circle cx="12" cy="9" r="7"/><circle cx="6.5" cy="12" r="4.5"/><circle cx="17.5" cy="12" r="4.5"/><path d="M11 14h2v9h-2z"/>' },
  champignon: { nom: 'Champignon', dessin: '<path d="M2.5 12C3 6.5 7 3 12 3s9 3.5 9.5 9z"/><path d="M9 12h6l1 9H8z"/><circle cx="8" cy="8" r="1.4" fill="#fff"/><circle cx="14.5" cy="6.5" r="1.6" fill="#fff"/>' },
  // Les petites bêtes du jardin
  coccinelle: { nom: 'Coccinelle', dessin: '<path d="M12 6c4.5 0 8 3.6 8 8.5S16.5 22 12 22s-8-2.6-8-7.5S7.5 6 12 6z"/><circle cx="12" cy="5" r="3"/><path d="M12 7v15" stroke="#fff" stroke-width="1"/><circle cx="8.5" cy="12" r="1.5" fill="#222"/><circle cx="15.5" cy="12" r="1.5" fill="#222"/><circle cx="8" cy="17" r="1.4" fill="#222"/><circle cx="16" cy="17" r="1.4" fill="#222"/>' },
  abeille: { nom: 'Abeille', dessin: '<ellipse cx="12" cy="14" rx="5.5" ry="7"/><path d="M6.8 12h10.4M6.6 15.5h10.8" stroke="#222" stroke-width="1.6"/><ellipse cx="7" cy="6.5" rx="4" ry="3" opacity=".55"/><ellipse cx="17" cy="6.5" rx="4" ry="3" opacity=".55"/>' },
  papillon: { nom: 'Papillon', dessin: '<path d="M12 7c-2-4-9-6-9 0 0 3 3 5 9 5-6 0-8 4-6 7s6 0 6-4c0 4 4 7 6 4s0-7-6-7c6 0 9-2 9-5 0-6-7-4-9 0z"/>' },
  escargot: { nom: 'Escargot', dessin: '<path d="M2 20h18c1.5 0 2-1.5 1-2.5L19 15"/><circle cx="12" cy="13" r="6"/><path d="M19 15l1-6m-2 0l1 6" stroke-width="1.4"/>' },
  herisson: { nom: 'Hérisson', dessin: '<path d="M3 18c0-6 4-10 10-10 3 0 5 1 7 3l2 4-3 1c0 1-1 2-2 2z"/><path d="M5 10L4 6l3 2 1-4 2 3 2-4 1 4 3-3v4"/><circle cx="19" cy="13.5" r=".9" fill="#fff"/>' },
  // La tenue et le jardin
  chaussure: { nom: 'Botte', dessin: '<path d="M5 3h7v8.5l6.2 2.4c2 .8 3.3 2.3 3.3 4.1V20H3.2V5c0-1.1.8-2 1.8-2z"/><rect x="3" y="20" width="18.5" height="1.6" rx=".8"/>' },
  chapeau: { nom: 'Chapeau', dessin: '<rect x="7" y="5" width="10" height="11" rx="1.5"/><ellipse cx="12" cy="17" rx="10" ry="2.6"/>' },
  gant: { nom: 'Gant', dessin: '<path d="M7 22v-5L4 12.5c-.8-1.2.8-2.6 1.9-1.6L8 13V4.5a1.3 1.3 0 012.6 0V11h.4V3a1.3 1.3 0 012.6 0v8h.4V4a1.3 1.3 0 012.6 0v7h.4V6.5a1.3 1.3 0 012.6 0V15c0 3-2 5-3.5 6v1z"/>' },
  nichoir: { nom: 'Nichoir', dessin: '<path d="M12 1.5L22 10h-3v12H5V10H2z"/><circle cx="12" cy="13" r="2.6" fill="#fff"/>' },
};
export const FAMILLES = [
  { nom: 'Les outils', formes: ['arrosoir', 'secateur', 'rateau', 'beche', 'brouette'] },
  { nom: 'Les machines', formes: ['tondeuse', 'autoportee', 'debroussailleuse', 'taillehaie', 'tronconneuse', 'souffleur', 'motoculteur', 'minipelle', 'tracteur', 'broyeur', 'voiture'] },
  { nom: 'Les plantes', formes: ['fleur', 'feuille', 'plante', 'sapin', 'chene', 'champignon'] },
  { nom: 'Les petites bêtes du jardin', formes: ['coccinelle', 'abeille', 'papillon', 'escargot', 'herisson'] },
  { nom: 'La tenue et le jardin', formes: ['chaussure', 'chapeau', 'gant', 'nichoir'] },
];
export const COULEURS = [
  { id: 'rouge', nom: 'Rouge', hex: '#d62828' }, { id: 'bordeaux', nom: 'Bordeaux', hex: '#8e2f3c' },
  { id: 'orange', nom: 'Orange', hex: '#ef6c00' }, { id: 'or', nom: 'Or', hex: '#b8860b' },
  { id: 'jaune', nom: 'Jaune', hex: '#e9a400' }, { id: 'sapin', nom: 'Vert sapin', hex: '#1f6f4a' },
  { id: 'pomme', nom: 'Vert pomme', hex: '#5f9e3c' }, { id: 'turquoise', nom: 'Turquoise', hex: '#0f9d8f' },
  { id: 'ciel', nom: 'Bleu ciel', hex: '#3a8fd6' }, { id: 'bleu', nom: 'Bleu nuit', hex: '#1d3f8b' },
  { id: 'violet', nom: 'Violet', hex: '#7b2cbf' }, { id: 'rose', nom: 'Rose', hex: '#d63384' },
  { id: 'marron', nom: 'Marron', hex: '#7a4a24' }, { id: 'noir', nom: 'Noir', hex: '#2b2b2b' },
];
export const hexDe = id => COULEURS.find(c => c.id === id)?.hex ?? '#555';

// Le pion en SVG (chaîne), pour un bouton ou pour le plateau.
export function pionSvg(forme, couleur, taille = 28) {
  const f = FORMES[forme] ?? FORMES.feuille, c = hexDe(couleur);
  return `<svg viewBox="0 0 24 24" width="${taille}" height="${taille}" aria-hidden="true"><g fill="${c}" stroke="${c}" stroke-linejoin="round">${f.dessin}</g></svg>`;
}
