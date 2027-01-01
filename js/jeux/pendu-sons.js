// Les petits bruits du pendu du jardinier (idée 340, demande d'Anthony du 01/01/2027) : un son par événement du jeu, et non
// par dessin, pour qu'ils servent aussi au futur visuel. Courts, doux, jamais moqueurs ; ils passent par jouerRecette
// (sons-jeux.js), donc ils se taisent avec la case « Sons » décochée et en mode calme.
import { jouerRecette } from './sons-jeux.js';

// Des feuilles qui se détachent et tombent : un long souffle qui descend, et quelques froissements de plus en plus bas.
const chute = (o, force = 1) => {
  o.souffle(0.07, 1.5, 0.045 * force, 2600, { f2: 600, attaque: 0.3 });
  [0.35, 0.65, 0.95, 1.3, 1.5].forEach((t, k) => o.souffle(t, 0.12, 0.035 * force, 3400 - k * 500, { attaque: 0.02, q: 2.5 }));
};
// Ces sons accompagnent une longue animation (idée 341) : ils ont droit à plus de 1,3 s (3 s au plus).
export const LONGS = ['feuilles', 'indice', 'trouve', 'nu', 'repousse'];
// Chaque son rend [durée en secondes, recette]. nb : le nombre de cases découvertes par la lettre.
export const BRUITS = {
  // La touche du clavier : un petit « toc » de bois.
  touche: () => [0.1, o => { o.note(0, 430, 0.06, 0.06, { f2: 300, forme: 'triangle', attaque: 0.003 }); o.souffle(0, 0.03, 0.03, 1900, { attaque: 0.002, q: 2 }); }],
  // Les pancartes se retournent et montrent la lettre : une note par case découverte, chacune un peu plus haute (5 au plus).
  lettre: (nb = 1) => {
    const n = Math.max(1, Math.min(5, nb));
    return [0.35 + n * 0.14, o => { for (let k = 0; k < n; k++) o.note(0.22 + k * 0.14, [587, 659, 784, 880, 988][k], 0.24, 0.05, { forme: 'triangle', attaque: 0.005 }); }];
  },
  feuilles: () => [1.7, o => chute(o)],
  // Les feuilles tombent et l'indice apparaît : deux notes claires, comme une ampoule qui s'allume.
  indice: () => [1.7, o => { chute(o, 0.7); o.note(0.15, 988, 0.3, 0.045, { attaque: 0.02 }); o.note(0.3, 1319, 0.5, 0.045, { attaque: 0.02 }); }],
  // Le mot est trouvé : quatre notes qui montent, l'arbre refleurit, le jardinier arrive à petits pas, puis un oiseau chante.
  trouve: () => [2.3, o => {
    [523, 659, 784, 1047].forEach((f, k) => o.note(0.22 + k * 0.13, f, 0.34, 0.045, { forme: 'triangle', attaque: 0.006 }));
    o.souffle(0.5, 1, 0.025, 800, { f2: 2400, attaque: 0.4 });
    [0.65, 0.9, 1.15, 1.4].forEach((t, k) => o.note(t, k % 2 ? 210 : 240, 0.06, 0.03, { f2: 150, attaque: 0.004 }));
    [1.85, 1.98, 2.11].forEach((t, k) => o.note(t, 2200, 0.08, 0.022, { f2: k % 2 ? 1800 : 2800, attaque: 0.01 }));
  }],
  // L'arbre est nu : les dernières feuilles, un peu de vent, deux notes rondes et calmes.
  nu: () => [1.9, o => { chute(o, 0.8); o.note(0.7, 330, 0.5, 0.06, { attaque: 0.05 }); o.note(1.15, 262, 0.65, 0.06, { attaque: 0.05 }); }],
  // Un nouveau mot : le feuillage repousse.
  repousse: () => [1.4, o => { o.souffle(0.05, 1.3, 0.04, 700, { f2: 2600, attaque: 0.5 }); [392, 494, 587].forEach((f, k) => o.note(0.25 + k * 0.3, f, 0.35, 0.035, { attaque: 0.06 })); }],
};
export function bruitPendu(nom, nb) { const b = BRUITS[nom]; return b ? jouerRecette(b(nb)) : null; }
