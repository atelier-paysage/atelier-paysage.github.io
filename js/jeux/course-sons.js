// Les petits bruits de « La course du jardinier » (idée 340, demande d'Anthony du 01/01/2027) : chacun ressemble à ce
// qu'on voit sur le plateau, au moment où on le voit. Le dé, les pas, « juste », « faux » et le clic restent les sons
// communs (sons-jeux.js). Courts, doux, jamais moqueurs ; coupés avec la case « Sons » et en mode calme.
import { jouerRecette } from './sons-jeux.js';

const bois = (o, t, f, force = 0.08) => { o.note(t, f, 0.07, force, { f2: f * 0.72, forme: 'triangle', attaque: 0.003 }); o.souffle(t, 0.03, force * 0.5, 1500, { attaque: 0.002, q: 2 }); };
const goutte = (o, t, f) => o.note(t, f, 0.08, 0.045, { f2: f * 1.7, attaque: 0.005 });

export const BRUITS = {
  // On grimpe : cinq barreaux de bois, de plus en plus haut.
  echelle: [0.75, o => [300, 350, 400, 460, 530].forEach((f, i) => bois(o, 0.02 + i * 0.13, f))],
  // L'échelle cassée : un petit « crac », une glissade, on se pose dans l'herbe.
  glissade: [0.85, o => { bois(o, 0, 240, 0.09); bois(o, 0.06, 190, 0.07); o.note(0.12, 620, 0.5, 0.05, { f2: 210, attaque: 0.05 }); o.souffle(0.62, 0.16, 0.07, 900, { f2: 400, attaque: 0.02 }); }],
  // La pousse sort de terre et s'étire.
  pousse: [0.45, o => { o.souffle(0, 0.1, 0.05, 700, { f2: 1300, attaque: 0.02 }); o.note(0.05, 330, 0.3, 0.07, { f2: 880, forme: 'triangle', attaque: 0.04 }); }],
  // La limace : elle glisse sans se presser.
  limace: [0.65, o => { o.souffle(0, 0.55, 0.05, 500, { f2: 260, attaque: 0.2, type: 'lowpass' }); o.note(0.05, 230, 0.5, 0.06, { f2: 165, attaque: 0.15 }); }],
  // Le défi : l'étoile qui brille.
  defi: [0.7, o => [784, 988, 1319].forEach((f, i) => o.note(i * 0.09, f, 0.4, 0.05, { forme: 'triangle' }))],
  // Les trois pièges.
  orage: [1.3, o => { o.souffle(0, 1.2, 0.13, 260, { f2: 80, attaque: 0.05, type: 'lowpass' }); for (let i = 0; i < 6; i++) goutte(o, 0.35 + i * 0.12, 900 + (i * 5 % 4) * 130); }],
  taupe: [0.5, o => { [0, 0.1, 0.2].forEach(t => o.souffle(t, 0.07, 0.07, 650, { f2: 350, attaque: 0.01 })); o.note(0.28, 190, 0.18, 0.11, { f2: 95, attaque: 0.005 }); }],
  herisson: [0.55, o => { [0, 0.11, 0.22].forEach(t => o.souffle(t, 0.09, 0.06, 2600, { f2: 1700, attaque: 0.02 })); [0.33, 0.42].forEach(t => o.note(t, 560, 0.07, 0.045, { f2: 700, attaque: 0.01 })); }],
  // Les quatre surprises.
  vent: [1.1, o => { o.souffle(0, 0.7, 0.1, 450, { f2: 1300, attaque: 0.35, q: 1.5 }); o.souffle(0.45, 0.6, 0.07, 1200, { f2: 380, attaque: 0.15, q: 1.5 }); }],
  rejouer: [0.45, o => [587, 784, 587, 880].forEach((f, i) => o.note(i * 0.07, f, 0.16, 0.05, { forme: 'triangle', attaque: 0.005 }))],
  arrosoir: [0.8, o => { o.souffle(0, 0.6, 0.045, 3200, { f2: 2200, attaque: 0.12 }); [620, 820, 700, 940, 780].forEach((f, i) => goutte(o, 0.08 + i * 0.12, f)); }],
  echange: [0.5, o => { o.note(0, 392, 0.4, 0.06, { f2: 784, forme: 'triangle', attaque: 0.05 }); o.note(0, 784, 0.4, 0.05, { f2: 392, attaque: 0.05 }); }],
  // Le portail : les gonds, puis trois notes claires (la fanfare vient avec le résultat).
  portail: [1.1, o => { o.note(0, 210, 0.3, 0.045, { f2: 330, forme: 'triangle', attaque: 0.1 }); o.souffle(0, 0.28, 0.03, 1100, { f2: 1700, attaque: 0.1, q: 3 }); [523, 659, 880].forEach((f, i) => o.note(0.3 + i * 0.12, f, 0.5, 0.07, { forme: 'triangle' })); }],
  // La loupe du téléphone : on s'éloigne, on se rapproche.
  loin: [0.25, o => o.note(0, 620, 0.2, 0.05, { f2: 350, attaque: 0.02 })],
  pres: [0.25, o => o.note(0, 350, 0.2, 0.05, { f2: 620, attaque: 0.02 })],
};
// bruit('echelle') : un nom inconnu ne fait rien.
export const bruit = nom => (BRUITS[nom] ? jouerRecette(BRUITS[nom]) : null);
