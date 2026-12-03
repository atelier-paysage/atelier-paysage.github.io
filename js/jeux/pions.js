// Les pions de l'Horti’Jardi Poursuit (demande d'Anthony, 27/11/2026) : des formes « à la Monopoly » sur le thème du
// jardin, et une couleur au choix. Deux joueurs n'ont jamais la même forme ni la même couleur.
// Dessins simples en SVG (24 × 24), remplis avec la couleur du joueur.
export const FORMES = {
  chaussure: { nom: 'Chaussure', dessin: '<path d="M5 3h7v8.5l6.2 2.4c2 .8 3.3 2.3 3.3 4.1V20H3.2V5c0-1.1.8-2 1.8-2z"/><rect x="3" y="20" width="18.5" height="1.6" rx=".8"/>' },
  chapeau: { nom: 'Chapeau', dessin: '<rect x="7" y="5" width="10" height="11" rx="1.5"/><ellipse cx="12" cy="17" rx="10" ry="2.6"/>' },
  plante: { nom: 'Plante en pot', dessin: '<path d="M12 13C8 12 6 9 6 5c3.5 0 6 2.5 6 6 0-3.5 2.5-6 6-6 0 4-2 7-6 8z"/><path d="M6.5 13.5h11l-1.6 8H8.1z"/>' },
  feuille: { nom: 'Feuille', dessin: '<path d="M20 3C10 3 4 8.5 4 15.5c0 1.7.4 3.2 1 4.5L3 22l1.2 1.2 2.2-2.2C7.7 21.6 9.2 22 11 22c6.8 0 9-8 9-19z"/>' },
  fleur: { nom: 'Fleur', dessin: '<circle cx="12" cy="5.5" r="3.6"/><circle cx="18" cy="10" r="3.6"/><circle cx="15.8" cy="17" r="3.6"/><circle cx="8.2" cy="17" r="3.6"/><circle cx="6" cy="10" r="3.6"/><circle cx="12" cy="12" r="3" fill="#ffd54a"/>' },
  brouette: { nom: 'Brouette', dessin: '<path d="M2 8h15l-2.5 7H5.5z"/><path d="M17 8l5-3 .8 1.3-4.6 2.8-2 6" stroke-width="1.6" fill="none"/><circle cx="8" cy="18.5" r="3"/><path d="M5 15l-2 6M13.5 15l1.5 6" stroke-width="1.6"/>' },
  voiture: { nom: 'Voiture', dessin: '<path d="M3 15v-3l2.6-5h12.8L21 12v3z"/><rect x="2" y="12" width="20" height="5" rx="1.5"/><circle cx="7" cy="18" r="2.4"/><circle cx="17" cy="18" r="2.4"/>' },
  arrosoir: { nom: 'Arrosoir', dessin: '<path d="M6 8h10v12H6z"/><path d="M16 11l6-5 .9 1.1-5.4 6V16H16z"/><path d="M6 10H3.5c-1 0-1.5.8-1.5 1.8v2.5c0 1.6 1.4 2.7 4 2.7" stroke-width="1.8" fill="none"/>' },
};
export const COULEURS = [
  { id: 'rouge', nom: 'Rouge', hex: '#d62828' }, { id: 'bleu', nom: 'Bleu', hex: '#1d4ed8' },
  { id: 'jaune', nom: 'Jaune', hex: '#e9a400' }, { id: 'violet', nom: 'Violet', hex: '#7b2cbf' },
  { id: 'orange', nom: 'Orange', hex: '#ef6c00' }, { id: 'rose', nom: 'Rose', hex: '#d63384' },
  { id: 'turquoise', nom: 'Turquoise', hex: '#0f9d8f' }, { id: 'noir', nom: 'Noir', hex: '#2b2b2b' },
];
export const hexDe = id => COULEURS.find(c => c.id === id)?.hex ?? '#555';

// Le pion en SVG (chaîne), pour un bouton ou pour le plateau.
export function pionSvg(forme, couleur, taille = 28) {
  const f = FORMES[forme] ?? FORMES.feuille, c = hexDe(couleur);
  return `<svg viewBox="0 0 24 24" width="${taille}" height="${taille}" aria-hidden="true"><g fill="${c}" stroke="${c}" stroke-linejoin="round">${f.dessin}</g></svg>`;
}
