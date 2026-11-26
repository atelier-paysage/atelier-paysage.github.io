// Les bordures décorées de l'intérieur des bâtiments (idée d'Anthony, 23/11/2026) : de chaque côté de la page, des
// outils et objets RÉELS du métier, dessinés simplement, en lien avec le bâtiment. Uniquement des outils qui existent
// vraiment (vérifiés un par un), pas d'objet inventé.
//   - MP1, l'entreprise du paysage : devis, facture, classeur, calculatrice, agenda, téléphone, plan de jardin, tampon ;
//   - MP2, l'atelier mécanique : clé plate, clé à molette, tournevis, pince multiprise, marteau, bougie d'allumage,
//     jerrican de mélange 2 temps, lime ronde d'affûtage de chaîne, burette d'huile ;
//   - MP3, le chantier : pelle, bêche, pioche, râteau, brouette, niveau à bulle, cordeau et piquets, cône de chantier, masse ;
//   - MP4, la serre : pot en terre cuite, plateau de semis alvéolé, arrosoir, pulvérisateur, transplantoir, sécateur,
//     étiquettes de plantes, sac de terreau, jeune plant ;
//   - le secrétariat : dossier, enveloppe, tampon, trombone ; le terrain de pétanque : boules et cochonnet.
const svg = c => `<svg viewBox="0 0 48 48" aria-hidden="true">${c}</svg>`;
const BOIS = '#a8743f', BOIS_F = '#7a5230', ACIER = '#a9b4bb', ACIER_F = '#6f7b83', ROUGE = '#c9302c', JAUNE = '#f2c14e', VERT = '#5f9a40', TERRE = '#c9733f';

