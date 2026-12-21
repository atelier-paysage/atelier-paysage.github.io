// COPIE de l'Atelier (app/shared/pictos/details.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 — Pictogrammes « maison » : les DÉTAILS des schémas simplifiés (demande de la séance Éditeur, 21/12/2026).
// Une partie d'un objet, montrée par le repère commun de la base : un cercle rouge en pointillé (comme collet, bourgeon).
import { C, S, SF, T, p } from './commun.js';
import { OUTILS } from './outils.js';
const { V, VF, VC, BOIS, BOISC, TERRE, TERREC, TERREF, ACIER, ACIERF, ROUGE, GRIS, BLANC, ORANGE } = C;
const repere = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ROUGE}" stroke-width="3.5" stroke-dasharray="5 4"/>`;
const tige = `<path d="M48 88V8" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M48 88V8" stroke="${VF}" stroke-width="5" stroke-linecap="round"/>`;
const noeuds = [62, 30].map(y => `<path d="M42 ${y}h12" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`).join('');
const feuilleD = (y) => `<path d="M50 ${y}c8-2 12-6 16-10" fill="none" stroke="${VF}" stroke-width="3.5" stroke-linecap="round"/><path d="M64 ${y - 10}c6-10 18-12 24-8-4 10-16 14-24 8z" fill="${V}" ${S}/>`;
const feuilleG = (y) => `<path d="M46 ${y}c-8-2-12-6-16-10" fill="none" stroke="${VF}" stroke-width="3.5" stroke-linecap="round"/><path d="M32 ${y - 10}c-6-10-18-12-24-8 4 10 16 14 24 8z" fill="${V}" ${S}/>`;

// Coupe d'un dallage, du haut vers le bas : dalles et joints, lit de pose, fondation, géotextile, sol support.
const COUCHES = [
  [14, 16, '#cfc6b8'],     // dalles
  [30, 10, '#e9d9a8'],     // lit de pose (sable)
  [40, 18, '#a89f94'],     // couche de fondation (grave)
  [58, 4, '#ffffff'],      // géotextile
  [62, 24, TERRE],         // sol support
];
function coupe(choisie) {
  let s = '';
  COUCHES.forEach(([y, h, c], i) => {
    if (i === 0) s += [10, 30, 50, 70].map(x => `<rect x="${x}" y="${y}" width="17" height="${h}" fill="${c}" ${SF}/>`).join('');
    if (i === 0) s += [27, 47, 67].map(x => `<rect x="${x}" y="${y + 1}" width="3" height="${h - 1}" fill="#e9d9a8"/>`).join('');
    else if (i === 3) s += `<path d="M10 ${y + 2}h76" stroke="${T}" stroke-width="2"/><path d="M10 ${y + 2}h76" stroke="${BLANC}" stroke-width="3" stroke-dasharray="6 3"/>`;
    else s += `<rect x="10" y="${y}" width="76" height="${h}" fill="${c}" ${SF}/>`;
  });
  s += `<circle cx="26" cy="46" r="2.5" fill="#7a7068"/><circle cx="58" cy="50" r="3" fill="#7a7068"/><circle cx="72" cy="44" r="2" fill="#7a7068"/>`;
  if (choisie === 'joint') s += repere(48.5, 22, 9);
  else {
    const [y, h] = COUCHES[choisie];
    s += `<rect x="6" y="${y - 3}" width="84" height="${h + 6}" rx="4" fill="none" stroke="${ROUGE}" stroke-width="3.5" stroke-dasharray="5 4"/>`;
  }
  return s;
}

export const DETAILS = {
  petiole: p('vegetal', 'Pétiole', 'petiole*|queue de la feuille',
    `<path d="M20 84C30 70 40 60 50 54" fill="none" stroke="${VF}" stroke-width="5" stroke-linecap="round"/><path d="M48 56C46 30 64 12 86 10c2 26-14 46-38 46z" fill="${V}" ${S}/><path d="M50 54c10-12 20-26 32-40" fill="none" stroke="${VC}" stroke-width="3" stroke-linecap="round"/>${repere(34, 68, 13)}`),
  noeud: p('vegetal', 'Nœud', 'noeud*|nœud*',
    `${tige}${noeuds}${feuilleD(62)}${feuilleG(30)}${repere(48, 62, 12)}`),
  entre_noeud: p('vegetal', 'Entre-nœud', 'entre-noeud*|entre-nœud*|entrenoeud*|entre noeud*',
    `${tige}${noeuds}${feuilleD(62)}${feuilleG(30)}<path d="M64 34v24M60 34h8M60 58h8" fill="none" stroke="${ROUGE}" stroke-width="3.5" stroke-linecap="round"/>`),
  stipule: p('vegetal', 'Stipule', 'stipule*',
    `${tige}<path d="M48 52c10-4 18-14 22-26" fill="none" stroke="${VF}" stroke-width="3.5" stroke-linecap="round"/><path d="M68 28c2-12 12-18 20-16-2 10-10 18-20 16z" fill="${V}" ${S}/><path d="M50 54c4 2 8 2 12-2-4-4-8-4-12 2zM46 54c-4 2-8 2-12-2 4-4 8-4 12 2z" fill="${VC}" ${S}/>${repere(48, 54, 15)}`),
  joint: p('chantier', 'Joint', 'joint*|jointoiement|jointoyer',
    coupe('joint')),
  lit_pose: p('chantier', 'Lit de pose', 'lit de pose|lit de sable|sable de pose',
    coupe(1)),
  fondation: p('chantier', 'Couche de fondation', 'fondation*|couche de fondation|couche de forme|grave*|tout-venant',
    coupe(2)),
  geotextile: p('chantier', 'Géotextile', 'geotextile*|feutre|film anti-contaminant',
    coupe(3)),
  sol_support: p('chantier', 'Sol support', 'sol support|fond de forme|terrain naturel|plateforme',
    coupe(4)),
  ressort: p('outil', 'Ressort', 'ressort*',
    `<g transform="translate(6 0) scale(.9)">${OUTILS.secateur.corps}</g><path d="M42 62c6-2 10 2 16 0M42 68c6-2 10 2 16 0M42 74c6-2 10 2 16 0" fill="none" stroke="${ACIERF}" stroke-width="3" stroke-linecap="round"/>${repere(50, 68, 13)}`),
  poignees: p('outil', 'Poignées', 'poignee*',
    `<g transform="translate(6 0) scale(.9)">${OUTILS.secateur.corps}</g><ellipse cx="30" cy="68" rx="12" ry="20" transform="rotate(30 30 68)" fill="none" stroke="${ROUGE}" stroke-width="3.5" stroke-dasharray="5 4"/><ellipse cx="66" cy="68" rx="12" ry="20" transform="rotate(-30 66 68)" fill="none" stroke="${ROUGE}" stroke-width="3.5" stroke-dasharray="5 4"/>`),
  cote: p('outil', 'Distance à respecter', 'cote|cotes|5 mm au-dessus|5 mm au dessus|mm au-dessus*|mm au dessus*|millimetre*|centimetre*|mm|cm|espacement*|distance de plantation',
    `<path d="M30 88V14" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M30 88V14" stroke="${BOIS}" stroke-width="5" stroke-linecap="round"/><path d="M32 54c8-8 18-8 22-2-8 8-16 8-22 2z" fill="${BOISC}" ${S}/><path d="M18 40l24-8" stroke="${ROUGE}" stroke-width="3" stroke-dasharray="4 3"/><path d="M64 34v18M58 34h12M58 52h12" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/><text x="78" y="48" font-family="Segoe UI, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="${T}">mm</text>`),
};
