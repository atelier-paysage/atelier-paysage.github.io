// Les SONS DU MEMORY (idée 340, demande d'Anthony du 01/01/2027) : chaque bruit accompagne ce qu'on voit.
// Fabriqués par le navigateur, courts et doux, jamais moqueurs. Coupés par la case « Sons » et en mode calme (c'est
// fait dans sons-jeux.js). Chaque son : [durée en secondes, recette]. Mesurés par tests/memory-sons.test.mjs.
import { jouerRecette } from './sons-jeux.js';

const carton = (o, t, force = 0.12) => { o.souffle(t, 0.1, force, 1300, { f2: 3000, attaque: 0.03 }); o.note(t + 0.07, 240, 0.06, force * 0.6, { f2: 150, attaque: 0.003 }); };
const saut = (o, t, f) => { o.note(t, f, 0.16, 0.05, { f2: f * 1.7, attaque: 0.02 }); o.note(t + 0.24, 190, 0.07, 0.05, { f2: 130, attaque: 0.003 }); };

export const SONS = {
  // La carte se retourne, glisse vers le milieu et se pose en grand. À gauche (le nom) plus grave, à droite plus aigu.
  gauche: [0.45, o => { carton(o, 0); o.souffle(0.1, 0.22, 0.05, 700, { f2: 1700, attaque: 0.1 }); o.note(0.3, 330, 0.12, 0.07, { f2: 262, forme: 'triangle', attaque: 0.004 }); }],
  droite: [0.45, o => { carton(o, 0); o.souffle(0.1, 0.22, 0.05, 900, { f2: 2300, attaque: 0.1 }); o.note(0.3, 440, 0.12, 0.07, { f2: 349, forme: 'triangle', attaque: 0.004 }); }],
  // Une carte du mauvais côté : elle se secoue, deux petits « toc ».
  refus: [0.25, o => { o.note(0, 210, 0.07, 0.07, { f2: 160, attaque: 0.003 }); o.note(0.13, 195, 0.07, 0.06, { f2: 150, attaque: 0.003 }); }],
  // La question arrive dans la bulle : deux notes qui montent, comme une voix qui demande.
  question: [0.4, o => { o.note(0, 440, 0.14, 0.05, { forme: 'triangle', attaque: 0.015 }); o.note(0.13, 554, 0.24, 0.05, { f2: 622, forme: 'triangle', attaque: 0.02 }); }],
  // Les boutons : « Oui » s'éclaircit, « Non » descend un peu (aucun des deux ne dit si c'est juste).
  oui: [0.14, o => o.note(0, 494, 0.12, 0.07, { f2: 622, forme: 'triangle', attaque: 0.004 })],
  non: [0.14, o => o.note(0, 440, 0.12, 0.07, { f2: 349, forme: 'triangle', attaque: 0.004 })],
  // Bonne paire : deux notes claires, les confettis, et la jardinière qui saute deux fois (un bond toutes les 0,5 s).
  paire: [1.1, o => { o.note(0, 659, 0.3, 0.08, { forme: 'triangle' }); o.note(0.1, 880, 0.4, 0.08, { forme: 'triangle' }); o.souffle(0.02, 0.35, 0.05, 2600, { f2: 5200, attaque: 0.02 }); saut(o, 0.1, 300); saut(o, 0.6, 330); }],
  // Seul : le feu d'artifice a déjà ses bruits, on n'ajoute que les deux bonds.
  bonds: [1, o => { saut(o, 0, 300); saut(o, 0.5, 330); }],
  // Les deux cartes repartent à leur place, l'une après l'autre.
  referme: [0.35, o => { carton(o, 0, 0.1); carton(o, 0.15, 0.08); }],
  // Le tableau des scores : un point gagné ou perdu.
  plus: [0.18, o => o.note(0, 880, 0.15, 0.05, { f2: 988, forme: 'triangle', attaque: 0.004 })],
  moins: [0.2, o => o.note(0, 330, 0.16, 0.05, { f2: 277, attaque: 0.008 })],
  // Le plein écran : le jeu s'agrandit, puis reprend sa taille.
  grandir: [0.45, o => { o.souffle(0, 0.38, 0.07, 400, { f2: 2400, attaque: 0.2 }); o.note(0.05, 262, 0.32, 0.05, { f2: 523, attaque: 0.1 }); }],
  reduire: [0.4, o => { o.souffle(0, 0.32, 0.06, 2200, { f2: 450, attaque: 0.05 }); o.note(0.02, 523, 0.3, 0.05, { f2: 262, attaque: 0.05 }); }],
};
// attente : en millisecondes, pour laisser finir le son du bouton.
export function bruit(nom, attente = 0) {
  const r = SONS[nom];
  if (!r) return;
  if (attente) setTimeout(() => jouerRecette(r), attente); else jouerRecette(r);
}