export const OUTILS = {
  // ——— MP1 : l'entreprise du paysage ———
  devis: svg(`<rect x="11" y="6" width="26" height="36" rx="2" fill="#fff" stroke="#8a8a80" stroke-width="1.5"/><text x="24" y="16" text-anchor="middle" font-size="7" font-weight="700" font-family="Arial" fill="#2f5228">DEVIS</text><path d="M15 21 H33 M15 25 H33 M15 29 H27" stroke="#b8b8ae" stroke-width="1.5"/><text x="31" y="38" text-anchor="end" font-size="8" font-weight="700" font-family="Arial" fill="#2f5228">€</text>`),
  facture: svg(`<rect x="11" y="6" width="26" height="36" rx="2" fill="#fff" stroke="#8a8a80" stroke-width="1.5"/><text x="24" y="15" text-anchor="middle" font-size="5.6" font-weight="700" font-family="Arial" fill="#3a6f9a">FACTURE</text><path d="M15 20 H33 M15 24 H33 M15 28 H33" stroke="#b8b8ae" stroke-width="1.4"/><rect x="22" y="32" width="11" height="6" fill="#e8f0f8" stroke="#3a6f9a"/>`),
  classeur: svg(`<rect x="12" y="6" width="22" height="36" rx="2" fill="#3a6f9a"/><rect x="31" y="6" width="5" height="36" rx="1" fill="#2b5578"/><rect x="16" y="12" width="13" height="8" fill="#fff"/><circle cx="22.5" cy="34" r="3" fill="none" stroke="#fff" stroke-width="1.6"/>`),
  calculatrice: svg(`<rect x="13" y="5" width="22" height="38" rx="3" fill="#3a3a3a"/><rect x="16" y="9" width="16" height="8" rx="1" fill="#bfe0a8"/>${[0, 1, 2, 3].map(l => [0, 1, 2].map(k => `<rect x="${16.5 + k * 5.5}" y="${20 + l * 5.5}" width="4" height="4" rx="1" fill="${l === 3 && k === 2 ? '#e8742c' : '#d8d8d0'}"/>`).join('')).join('')}`),
  agenda: svg(`<rect x="9" y="10" width="30" height="30" rx="3" fill="#fff" stroke="#8a8a80" stroke-width="1.5"/><rect x="9" y="10" width="30" height="8" rx="3" fill="#c9302c"/><path d="M16 7 V13 M32 7 V13" stroke="#5a5a52" stroke-width="2.5" stroke-linecap="round"/>${[0, 1, 2].map(l => [0, 1, 2, 3].map(k => `<rect x="${13 + k * 6}" y="${22 + l * 5.5}" width="4" height="3.5" fill="${l === 1 && k === 2 ? VERT : '#d8d8d0'}"/>`).join('')).join('')}`),
  telephone: svg(`<rect x="15" y="5" width="18" height="38" rx="4" fill="#2b2b2b"/><rect x="17" y="10" width="14" height="25" rx="1" fill="#8fc1de"/><circle cx="24" cy="39" r="1.8" fill="#6a6a6a"/>`),
  plan_jardin: svg(`<rect x="6" y="9" width="36" height="30" fill="#f8f5e8" stroke="#8a8a80" stroke-width="1.5"/><rect x="10" y="13" width="12" height="9" fill="none" stroke="#5a5a52" stroke-width="1.2"/><circle cx="32" cy="18" r="4" fill="#9cc47a" stroke="#5f8a40"/><circle cx="14" cy="32" r="3" fill="#9cc47a" stroke="#5f8a40"/><path d="M22 35 C 28 28 34 32 38 26" stroke="#d8c49a" stroke-width="3" fill="none"/><path d="M8 37 L 13 37 M8 37 L8 35 M13 37 L 13 35" stroke="#5a5a52" stroke-width="0.8"/>`),
  tampon: svg(`<rect x="18" y="6" width="12" height="16" rx="5" fill="#7a5230"/><rect x="21" y="21" width="6" height="7" fill="#5e4026"/><rect x="11" y="28" width="26" height="6" rx="1" fill="#3a3a3a"/><rect x="12" y="34" width="24" height="3" fill="#c9302c"/>`),
  // ——— MP2 : l'atelier mécanique ———
  cle_plate: svg(`<path d="M12 36 L 36 12" stroke="${ACIER}" stroke-width="5" stroke-linecap="round"/><path d="M14 34 L 34 14" stroke="${ACIER_F}" stroke-width="1"/><path d="M 38.5 4 A 6 6 0 1 0 44 9.5" stroke="${ACIER}" stroke-width="4.5" fill="none"/><path d="M 9.5 44 A 6 6 0 1 0 4 38.5" stroke="${ACIER}" stroke-width="4.5" fill="none"/>`),
  cle_molette: svg(`<path d="M12 40 L 28 22" stroke="${ACIER}" stroke-width="6" stroke-linecap="round"/><path d="M24 22 C 22 12 30 5 38 7 L 34 12 L 37 17 L 42 14 C 43 22 36 28 28 26 Z" fill="${ACIER}"/><circle cx="30" cy="18" r="2.2" fill="${ACIER_F}"/><path d="M14 37 L 26 24" stroke="${ACIER_F}" stroke-width="1.2"/>`),
  tournevis: svg(`<path d="M8 40 L 22 26" stroke="${ROUGE}" stroke-width="7" stroke-linecap="round"/><path d="M10 38 L 20 28" stroke="#e85a50" stroke-width="2"/><path d="M22 26 L 38 10" stroke="${ACIER}" stroke-width="2.6" stroke-linecap="round"/><path d="M37 11 L 41 7" stroke="${ACIER_F}" stroke-width="3.2"/>`),
  pince: svg(`<path d="M23 26 C 20 32 16 38 12 45" stroke="${ROUGE}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M25 26 C 28 32 32 38 35 45" stroke="#a8241f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M23 25 C 20 20 18 14 19 6 L 22.5 6 C 22.5 13 23.5 18 25.5 23 Z" fill="${ACIER}"/><path d="M25 25 C 28 20 30 14 29 6 L 25.5 6 C 25.5 13 24.5 18 22.5 23 Z" fill="${ACIER_F}"/><path d="M20.5 9 H 23 M20.3 12 H 23 M25 9 H 27.5 M25 12 H 27.7" stroke="#4f5a62" stroke-width="0.8"/><circle cx="24" cy="25" r="2.8" fill="#4f5a62"/>`),
  marteau: svg(`<path d="M24 16 L 24 44" stroke="${BOIS}" stroke-width="5" stroke-linecap="round"/><rect x="12" y="8" width="24" height="9" rx="1.5" fill="${ACIER_F}"/><path d="M36 8 L 42 10 L 42 15 L 36 17 Z" fill="${ACIER}"/>`),
  bougie: svg(`<rect x="20" y="4" width="8" height="6" rx="1" fill="${ACIER}"/><path d="M19 10 H29 L 30 22 H18 Z" fill="#f4f2ec" stroke="#b8b8ae"/><path d="M19 13 H29 M19 16 H29 M19 19 H29" stroke="#d8d8d0"/><path d="M16 22 H32 L 30 28 H18 Z" fill="${ACIER_F}"/><rect x="20" y="28" width="8" height="10" fill="${ACIER}"/><path d="M20 30 L28 31 M20 33 L28 34 M20 36 L 28 37" stroke="${ACIER_F}"/><path d="M24 38 V 43 H 27" stroke="${ACIER_F}" stroke-width="1.6" fill="none"/>`),
  jerrican: svg(`<path d="M12 12 L 34 12 L 38 16 L 38 42 L 12 42 Z" fill="${ROUGE}"/><path d="M18 6 H 28 V 12 H 18 Z" fill="#a8241f"/><rect x="34" y="7" width="5" height="6" fill="#3a3a3a"/><path d="M16 18 L 34 38 M34 18 L 16 38" stroke="#a8241f" stroke-width="2"/><text x="25" y="31" text-anchor="middle" font-size="5" font-weight="700" font-family="Arial" fill="#fff">2T</text>`),
  lime_ronde: svg(`<path d="M8 40 L 20 28" stroke="${BOIS}" stroke-width="6" stroke-linecap="round"/><path d="M20 28 L 40 8" stroke="${ACIER_F}" stroke-width="3" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${22 + i * 3} ${24 - i * 3} l 2 2" stroke="${ACIER}" stroke-width="1"/>`).join('')}`),
  burette: svg(`<path d="M6 42 C 6 26 30 26 30 42 Z" fill="#c9932b"/><rect x="6" y="40" width="24" height="4" rx="1" fill="#a87a22"/><rect x="15" y="24" width="6" height="5" fill="#a87a22"/><path d="M19 25 L 42 6" stroke="${ACIER_F}" stroke-width="2.2" stroke-linecap="round"/><path d="M28 32 C 36 30 38 36 31 40" stroke="#a87a22" stroke-width="2.4" fill="none"/>`),
  // ——— MP3 : le chantier ———
  pelle: svg(`<path d="M24 4 V 30" stroke="${BOIS}" stroke-width="3.5" stroke-linecap="round"/><path d="M19 4 H 29" stroke="${BOIS}" stroke-width="3.5" stroke-linecap="round"/><path d="M16 30 H 32 L 31 40 C 28 46 20 46 17 40 Z" fill="${ACIER}"/>`),
  beche: svg(`<path d="M24 4 V 28" stroke="${BOIS}" stroke-width="3.5"/><path d="M18 5 H 30" stroke="${BOIS}" stroke-width="3.5" stroke-linecap="round"/><path d="M17 28 H 31 V 44 H 17 Z" fill="${ACIER}"/><path d="M17 31 H 31" stroke="${ACIER_F}"/>`),
  pioche: svg(`<path d="M22 14 L 30 44" stroke="${BOIS}" stroke-width="4" stroke-linecap="round"/><path d="M4 18 C 12 10 24 8 30 10 C 36 8 42 10 44 14 C 38 13 34 14 30 15 C 22 14 12 15 4 18 Z" fill="${ACIER_F}"/>`),
  rateau: svg(`<path d="M24 4 V 34" stroke="${BOIS}" stroke-width="3"/><path d="M10 34 H 38" stroke="${ACIER_F}" stroke-width="3" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${11 + i * 4.3} 34 V 42" stroke="${ACIER_F}" stroke-width="1.8"/>`).join('')}`),
  brouette: svg(`<path d="M6 18 L 34 18 L 30 32 L 12 32 Z" fill="#3a6f9a"/><path d="M12 32 L 32 32 L 44 24" stroke="#3a3a3a" stroke-width="2.4" fill="none"/><circle cx="14" cy="38" r="6" fill="#3a3a3a"/><circle cx="14" cy="38" r="2" fill="#aaa"/><path d="M26 32 L 30 42" stroke="#3a3a3a" stroke-width="2"/>`),
  niveau: svg(`<rect x="4" y="18" width="40" height="12" rx="2" fill="${JAUNE}" stroke="#c99a2b"/><rect x="18" y="20" width="12" height="8" rx="4" fill="#bfe8a8" stroke="#5f8a40"/><circle cx="24" cy="24" r="2.2" fill="#fff"/><path d="M21 20 V28 M27 20 V28" stroke="#5f8a40" stroke-width="0.8"/>`),
  cordeau: svg(`<path d="M8 10 L 10 42" stroke="${BOIS}" stroke-width="3" stroke-linecap="round"/><path d="M38 10 L 40 42" stroke="${BOIS}" stroke-width="3" stroke-linecap="round"/><path d="M9 16 L 39 16" stroke="#e8742c" stroke-width="1.2"/><rect x="2" y="20" width="12" height="9" rx="2" fill="${JAUNE}"/><circle cx="8" cy="24.5" r="2.4" fill="#e8742c"/>`),
  cone: svg(`<path d="M24 4 L 36 40 H 12 Z" fill="#e8742c"/><path d="M19 18 H 29 L 31 25 H 17 Z" fill="#fff"/><rect x="8" y="40" width="32" height="5" rx="1" fill="#3a3a3a"/>`),
  masse: svg(`<path d="M24 14 V 44" stroke="${BOIS}" stroke-width="5" stroke-linecap="round"/><rect x="10" y="6" width="28" height="12" rx="2" fill="${ACIER_F}"/><path d="M10 9 H 38" stroke="${ACIER}" stroke-width="1.5"/>`),
  // ——— MP4 : la serre ———
  pot: svg(`<path d="M12 18 H 36 L 32 42 H 16 Z" fill="${TERRE}"/><rect x="10" y="14" width="28" height="6" rx="1" fill="#b55f30"/><path d="M24 14 C 24 8 20 4 15 5 C 17 9 20 11 24 12 C 26 7 31 4 35 6 C 33 10 29 12 24 13" fill="${VERT}"/>`),
  plateau_semis: svg(`<path d="M4 20 L 44 20 L 40 36 L 8 36 Z" fill="#3a3a3a"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${9 + k * 6.4}" y="23" width="5" height="10" rx="1" fill="#6a4a30"/><path d="M${11.5 + k * 6.4} 23 C ${10 + k * 6.4} 18 ${12 + k * 6.4} 16 ${13 + k * 6.4} 17 M${11.5 + k * 6.4} 22 C ${13 + k * 6.4} 18 ${15 + k * 6.4} 18 ${15 + k * 6.4} 19" stroke="${VERT}" stroke-width="1.6" fill="none"/>`).join('')}`),
  arrosoir: svg(`<path d="M10 20 L 32 20 L 34 42 L 8 42 Z" fill="#5fa04a"/><path d="M32 26 L 44 14" stroke="#5fa04a" stroke-width="4" stroke-linecap="round"/><path d="M42 11 L 46 15" stroke="#3f7a32" stroke-width="3"/><path d="M10 24 C 2 24 2 36 9 36" stroke="#3f7a32" stroke-width="3" fill="none"/>`),
  pulverisateur: svg(`<path d="M16 18 H 32 V 42 C 32 44 16 44 16 42 Z" fill="#8fc1de" stroke="#3a6f9a"/><rect x="20" y="10" width="8" height="8" fill="#3a3a3a"/><path d="M28 12 L 38 12 L 38 15 L 28 15" fill="#3a3a3a"/><path d="M27 16 L 32 22" stroke="#3a3a3a" stroke-width="2"/><path d="M40 11 l 4 -2 M40 13.5 l 5 0 M40 16 l 4 2" stroke="#8fc1de" stroke-width="1.2"/>`),
  transplantoir: svg(`<path d="M8 40 L 20 28" stroke="${BOIS}" stroke-width="6" stroke-linecap="round"/><path d="M19 29 C 22 20 32 10 42 6 C 40 16 30 26 21 31 Z" fill="${ACIER}"/><path d="M21 30 L 38 10" stroke="${ACIER_F}" stroke-width="1"/>`),
  secateur: svg(`<path d="M22 26 L 10 44" stroke="${ROUGE}" stroke-width="5" stroke-linecap="round"/><path d="M26 26 L 34 44" stroke="#a8241f" stroke-width="5" stroke-linecap="round"/><path d="M22 28 C 16 18 20 6 28 4 C 30 12 28 20 26 28 Z" fill="${ACIER}"/><path d="M26 28 C 32 20 34 12 31 7 C 27 12 24 20 23 28 Z" fill="${ACIER_F}"/><circle cx="24.5" cy="27" r="2.4" fill="#3a3a3a"/>`),
  etiquette: svg(`<path d="M20 4 H 28 V 34 L 24 42 L 20 34 Z" fill="#f4f2ec" stroke="#b8b8ae"/><path d="M22 10 H 26 M22 14 H 26 M22 18 H 25" stroke="#5f8a40" stroke-width="1.2"/>`),
  terreau: svg(`<path d="M10 10 H 38 L 40 42 H 8 Z" fill="#5e7a3a"/><path d="M10 10 L 14 6 H 34 L 38 10" fill="#4a6230"/><rect x="14" y="18" width="20" height="12" rx="2" fill="#f4f2ec"/><text x="24" y="26" text-anchor="middle" font-size="5" font-weight="700" font-family="Arial" fill="#5e4026">TERREAU</text>`),
  plant: svg(`<path d="M14 30 H 34 L 31 44 H 17 Z" fill="#3a3a3a"/><rect x="12" y="27" width="24" height="4" fill="#2b2b2b"/><path d="M24 28 V 14" stroke="${VERT}" stroke-width="2"/><path d="M24 20 C 18 20 14 15 14 10 C 20 10 24 14 24 20 M24 16 C 30 16 34 11 34 6 C 28 6 24 10 24 16" fill="${VERT}"/>`),
  // ——— Secrétariat et terrain de pétanque ———
  dossier: svg(`<path d="M6 14 H 20 L 23 18 H 42 V 40 H 6 Z" fill="#e8b84a"/><path d="M6 20 H 42 V 40 H 6 Z" fill="#f2c860"/>`),
  enveloppe: svg(`<rect x="6" y="12" width="36" height="24" rx="2" fill="#fff" stroke="#8a8a80" stroke-width="1.5"/><path d="M6 13 L 24 27 L 42 13" stroke="#8a8a80" stroke-width="1.5" fill="none"/>`),
  trombone: svg(`<path d="M18 40 V 12 C 18 6 30 6 30 12 V 34 C 30 38 24 38 24 34 V 16" stroke="${ACIER_F}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
  boules: svg(`<circle cx="16" cy="30" r="9" fill="${ACIER}"/><path d="M9 26 C 14 30 18 30 23 26 M9 34 C 14 30 18 30 23 34" stroke="${ACIER_F}" stroke-width="1"/><circle cx="33" cy="32" r="9" fill="${ACIER_F}"/><circle cx="27" cy="16" r="3" fill="#e8b84a"/>`),
};

