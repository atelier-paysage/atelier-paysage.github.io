// Les petits bruits du refuge des petites bêtes (idée 337, 01/01/2027) : l'arbuste qui pousse, la bête qui saute dans son
// abri et dit un petit mot, le vent quand l'orage avance. Calés sur les animations de css/haie.css.
// Idée 340 : l'aiguille du baromètre, l'orage arrivé et la haie terminée ont aussi leur bruit.
// Mêmes règles que sons-jeux.js : fabriqués par le navigateur, doux, coupés avec la case « Sons » et en mode calme.
import { jouerRecette } from './sons-jeux.js';

export const ENTREE = 2.3;   // la bête arrive dans son abri (secondes après la réponse)
// Le petit mot de chaque bête, dans l'ordre de BETES (haie-decor.js). t : le moment où elle arrive.
const oiseau = (f, n = 3) => (o, t) => { for (let k = 0; k < n; k++) o.note(t + k * 0.11, f, 0.08, 0.035, { f2: f * (k % 2 ? 0.8 : 1.3), attaque: 0.01 }); };
const pattes = (f, n) => (o, t) => { for (let k = 0; k < n; k++) o.souffle(t + k * 0.07, 0.05, 0.05, f, { attaque: 0.004, q: 2 }); };
export const VOIX = [
  oiseau(2300),
  pattes(1900, 4),
  (o, t) => { o.note(t, 880, 0.08, 0.04); o.note(t + 0.1, 1175, 0.12, 0.04); },
  (o, t) => { o.note(t, 1320, 0.16, 0.03, { f2: 1760, attaque: 0.05 }); o.note(t + 0.12, 1760, 0.2, 0.025, { f2: 2093, attaque: 0.05 }); },
  (o, t) => o.note(t, 300, 0.3, 0.06, { f2: 430, attaque: 0.08 }),
  oiseau(2700, 4),
  pattes(2600, 5),
  (o, t) => [0, 0.16].forEach(d => o.note(t + d, 190, 0.12, 0.07, { f2: 260, forme: 'triangle', attaque: 0.02 })),
  (o, t) => o.note(t, 210, 0.38, 0.03, { f2: 250, forme: 'sawtooth', attaque: 0.1 }),
  oiseau(1700, 3),
];
const tics = o => { for (let k = 0; k < 4; k++) o.note(0.3 + k * 0.13, 1250 + k * 90, 0.03, 0.045, { f2: 900, attaque: 0.002 }); };
export const BRUITS = {
  // Les feuilles qui montent, trois petites notes qui grimpent, l'abri qui s'ouvre, le saut, l'atterrissage, la voix.
  pousse: [3, (o, i) => {
    o.note(0.42, 300, 0.14, 0.05, { f2: 480, attaque: 0.01 });
    o.souffle(0.55, 1, 0.045, 700, { f2: 2600, attaque: 0.45 });
    [392, 494, 587].forEach((f, k) => o.note(0.65 + k * 0.28, f, 0.26, 0.04, { f2: f * 1.12, attaque: 0.05 }));
    o.note(1.55, 600, 0.12, 0.05, { f2: 900, attaque: 0.01 });
    o.note(1.9, 330, 0.28, 0.06, { f2: 720, attaque: 0.03 });
    o.souffle(ENTREE, 0.2, 0.07, 1500, { f2: 600, attaque: 0.01 });
    VOIX[i]?.(o, ENTREE + 0.16);
  }],
  // L'aiguille du baromètre qui avance (quatre petits tics), une bourrasque, puis un grondement lointain et rond : jamais un vrai coup de tonnerre.
  vent: [2.1, o => {
    tics(o);
    o.souffle(0.35, 1.1, 0.07, 350, { f2: 1100, attaque: 0.4, q: 1.4 });
    o.souffle(0.9, 1.15, 0.12, 170, { f2: 70, type: 'lowpass', attaque: 0.15 });
  }],
  // L'orage est arrivé : l'aiguille au bout, le grondement, puis la pluie en gouttes sur les feuilles et deux notes calmes.
  orage: [3, o => {
    tics(o);
    o.souffle(0.4, 1.5, 0.11, 190, { f2: 65, type: 'lowpass', attaque: 0.25 });
    o.souffle(1.1, 1.8, 0.03, 3200, { f2: 2200, attaque: 0.6 });
    for (let k = 0; k < 9; k++) o.note(1.25 + k * 0.17, [1500, 1150, 1750, 1300][k % 4], 0.05, 0.03, { f2: 800, attaque: 0.003 });
    o.note(1.9, 440, 0.5, 0.05, { attaque: 0.06 }); o.note(2.3, 349, 0.65, 0.05, { attaque: 0.06 });
  }],
  // La haie est terminée : trois petits bonds de joie (un toutes les 0,7 seconde, comme à l'écran) et un accord qui s'ouvre.
  fete: [2.4, o => {
    [523, 659, 784].forEach((f, k) => { o.note(k * 0.7, f, 0.3, 0.08, { f2: f * 1.5, forme: 'triangle', attaque: 0.01 }); o.souffle(k * 0.7 + 0.35, 0.1, 0.04, 1400, { attaque: 0.01 }); });
    [523, 659, 784].forEach((f, k) => o.note(1.75 + k * 0.05, f, 0.5, 0.05, { forme: 'triangle', attaque: 0.02 }));
  }],
};
// bruitHaie('pousse', 3) : l'arbuste n° 4 pousse et sa bête entre dedans. Renvoie de quoi couper le son, ou null.
export function bruitHaie(nom, i = 0) {
  const b = BRUITS[nom];
  return b ? jouerRecette([b[0], o => b[1](o, i)]) : null;
}
