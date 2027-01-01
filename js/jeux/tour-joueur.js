// À QUI LE TOUR ? Règle de base de tous les jeux à plusieurs (demande d'Anthony, 13/12/2026), reprise du Memory (idée 202) :
//   - chaque joueur a SA couleur (la même partout : pastille, pion, cadre) ;
//   - tout le tour de l'écran de jeu prend la couleur du joueur du tour, et pulse doucement ;
//   - une étiquette en haut : « 🎯 À toi de jouer ! » avec le nom (même ordinateur : le nom de celui qui joue ;
//     chacun sur son ordinateur : « À toi » sur le sien, « ⏳ Attends ton tour · X joue » sur les autres) ;
//   - les pastilles des joueurs (scores) prennent leur couleur, celle du joueur du tour est pleine ;
//   - quand le joueur change sur UN MÊME ordinateur : « Au tour de X » en grand, un court instant (un clic le ferme),
//     pour se passer l'ordinateur.
//   - tout le TERRAIN DE JEU s'habille aux couleurs du joueur du tour (demande d'Anthony, 13/12/2026) : un modèle par
//     couleur (fond en dégradé, cartes nuancées, bordures, boutons), calculé à partir de sa couleur ; version jour et nuit.
// Seul : rien de tout cela. Le mode calme garde les couleurs mais coupe les mouvements.
import { h } from '../dom.js';
import { son } from './sons-jeux.js';
import { modeNuit } from '../affichage.js';

export const COULEURS_JOUEURS = ['#e63946', '#1d4ed8', '#f59e0b', '#059669', '#7c3aed', '#db2777', '#0891b2', '#65a30d'];
// Les noms des modèles (pour l'aperçu des propositions) : un par couleur de joueur.
export const NOMS_MODELES = ['Coquelicot', 'Bleuet', 'Tournesol', 'Sapin', 'Lavande', 'Pivoine', 'Lagon', 'Pousse'];
export const couleurJoueur = i => COULEURS_JOUEURS[((i % COULEURS_JOUEURS.length) + COULEURS_JOUEURS.length) % COULEURS_JOUEURS.length];

// Le modèle d'une couleur : les couleurs du site (variables CSS) redéfinies pour le terrain de jeu.
export function modele(hex, nuit = modeNuit()) {
  const [t, sat] = teinte(hex), sx = f => `${Math.round(Math.min(sat, 90) * f)}%`;
  const c = (f, l) => `hsl(${t} ${sx(f)} ${l}%)`;
  return nuit ? {
    '--t-fond1': c(.35, 12), '--t-fond2': c(.45, 19), '--surface': c(.25, 16), '--surface-2': c(.3, 22), '--trait': c(.3, 34),
    '--vert': c(.75, 64), '--vert-clair': c(.35, 25), '--soleil-clair': c(.35, 25), '--texte': c(.2, 92), '--sur-vert': c(.4, 10), '--t-encre': c(.25, 92),
  } : {
    '--t-fond1': c(.55, 97), '--t-fond2': c(.5, 88), '--surface': c(.4, 99), '--surface-2': c(.45, 94), '--trait': c(.4, 80),
    '--vert': c(.9, 33), '--vert-clair': c(.6, 91), '--soleil-clair': c(.6, 91), '--texte': c(.35, 15), '--sur-vert': '#fff', '--t-encre': c(.35, 15),
  };
}
function teinte(hex) {
  const n = parseInt(String(hex).replace('#', ''), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0];
  const s = d / (1 - Math.abs(2 * l - 1));
  const hh = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round((hh * 60 + 360) % 360), Math.round(s * 100)];
}
const VARIABLES = Object.keys(modele('#888', false));

// zone : l'élément qui contient le jeu ; qui : l'indice du joueur du tour ; table : la table de jeu (peutJouer, enLigne) ;
// couleurs : les couleurs des joueurs, si le jeu en a d'autres (pions choisis du Horti'Jardi) ; equipe : jeu d'équipe
// (« pour l'équipe ») ; pastilles : colorer les pastilles « .joueur » du jeu (une par joueur, dans l'ordre).
// badgeDans : l'endroit où mettre l'étiquette, si ce n'est pas le haut de la zone (en-tête du Horti'Jardi).
export function marquerTour(zone, { joueurs, qui, table, couleurs = null, equipe = false, pastilles = true, badgeDans = null, nuit = undefined }) {
  if (!zone) return;
  if (!joueurs || joueurs.length < 2 || qui == null || qui < 0) { effacerTour(zone); return; }
  const couleur = couleurs?.[qui] ?? couleurJoueur(qui);
  const enLigne = !!table?.enLigne, moi = !table || table.peutJouer(qui);
  zone.classList.add('tour-a-plusieurs');
  zone.style.setProperty('--couleur-tour', couleur);
  for (const [k, v] of Object.entries(modele(couleur, nuit))) zone.style.setProperty(k, v);
  // L'étiquette en haut de la zone (recréée si le jeu a tout redessiné).
  const lieu = badgeDans ?? zone;
  let badge = lieu.querySelector(':scope > .badge-tour');
  if (!badge) { badge = h('div', { class: 'badge-tour', role: 'status', 'aria-live': 'polite' }); lieu.prepend(badge); }
  badge.style.setProperty('--couleur-joueur', couleur);
  badge.classList.toggle('attente', !moi);
  const nom = joueurs[qui];
  badge.replaceChildren(
    h('b', {}, moi ? (enLigne ? '🎯 À toi de jouer !' : `🎯 À toi, ${nom} !`) : '⏳ Attends ton tour'),
    h('span', {}, moi ? (enLigne ? `${nom}${equipe ? ' · pour l’équipe' : ''}` : (equipe ? 'pour l’équipe' : 'c’est ton tour')) : `${nom} joue…`));
  // Les pastilles des joueurs, à leurs couleurs.
  if (pastilles) {
    const liste = [...zone.querySelectorAll('.statut-jeu .joueur, .legende-course .joueur')];
    if (liste.length === joueurs.length) liste.forEach((el, i) => {
      el.style.setProperty('--couleur-joueur', couleurs?.[i] ?? couleurJoueur(i));
      el.classList.add('pastille-joueur'); el.classList.toggle('tour', i === qui);
    });
  }
  // Même ordinateur : « Au tour de X » en grand quand le joueur change.
  if (!enLigne && zone.dataset.dernierTour !== String(qui)) {
    if (zone.dataset.dernierTour !== undefined) annoncerTour(zone, nom, couleur);
    zone.dataset.dernierTour = String(qui);
  }
}

function annoncerTour(zone, nom, couleur) {
  zone.querySelector(':scope > .annonce-tour')?.remove();
  const el = h('div', { class: 'annonce-tour', style: `--couleur-joueur:${couleur}`, 'aria-hidden': 'true', onclick: () => el.remove() },
    h('div', {}, h('small', {}, 'Au tour de'), h('b', {}, nom)));
  zone.append(el);
  son('tour');
  setTimeout(() => el.remove(), 1700);
}

export function effacerTour(zone) {
  if (!zone) return;
  zone.classList.remove('tour-a-plusieurs');
  zone.style.removeProperty('--couleur-tour');
  for (const k of VARIABLES) zone.style.removeProperty(k);
  delete zone.dataset.dernierTour;
  zone.querySelectorAll('.badge-tour').forEach(b => b.remove());
  zone.querySelector(':scope > .annonce-tour')?.remove();
}
