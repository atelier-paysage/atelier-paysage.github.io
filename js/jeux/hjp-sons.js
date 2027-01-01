// Les SONS PROPRES à l'Horti’Jardi Poursuit (idée 340, 01/01/2027), calés sur ce qu'on voit. Le dé, les pas, les cartes, juste,
// faux, le changement de joueur et la fin viennent des sons communs (sons-jeux.js). Courts et doux : 1,3 s et force 0,2 au plus,
// muets en mode calme et quand la case « Sons » est décochée (jouerRecette s'en charge).
import { jouerRecette, son } from './sons-jeux.js';

const bois = { forme: 'triangle', attaque: 0.003 }, verre = { attaque: 0.006 };
export const SONS = {
  // Le pion choisi se pose sur la table : un petit « toc » de bois, puis un second, plus clair.
  pion: [0.3, o => { o.note(0, 330, 0.09, 0.11, { f2: 220, ...bois }); o.note(0.1, 494, 0.16, 0.07, bois); }],
  // Le carrefour : deux notes qui s'écartent, comme une question.
  carrefour: [0.45, o => { o.note(0.1, 440, 0.12, 0.06, bois); o.note(0.22, 659, 0.2, 0.06, bois); }],
  // Le raccourci : le pion s'envole (le souffle monte), plane au-dessus du jardin, et se repose.
  raccourci: [1.1, o => { o.souffle(0.05, 0.5, 0.06, 500, { f2: 2400, attaque: 0.25 }); o.note(0.06, 392, 0.45, 0.04, { f2: 880, attaque: 0.15 }); o.souffle(0.5, 0.4, 0.045, 2200, { f2: 700, attaque: 0.1 }); o.note(0.88, 300, 0.12, 0.08, { f2: 210, ...bois }); }],
  // La case Relance : trois petits rebonds.
  relance: [0.4, o => [0, 0.1, 0.18].forEach((t, i) => o.note(t, 392 + i * 98, 0.1, 0.06, bois))],
  // Le Départ, case joker : deux notes joyeuses.
  joker: [0.5, o => { o.note(0, 523, 0.14, 0.06, bois); o.note(0.12, 784, 0.3, 0.06, bois); }],
  // Un morceau gagné : juste après « juste », le lampion s'allume (un souffle de flamme, une clochette de verre).
  lampion: [1.3, o => { o.souffle(0.45, 0.3, 0.06, 900, { f2: 2400, attaque: 0.12 }); o.note(0.62, 1047, 0.6, 0.05, verre); o.note(0.7, 1568, 0.55, 0.03, verre); }],
  // La rosace est complète : les pétales s'ouvrent un à un, cinq notes qui montent.
  rosace: [1.3, o => [523, 587, 659, 784, 1047].forEach((f, i) => o.note(0.45 + i * 0.09, f, 0.45, 0.05, { forme: 'triangle' }))],
  // Le temps est fini : deux petits coups de bois, discrets, à la place du son « faux ».
  temps: [0.4, o => { o.note(0, 392, 0.1, 0.06, bois); o.note(0.18, 330, 0.16, 0.06, bois); }],
  // La manche de rattrapage : un petit roulement, puis un appel.
  rattrapage: [0.95, o => { [0.15, 0.21, 0.27, 0.33].forEach((t, i) => o.souffle(t, 0.05, 0.04 + i * 0.01, 1200, { attaque: 0.003, q: 2 })); o.note(0.42, 523, 0.14, 0.06, bois); o.note(0.55, 784, 0.35, 0.06, bois); }],
  // Le bouton Apparence : le jour se lève (ça monte), la nuit tombe (ça descend).
  jour: [0.7, o => [523, 659, 880].forEach((f, i) => o.note(i * 0.1, f, 0.4, 0.045, { forme: 'triangle', attaque: 0.02 }))],
  nuit: [0.9, o => [784, 587, 440].forEach((f, i) => o.note(i * 0.12, f, 0.55, 0.045, { attaque: 0.03 }))],
};
export const sonHjp = nom => (SONS[nom] ? jouerRecette(SONS[nom]) : null);

// Les clics dans le jeu : « choix » pour le pion, sa couleur et le niveau, « clic » pour les autres boutons. Rien quand le
// clic a déjà son propre bruit (le dé roule, le pion saute, la carte s'ouvre, juste ou faux…) : jamais deux sons à la fois.
const MUETS = '.hjp-bouton-de, .hjp-fleche, .hjp-choix-chapitre, .reponse-duel, [data-sans-clic]';
const CHOIX = '.hjp-bouton-pion, .hjp-couleurs button, .hjp-niveau';
export const sonDuClic = b => (b.matches(MUETS) ? null : b.matches(CHOIX) ? 'choix' : 'clic');
export function sonsDesClics(ecran) {
  ecran.addEventListener('click', e => { const b = e.target.closest?.('button'), nom = b && sonDuClic(b); if (nom) son(nom); }, true);
  return ecran;
}
