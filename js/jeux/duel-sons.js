// Les petits bruits du duel (demande d'Anthony du 01/01/2027) : chaque bataille a les siens, calés sur ses animations.
// Mêmes règles que sons-jeux.js : fabriqués par le navigateur, courts et doux, jamais moqueurs, coupés avec la case
// « Sons » et en mode calme. « Juste », « faux » et le lancement restent les sons communs à tous les jeux.
import { jouerRecette } from './sons-jeux.js';

const coa = (o, t, f) => { for (let k = 0; k < 2; k++) o.note(t + k * 0.13, f, 0.12, 0.05, { f2: f * 1.35, forme: 'triangle', attaque: 0.02 }); };
const bzz = (o, t, duree, f, f2) => { o.note(t, f, duree, 0.022, { f2, forme: 'sawtooth', attaque: duree * 0.4 }); o.note(t, f * 1.01, duree, 0.03, { f2: f2 * 1.01, forme: 'triangle', attaque: duree * 0.4 }); };
export const BRUITS = {
  // On tire sur la branche : le bois craque un peu, les pattes glissent, la noisette vient avec un petit « toc ».
  ecureuil: [1.2, o => { o.souffle(0.15, 0.4, 0.06, 500, { f2: 1100, attaque: 0.15 }); [0.22, 0.32, 0.41].forEach((t, k) => o.note(t, 190 + k * 35, 0.06, 0.05, { f2: 150, forme: 'triangle', attaque: 0.004 })); o.note(0.62, 520, 0.08, 0.08, { f2: 340, attaque: 0.003 }); o.note(0.8, 1250, 0.07, 0.025, { f2: 1700 }); o.note(0.9, 1400, 0.07, 0.022, { f2: 1850 }); }],
  // Un saut, un « coâ », puis l'eau qui clapote sous le nénuphar.
  grenouille: [1.3, o => { o.note(0.24, 240, 0.26, 0.07, { f2: 520, attaque: 0.02 }); o.souffle(0.55, 0.35, 0.09, 900, { f2: 300, attaque: 0.015 }); o.note(0.6, 420, 0.12, 0.05, { f2: 210, attaque: 0.005 }); coa(o, 0.85, 185); }],
  // Un petit vol qui monte, puis un rebond tout rond.
  abeille: [1.2, o => { bzz(o, 0.05, 0.5, 190, 265); o.note(0.52, 200, 0.28, 0.08, { f2: 420, attaque: 0.01 }); bzz(o, 0.72, 0.35, 230, 175); }],
  // Une planche touchée, le soleil couché (deux grillons au loin), le perdant qui rentre à petits pas.
  planche: [0.15, o => { o.note(0, 330, 0.08, 0.08, { f2: 220, forme: 'triangle', attaque: 0.003 }); o.souffle(0, 0.04, 0.04, 1400, { attaque: 0.002 }); }],
  couchant: [1.3, o => { o.note(0, 440, 0.5, 0.05, { f2: 294, attaque: 0.08 }); [0.55, 0.95].forEach(t => { for (let k = 0; k < 3; k++) o.note(t + k * 0.06, 3100, 0.04, 0.012, { attaque: 0.008 }); }); }],
  depart: [2, o => { for (let k = 0; k < 6; k++) o.note(0.3 + k * 0.27, k % 2 ? 300 : 350, 0.08, 0.05 - k * 0.006, { f2: 230, attaque: 0.004 }); }],
  // La garde-robe : un tissu qu'on enfile, et un achat.
  habit: [0.3, o => { o.souffle(0, 0.2, 0.08, 1700, { f2: 3000, attaque: 0.07 }); o.note(0.1, 620, 0.12, 0.035, { f2: 780 }); }],
  achat: [0.8, o => { o.souffle(0, 0.25, 0.05, 2400, { f2: 1200, attaque: 0.05 }); [587, 740, 988].forEach((f, k) => o.note(0.06 + k * 0.09, f, 0.35, 0.06, { forme: 'triangle' })); }],
};
export const bruitDuel = nom => (BRUITS[nom] ? jouerRecette(BRUITS[nom]) : null);
