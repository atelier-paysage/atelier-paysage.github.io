// Les sons du « Mot juste » (idée 340, demande d'Anthony du 01/01/2027) : lucioles, papillons, lampions, crayon, jardinier
// content, calés sur ce qu'on voit (TEMPS, mot-juste-anime.js). Mêmes règles que sons-jeux.js : fabriqués par le navigateur, courts,
// doux, muets en mode calme et avec la case « Sons » décochée. Le changement de joueur et la fin de partie sonnent déjà ailleurs.
import { jouerRecette } from './sons-jeux.js';
import { TEMPS, arrivee } from './mot-juste-anime.js';

const notes = (o, liste, t, pas, duree, force) => liste.forEach((f, i) => o.note(t + i * pas, f, duree, force, { forme: 'triangle' }));
// Le crayon qui coche, quand la réponse est validée.
const crayon = o => { o.souffle(0, 0.05, 0.06, 2600, { attaque: 0.004, q: 2 }); o.souffle(0.07, 0.07, 0.07, 3400, { attaque: 0.01, q: 2 }); };
// La luciole : un petit bourdonnement qui tourne. Le papillon : des battements d'ailes tout légers.
const VOLS = {
  nuit: (o, t) => { o.note(t, 330, 0.12, 0.03, { f2: 440, attaque: 0.03 }); o.note(t + 0.1, 440, 0.12, 0.03, { f2: 350, attaque: 0.03 }); },
  jour: (o, t) => [0, 0.06, 0.12, 0.18].forEach(d => o.souffle(t + d, 0.05, 0.05, 1500, { f2: 900, attaque: 0.015 })),
};
// Trouvé : le crayon, un vol puis une petite note à l'arrivée par point, le lampion qui s'allume, les deux sauts du jardinier.
const trouve = (vol, points) => [1.85, o => {
  crayon(o);
  for (let i = 0; i < points; i++) { VOLS[vol](o, arrivee(i) - 0.45); VOLS[vol](o, arrivee(i) - 0.22); o.note(arrivee(i) - 0.02, 1047 + i * 272, 0.24, 0.045); }
  o.note(TEMPS.lampion + 0.14, 523, 0.5, 0.045, { forme: 'triangle', attaque: 0.06 }); o.note(TEMPS.lampion + 0.22, 784, 0.55, 0.045, { forme: 'triangle', attaque: 0.06 });
  [0, 1].forEach(k => o.note(TEMPS.saut + k * TEMPS.unSaut + 0.1, 300, 0.15, 0.035, { f2: 470, attaque: 0.03 }));
}];

export const SONS = {
  // Le nombre de manches est choisi : la guirlande s'accroche, ses lampions tintent l'un après l'autre.
  manches: [0.75, o => { o.souffle(0, 0.18, 0.05, 900, { f2: 1800, attaque: 0.06 }); notes(o, [523, 587, 659, 784, 880], 0.08, 0.08, 0.28, 0.045); }],
  // L'indice : une petite idée qui s'éclaire.
  indice: [0.55, o => { o.note(0, 440, 0.16, 0.05, { f2: 660, attaque: 0.03 }); o.note(0.14, 988, 0.36, 0.05); o.note(0.2, 1319, 0.3, 0.025); }],
  nuit1: trouve('nuit', 1), nuit2: trouve('nuit', 2), jour1: trouve('jour', 1), jour2: trouve('jour', 2),
  // Pas encore : le crayon, puis deux notes rondes ; la deuxième remonte, la définition passe au joueur suivant.
  passe: [0.6, o => { crayon(o); o.note(0.18, 294, 0.18, 0.08); o.note(0.32, 349, 0.24, 0.07); }],
  // Personne n'a trouvé : le lampion reste éteint, deux notes douces qui se posent.
  eteint: [0.65, o => { crayon(o); o.note(0.18, 330, 0.2, 0.08); o.note(0.34, 262, 0.28, 0.08, { f2: 247 }); }],
  // La définition suivante : une page qui glisse.
  suivant: [0.25, o => { o.souffle(0, 0.16, 0.08, 1100, { f2: 2600, attaque: 0.05 }); o.note(0.12, 587, 0.1, 0.035, { attaque: 0.004 }); }],
  // Le bouton « Apparence » : deux oiseaux au lever du jour, ou les grillons du soir.
  versjour: [0.8, o => { notes(o, [392, 523], 0, 0.12, 0.35, 0.05); [0.3, 0.42, 0.6].forEach((t, i) => o.note(t, 2000 + i * 200, 0.09, 0.03, { f2: 2600, attaque: 0.015 })); }],
  versnuit: [0.85, o => { notes(o, [523, 392], 0, 0.12, 0.35, 0.05); [0.35, 0.41, 0.47, 0.65, 0.71, 0.77].forEach(t => o.note(t, 3300, 0.04, 0.018, { attaque: 0.01 })); }],
};
export const sonMot = nom => (SONS[nom] ? jouerRecette(SONS[nom]) : null);
