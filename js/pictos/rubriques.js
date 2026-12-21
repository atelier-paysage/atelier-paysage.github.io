// COPIE de l'Atelier (app/shared/pictos/rubriques.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 — Logos des RUBRIQUES de la fiche de synthèse (même style que la base, tuile verte « rubrique »).
// Les encadrés du cours gardent les pictogrammes du modèle Word d'Anthony (index.js) : ceux-ci ne les remplacent pas.
import { C, S, SF, T, p } from './commun.js';
const { V, VF, VC, ROUGE, ORANGE, JAUNE, BLEU, BLEUC, BLANC, GRIS, ACIER, PEAU } = C;

export const RUBRIQUES = {
  r_essentiel: p('rubrique', 'L’essentiel', '',
    `<path d="M48 12l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="${JAUNE}" ${S}/><path d="M48 30l4 9 9 1" fill="none" stroke="${BLANC}" stroke-width="3.5" stroke-linecap="round"/>`),
  r_capacites: p('rubrique', 'Ce que je sais faire', '',
    `<path d="M22 76V46c0-4 7-4 7 0V26c0-4 7-4 7 0v-6c0-4 7-4 7 0v6c0-4 7-4 7 0v28l8-8c3-3 9 1 6 5L46 76z" fill="${PEAU}" ${S}/><circle cx="70" cy="66" r="15" fill="${V}" ${S}/><path d="M62 66l6 6 10-11" fill="none" stroke="${BLANC}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  r_mots: p('rubrique', 'Les mots à retenir', '',
    `<path d="M48 26c-10-8-24-10-36-6v54c12-4 26-2 36 6 10-8 24-10 36-6V20c-12-4-26-2-36 6z" fill="${BLANC}" ${S}/><path d="M48 26v54" ${S}/><text x="30" y="56" font-family="Segoe UI, sans-serif" font-size="22" font-weight="700" text-anchor="middle" fill="${VF}">A</text><path d="M56 38h20M56 48h20M56 58h14" stroke="${GRIS}" stroke-width="3" stroke-linecap="round"/>`),
  r_encadre: p('rubrique', 'À ne pas oublier', '',
    `<rect x="14" y="18" width="68" height="60" rx="8" fill="${BLANC}" ${S}/><path d="M14 18h68v14H14z" fill="${ORANGE}" ${S}/><path d="M24 46h48M24 58h48M24 68h30" stroke="${GRIS}" stroke-width="3.5" stroke-linecap="round"/><circle cx="72" cy="25" r="3" fill="${BLANC}"/>`),
  r_tableau: p('rubrique', 'Le tableau', '',
    `<rect x="12" y="20" width="72" height="56" rx="5" fill="${BLANC}" ${S}/><path d="M12 20h72v14H12z" fill="${V}" ${S}/><path d="M12 48h72M12 62h72M36 20v56M60 20v56" ${SF}/>`),
  r_erreurs: p('rubrique', 'Les erreurs à éviter', '',
    `<circle cx="32" cy="48" r="20" fill="${ROUGE}" ${S}/><path d="M24 40l16 16M40 40L24 56" stroke="${BLANC}" stroke-width="6" stroke-linecap="round"/><circle cx="64" cy="48" r="20" fill="${V}" ${S}/><path d="M55 48l7 7 11-13" fill="none" stroke="${BLANC}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  r_test: p('rubrique', 'Je me teste', '',
    `<rect x="18" y="14" width="52" height="68" rx="6" fill="${BLANC}" ${S}/><path d="M34 10h20v10H34z" fill="${ACIER}" ${S}/>${[34, 50, 66].map((y, i) => `<rect x="26" y="${y - 5}" width="10" height="10" rx="2" fill="${i < 2 ? V : BLANC}" ${SF}/><path d="M42 ${y}h20" stroke="${GRIS}" stroke-width="3" stroke-linecap="round"/>`).join('')}<path d="M72 48l10 10-20 20-12 3 3-12z" fill="${JAUNE}" ${S}/>`),
  r_revoir: p('rubrique', 'Revoir le passage', '',
    `<path d="M20 24h40a14 14 0 0 1 14 14v22" fill="none" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M20 24h40a14 14 0 0 1 14 14v22" fill="none" stroke="${BLEU}" stroke-width="5" stroke-linecap="round"/><path d="M62 56l12 16 12-16z" fill="${BLEU}" ${S}/><rect x="14" y="44" width="40" height="36" rx="4" fill="${BLANC}" ${S}/><path d="M22 54h24M22 62h24M22 70h16" stroke="${GRIS}" stroke-width="3" stroke-linecap="round"/>`),
  r_ecouter: p('rubrique', 'Écouter', '',
    `<path d="M16 38h14l20-16v52L30 58H16z" fill="${BLEU}" ${S}/><path d="M60 36c6 6 6 18 0 24M68 28c12 10 12 30 0 40" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`),
  r_temps: p('rubrique', 'Temps de lecture', '',
    `<circle cx="48" cy="50" r="30" fill="${BLANC}" ${S}/><path d="M48 50V32M48 50l12 8" ${S} stroke-width="4"/><path d="M42 12h12M48 12v8" ${S} stroke-width="4"/><circle cx="48" cy="50" r="3.5" fill="${T}"/>`),
};

// La rubrique de la fiche → l'identifiant de son logo.
export const LOGO_RUBRIQUE = {
  essentiel: 'r_essentiel', capacite: 'r_capacites', mot: 'r_mots', encadre: 'r_encadre',
  tableau: 'r_tableau', erreur: 'r_erreurs', test: 'r_test', revoir: 'r_revoir', ecouter: 'r_ecouter', temps: 'r_temps',
};
