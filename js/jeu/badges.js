// Les badges de réussite (demande d'Anthony, 23/11/2026) : des familles de badges PROGRESSIFS, du bronze au diamant.
// Chaque famille compte une chose (espèces différentes plantées, parties de cours lues, exercices faits…) ; à chaque
// palier, le badge monte d'un cran. Tout est recalculé depuis le journal : un badge gagné ne se perd jamais
// (on compte ce qui a été fait, pas ce qui reste aujourd'hui dans le jardin).
import * as D from '../donnees.js';
import { estVegetal } from './regles.js';
import { champions } from '../jeux/elo.js';
import { partiesDeLaClasse } from '../jeux/classement-commun.js';

export const NIVEAUX = [
  { cle: 'bronze', nom: 'Bronze', couleur: '#c07a3e', clair: '#f0c99e' },
  { cle: 'argent', nom: 'Argent', couleur: '#9aa3ad', clair: '#e9edf1' },
  { cle: 'or', nom: 'Or', couleur: '#d9a514', clair: '#fbe7a1' },
  { cle: 'platine', nom: 'Platine', couleur: '#4fa79b', clair: '#c9efe9' },
  { cle: 'diamant', nom: 'Diamant', couleur: '#5b8fe0', clair: '#e3f1ff' },
];

const pct = a => (a.max ? Math.round((a.score / a.max) * 100) : 0);
const jour = a => String(a.date).slice(0, 10);

// Les familles : icône, nom, ce qu'on compte, et les 5 paliers (bronze → diamant).
export const FAMILLES = [
  { cle: 'botaniste', icone: '🌸', nom: 'Botaniste', quoi: 'espèces différentes plantées', paliers: [1, 5, 10, 20, 35],
    compter: ({ actions }) => new Set(actions.filter(a => a.type === 'plantation' && estVegetal(a.espece)).map(a => a.espece.replace(/_souple$/, ''))).size },
  { cle: 'forestier', icone: '🌲', nom: 'Forestier', quoi: 'végétaux plantés', paliers: [1, 10, 25, 50, 100],
    compter: ({ actions }) => actions.filter(a => a.type === 'plantation' && estVegetal(a.espece)).length },
  { cle: 'lecteur', icone: '📖', nom: 'Lecteur', quoi: 'parties de cours lues', paliers: [1, 10, 25, 50, 100],
    compter: ({ actions }) => new Set(actions.filter(a => a.type === 'lecture').map(a => `${a.cours}#${a.partie}`)).size },
  { cle: 'diplome', icone: '🎓', nom: 'Cours terminés', quoi: 'cours lus jusqu’au bout', paliers: [1, 3, 6, 10, 15],
    compter: ({ actions, cours }) => cours.filter(c => (c.parties?.length ?? 0) > 0 && c.parties.every((p, n) => actions.some(a => a.type === 'lecture' && a.cours === c.id && a.partie === n))).length },
  { cle: 'travailleur', icone: '✏️', nom: 'Travailleur', quoi: 'exercices faits', paliers: [1, 10, 50, 150, 300],
    compter: ({ actions }) => actions.filter(a => a.type === 'exercice').length },
  { cle: 'perfection', icone: '💯', nom: 'Sans faute', quoi: 'exercices réussis à 100 %', paliers: [1, 5, 20, 50, 100],
    compter: ({ actions }) => new Set(actions.filter(a => a.type === 'exercice' && pct(a) === 100).map(a => a.exercice)).size },
  { cle: 'memoire', icone: '🗃️', nom: 'Mémoire d’éléphant', quoi: 'cartes arrivées dans la boîte 5', paliers: [1, 10, 30, 75, 150],
    compter: ({ actions }) => new Set(actions.filter(a => a.type === 'leitner' && a.boite === 5).map(a => a.carte)).size },
  { cle: 'regulier', icone: '📅', nom: 'Assidu', quoi: 'jours où tu as travaillé', paliers: [1, 5, 15, 30, 60],
    compter: ({ actions }) => new Set(actions.filter(a => ['lecture', 'exercice', 'leitner', 'entrainement-evaluation', 'evaluation'].includes(a.type)).map(jour)).size },
  { cle: 'revision', icone: '🔁', nom: 'Réviseur', quoi: 'séances de révision faites', paliers: [1, 5, 15, 30, 60],
    compter: ({ actions }) => new Set(actions.filter(a => a.type === 'leitner-seance').map(jour)).size },
  { cle: 'evaluation', icone: '📝', nom: 'Prêt pour l’évaluation', quoi: 'évaluations d’entraînement faites', paliers: [1, 3, 6, 10, 20],
    compter: ({ actions }) => actions.filter(a => a.type === 'entrainement-evaluation').length },
  { cle: 'joueur', icone: '🎯', nom: 'Joueur', quoi: 'parties jouées au terrain de pétanque', paliers: [1, 5, 15, 40, 100],
    compter: ({ parties, coop }) => parties.length + coop.length },
  { cle: 'equipe', icone: '🤝', nom: 'Esprit d’équipe', quoi: 'parties gagnées en coopération', paliers: [1, 3, 10, 25, 50],
    compter: ({ coop }) => coop.filter(p => p.gagne).length },
  // Idée 193 (09/12/2026, demandes d'Anthony) : le premier du TOURNOI DU MOIS (2 semaines jusqu'au 13/12/2026) (tous les modules, terrain de
  // pétanque). Une victoire par tournoi terminé ; dessin à part : un podium (voir medaille()).
  { cle: 'champion', icone: '🏆', dessin: 'podium', nom: 'Champion du tournoi', quoi: 'tournois du mois gagnés au terrain de pétanque', paliers: [1, 2, 4, 6, 10],
    compter: ({ titres }) => titres },
];

