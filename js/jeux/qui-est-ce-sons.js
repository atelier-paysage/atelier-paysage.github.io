// Les bruits de PAPIER du « Qui est-ce ? » (idée 340, demande d'Anthony du 01/01/2027) : cartes qu'on étale, qu'on couche
// ou qu'on relève, coup de tampon OUI / NON, fenêtre de l'adversaire, carte secrète dévoilée…
// Mêmes règles que sons-jeux.js : fabriqués par le navigateur, courts, doux, coupés avec la case « Sons » et en mode calme.
import { jouerRecette } from './sons-jeux.js';

const froisse = (o, t, force = 0.1, f = 1500, f2 = 3000) => o.souffle(t, 0.09, force, f, { f2, attaque: 0.02 });   // le papier qui bouge
const pose = (o, t, force = 0.08) => o.note(t, 210, 0.07, force, { f2: 130, attaque: 0.003 });                      // le carton qui touche la table
const TOUCHE = 0.12;   // le tampon touche le papier (qui-est-ce-anim.js)
const coupDeTampon = o => { o.souffle(TOUCHE, 0.05, 0.14, 420, { type: 'lowpass', attaque: 0.003 }); o.note(TOUCHE, 150, 0.11, 0.15, { f2: 85, attaque: 0.003 }); };
// Plusieurs cartes qui se couchent l'une après l'autre.
const cascade = (o, t = 0) => { for (let k = 0; k < 4; k++) { froisse(o, t + k * 0.08, 0.06, 2300 - k * 200, 1100); pose(o, t + 0.2 + k * 0.08, 0.045); } };

export const SONS_QUI = {
  // Les cartes du paquet s'étalent en éventail (paquet choisi, manche suivante).
  eventail: [1, o => { for (let k = 0; k < 8; k++) froisse(o, k * 0.095, 0.05 + k * 0.004, 1300 + k * 200, 2200 + k * 220); pose(o, 0.88, 0.07); }],
  // Ma carte secrète, glissée contre moi.
  garder: [0.6, o => { o.souffle(0, 0.4, 0.09, 2200, { f2: 700, attaque: 0.1 }); pose(o, 0.38); o.note(0.4, 440, 0.18, 0.04); }],
  // Le paysage en papier se déplie : les deux cartes sont choisies, la partie commence.
  paysage: [0.95, o => { o.souffle(0, 0.42, 0.06, 600, { f2: 1700, attaque: 0.2 }); froisse(o, 0.36, 0.08); o.note(0.58, 392, 0.3, 0.045, { forme: 'triangle' }); }],
  // Une carte se couche (ça descend), une carte se relève (ça monte).
  couche: [0.32, o => { o.souffle(0, 0.2, 0.12, 3000, { f2: 1100, attaque: 0.06 }); pose(o, 0.23, 0.11); }],
  releve: [0.34, o => { o.souffle(0, 0.2, 0.11, 1100, { f2: 3400, attaque: 0.06 }); o.note(0.18, 300, 0.13, 0.06, { f2: 470, attaque: 0.006 }); }],
  cascade: [0.65, o => cascade(o)],
  // Ma question s'envole : un trait de crayon, puis la voix qui monte comme un « ? ».
  question: [0.78, o => { o.souffle(0, 0.12, 0.05, 3400, { f2: 2500, attaque: 0.02, q: 2 }); o.note(0.12, 440, 0.12, 0.06, { forme: 'triangle' }); o.note(0.23, 554, 0.19, 0.06, { f2: 740, forme: 'triangle' }); pose(o, 0.66, 0.06); }],
  // La fenêtre de l'adversaire : une feuille qui s'ouvre et deux petits coups à la porte.
  fenetre: [0.5, o => { o.souffle(0, 0.17, 0.08, 900, { f2: 2800, attaque: 0.06 }); [0.18, 0.31].forEach(t => o.note(t, 520, 0.11, 0.09, { f2: 430, attaque: 0.003 })); }],
  // Le coup de tampon : le même choc, puis une note claire (OUI) ou ronde et basse (NON, jamais moqueuse).
  oui: [0.5, o => { coupDeTampon(o); o.note(0.2, 784, 0.26, 0.055, { forme: 'triangle' }); }],
  non: [0.5, o => { coupDeTampon(o); o.note(0.2, 330, 0.26, 0.06); }],
  ouiCascade: [1.05, o => { coupDeTampon(o); o.note(0.2, 784, 0.24, 0.055, { forme: 'triangle' }); cascade(o, 0.46); }],
  nonCascade: [1.05, o => { coupDeTampon(o); o.note(0.2, 330, 0.24, 0.06); cascade(o, 0.46); }],
  // La question tapée n'est pas comprise : un petit « hum ? ».
  hum: [0.3, o => o.note(0, 300, 0.26, 0.06, { f2: 360, attaque: 0.03 })],
  // « Je veux la proposer » : on prend une carte en main. Puis la carte est avancée et la réponse tombe.
  prendre: [0.25, o => { froisse(o, 0, 0.08, 900, 2400); o.note(0.07, 494, 0.15, 0.05, { f2: 587, forme: 'triangle' }); }],
  trouvee: [1.25, o => { o.souffle(0, 0.34, 0.08, 1800, { f2: 800, attaque: 0.1 }); pose(o, 0.33); o.souffle(0.36, 0.22, 0.08, 900, { f2: 3200, attaque: 0.1 }); [523, 659, 880].forEach((f, k) => o.note(0.58 + k * 0.1, f, 0.42, 0.08, { forme: 'triangle' })); }],
  ratee: [0.62, o => { o.souffle(0, 0.16, 0.09, 1800, { f2: 800, attaque: 0.04 }); pose(o, 0.13); o.note(0.24, 294, 0.18, 0.08); o.note(0.37, 247, 0.23, 0.08); }],
  // La carte secrète se dévoile sans avoir été trouvée (équipe, plus de questions).
  devoilee: [1, o => { o.souffle(0, 0.16, 0.09, 1800, { f2: 800, attaque: 0.04 }); pose(o, 0.13); o.souffle(0.36, 0.22, 0.08, 900, { f2: 2800, attaque: 0.1 }); o.note(0.56, 392, 0.2, 0.06); o.note(0.7, 440, 0.26, 0.06); }],
  // La photo regardée à la loupe, et les idées qu'on déplie.
  loupe: [0.3, o => o.note(0, 420, 0.25, 0.06, { f2: 840, attaque: 0.05 })],
  deplier: [0.25, o => { froisse(o, 0, 0.07, 1100, 2400); froisse(o, 0.1, 0.07, 1600, 3200); }],
  replier: [0.25, o => { froisse(o, 0, 0.07, 3000, 1600); froisse(o, 0.1, 0.06, 2200, 1000); }],
};
// Un seul bruit à la fois : si l'élève retrouve sa partie en ligne, les coups déjà joués défilent d'un seul trait.
let dernier = -1e9;
export function sonQui(nom) {
  const r = SONS_QUI[nom], t = performance.now();
  if (!r || t - dernier < 70) return null;
  dernier = t;
  return jouerRecette(r);
}