const THEMES = {
  entreprise: ['devis', 'classeur', 'calculatrice', 'agenda', 'plan_jardin', 'telephone', 'facture', 'tampon'],
  atelier: ['cle_plate', 'cle_molette', 'tournevis', 'pince', 'marteau', 'bougie', 'jerrican', 'lime_ronde', 'burette'],
  chantier: ['pelle', 'beche', 'pioche', 'rateau', 'brouette', 'niveau', 'cordeau', 'cone', 'masse'],
  serre: ['pot', 'plateau_semis', 'arrosoir', 'pulverisateur', 'transplantoir', 'secateur', 'etiquette', 'terreau', 'plant'],
  hangar: ['secateur', 'rateau', 'brouette', 'arrosoir', 'beche', 'pulverisateur'],   // MP4, le hangar de l'entretien du jardin
  secretariat: ['dossier', 'enveloppe', 'tampon', 'trombone', 'classeur', 'agenda'],
  petanque: ['boules'],
};

// Les deux bordures (gauche et droite) d'un bâtiment, selon son style. Décor seulement (cachées aux lecteurs d'écran).
export function bordures(style) {
  const liste = THEMES[style];
  if (!liste) return '';
  // Une bande épaisse (3 outils de large), « en vrac » : chaque outil est un peu décalé et tourné, sans se chevaucher
  // au point de ne plus être lisible (une case de grille chacun, 14 rangées).
  const colonne = decale => Array.from({ length: 14 * 3 }, (_, i) => {
    const cle = liste[(i * 7 + decale) % liste.length];
    const s = Math.sin((i + 1) * 12.9898 + decale * 78.233) * 43758.5453, g = s - Math.floor(s);
    const tourne = Math.round(g * 70 - 35), dx = Math.round((g - 0.5) * 16), dy = Math.round(((g * 7) % 1 - 0.5) * 14);
    const taille = 0.85 + ((g * 13) % 1) * 0.35;
    return `<span class="outil" style="transform: translate(${dx}px, ${dy}px) rotate(${tourne}deg) scale(${taille.toFixed(2)})">${OUTILS[cle]}</span>`;
  }).join('');
  return `<div class="bordure-batiment gauche" aria-hidden="true">${colonne(0)}</div><div class="bordure-batiment droite" aria-hidden="true">${colonne(Math.ceil(liste.length / 2))}</div>`;
}