// Combien de fois l'élève a fini premier d'un tournoi du mois (parties de toute la classe, gardées 1 minute).
let memoChampions = null;
async function titresDe(code) {
  if (!memoChampions || Date.now() - memoChampions.le > 60000) {
    const codes = ((await D.classe()).eleves ?? []).map(e => e.code);
    const { parties } = await partiesDeLaClasse(codes).catch(() => ({ parties: D.toutesLesParties() }));
    memoChampions = { le: Date.now(), liste: champions(codes, parties) };
  }
  return memoChampions.liste.filter(c => c.codes.includes(code)).length;
}

// Le niveau atteint pour un nombre : -1 (pas encore), 0 (bronze) … 4 (diamant), et le prochain palier.
export function niveauPour(famille, n) {
  let niveau = -1;
  famille.paliers.forEach((p, i) => { if (n >= p) niveau = i; });
  const prochain = famille.paliers[niveau + 1] ?? null;
  return { niveau, prochain, n };
}

// Tous les badges d'un élève.
export async function badgesDe(code) {
  const actions = D.actionsDe(code);
  const cours = await D.tousLesCours();
  const parties = D.partiesDe(code);
  const contexte = { actions, cours, parties, coop: D.partiesCoopDe(code), titres: await titresDe(code).catch(() => 0) };
  return FAMILLES.map(f => ({ ...f, ...niveauPour(f, f.compter(contexte)) }));
}

// Les badges nouvellement gagnés depuis la dernière visite (pour l'annoncer une seule fois).
const cleVus = code => `site.badges.vus.${code}`;
export function nouveauxBadges(code, badges) {
  let vus = {};
  try { vus = JSON.parse(localStorage.getItem(cleVus(code))) ?? {}; } catch { /* rien */ }
  const nouveaux = badges.filter(b => b.niveau >= 0 && b.niveau > (vus[b.cle] ?? -1));
  if (nouveaux.length) {
    for (const b of badges) vus[b.cle] = Math.max(vus[b.cle] ?? -1, b.niveau);
    try { localStorage.setItem(cleVus(code), JSON.stringify(vus)); } catch { /* rien */ }
  }
  return nouveaux;
}

// Le dessin d'une médaille (SVG) : couleur du niveau, icône au centre, facettes pour le diamant.
export function medaille(badge, taille = 72) {
  const n = badge.niveau;
  const niv = NIVEAUX[Math.max(0, n)];
  const gris = n < 0;
  const c = gris ? '#cfcac0' : niv.couleur, cl = gris ? '#eeebe4' : niv.clair;
  const etoiles = gris ? '' : Array.from({ length: n + 1 }, (_, i) => `<path transform="translate(${50 - n * 7 + i * 14} 92) scale(.55)" d="M0 -8 L2.4 -2.5 L8 -2.5 L3.5 1 L5 7 L0 3.6 L-5 7 L-3.5 1 L-8 -2.5 L-2.4 -2.5 Z" fill="${c}" stroke="#fff" stroke-width="1.2"/>`).join('');
  const facettes = n === 4 ? '<path d="M50 14 L70 30 L50 86 L30 30 Z" fill="#fff" opacity=".22"/><path d="M30 30 L70 30" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>' : '';
  return `<svg class="medaille${gris ? ' grise' : ''}" viewBox="0 0 100 104" width="${taille}" height="${taille}" role="img" aria-label="${badge.nom}${gris ? ' (pas encore)' : ` niveau ${niv.nom}`}">
    <path d="M30 4 L42 30 L50 26 L58 30 L70 4 Z" fill="${gris ? '#d9d4ca' : '#3f6b35'}" opacity=".85"/>
    <circle cx="50" cy="54" r="34" fill="${c}"/><circle cx="50" cy="54" r="27" fill="${cl}"/>
    ${facettes}
    ${badge.dessin === 'podium' ? podium(gris ? '#b9b3a8' : c) : `<text x="50" y="64" text-anchor="middle" font-size="28" ${gris ? 'opacity=".45"' : ''}>${badge.icone}</text>`}${etoiles}</svg>`;
}

// Le PODIUM du badge « Champion de la semaine » : 3 marches (2 – 1 – 3), une étoile au-dessus de la plus haute.
function podium(c) {
  return `<g aria-hidden="true">
    <path d="M50 30 L52.6 35.4 L58.5 36 L54 40 L55.4 45.8 L50 42.8 L44.6 45.8 L46 40 L41.5 36 L47.4 35.4 Z" fill="${c}" stroke="#fff" stroke-width="1"/>
    <rect x="40" y="48" width="20" height="22" rx="1.5" fill="${c}"/>
    <rect x="25" y="56" width="15" height="14" rx="1.5" fill="${c}" opacity=".8"/>
    <rect x="60" y="61" width="15" height="9" rx="1.5" fill="${c}" opacity=".65"/>
    <text x="50" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">1</text>
    <text x="32.5" y="67" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">2</text>
    <text x="67.5" y="68.5" text-anchor="middle" font-size="7" font-weight="700" fill="#fff">3</text>
    <rect x="22" y="70" width="56" height="2.5" rx="1" fill="${c}"/></g>`;
}
