// Les petites réactions des cases de « La course du jardinier » (idée 341) : une limace passe, une pousse grandit,
// un nuage arrose… Chacune dure environ une seconde, se pose près du jardinier (ses pieds en 0,0) et s'efface.
// « attente » : le temps laissé avant que le jeu continue. Les sons qui vont avec sont dans course-sons.js.
import { DESSINS, rond, ovale, forme, rect } from './course-decor.js';

const t = (x, y, tourne = 0, e = 1) => `translate(${x}px, ${y}px) rotate(${tourne}deg) scale(${e})`;
const HERISSON = forme('M-15 4Q-19 -6 -11 -10L-10 -15L-5 -12L-2 -17L2 -12L7 -14L7 -8Q12 -5 11 4z', '#8a6230') + forme('M-15 4Q-19 -6 -11 -10Q-4 -4 -2 4z', '#6b4a22')
  + forme('M5 4Q4 -7 11 -6L20 1Q20 4 17 4z', '#f0cf9a') + rond(20, 0, 2, '#43361f') + rond(11, -1.5, 1.5, '#43361f') + ovale(-7, 5, 3.5, 2, '#6b4a22') + ovale(7, 5, 3.5, 2, '#c9a06a');
const TAUPE = ovale(0, 1, 9, 11, '#5a4a42') + forme('M0 -10A9 11 0 0 1 0 12z', '#463a33') + ovale(0, -2, 4, 3, '#f0b9a6') + rond(-4, -6, 1.2, '#fff') + rond(4, -6, 1.2, '#fff');
const BUTTE = forme('M-20 8Q-14 -7 0 -7Q14 -7 20 8z', '#9a6a3a') + forme('M2 -7Q14 -7 20 8H6z', '#7d522a') + rond(-9, 3, 2, '#b98a4a') + rond(5, -1, 1.6, '#b98a4a');
const NUAGE = forme('M-24 8a11 11 0 0 1 1 -22a15 15 0 0 1 28 -5a12 12 0 0 1 18 9a9.5 9.5 0 0 1 0 18z', '#a9b8c4') + forme('M-31 2a11 11 0 0 0 7 6h47a9.5 9.5 0 0 0 9 -8z', '#8b9cab');
const ARROSOIR = forme('M12 -4L30 -16L33 -12L14 8z', '#33699a') + ovale(32, -14.5, 3, 6, '#4f8fc4') + `<path d="M-12 -6Q-26 -4 -12 12M-9 -10Q0 -24 9 -10" fill="none" stroke="#33699a" stroke-width="4"/>` + rect(-13, -11, 27, 26, '#4f8fc4', 4) + rect(4, -11, 10, 26, '#3d7cb0', 3);
const FLEUR = rect(-1, -13, 2, 14, '#3f7f3a') + [[0, -20], [6, -15], [4, -9], [-4, -9], [-6, -15]].map(([x, y]) => rond(x, y, 3.8, '#f48fb1')).join('') + rond(0, -14, 3, '#ffd34d');
const MINI_DE = rect(-11, -11, 22, 22, '#fffaf0', 5) + rect(3, -11, 8, 22, '#ece0c4', 4) + [[-5, -5], [5, -5], [0, 0], [-5, 5], [5, 5]].map(([x, y]) => rond(x, y, 2, '#e8552f')).join('');
const GOUTTE = forme('M0 -5Q4 1 0 4Q-4 1 0 -5z', '#6cbfe2'), SOUFFLE = '<path d="M0 0q40 -16 80 0t80 0q22 -9 18 -20q-9 -9 -16 1" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
const goutte = (x, y, chute, delai) => [GOUTTE, [{ transform: t(x, y), opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { transform: t(x, y + chute), opacity: 0 }], { duration: 380, delay: delai, easing: 'ease-in' }];
const passe = (x1, x2, y) => [{ transform: t(x1, y), opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: 1, offset: .8 }, { transform: t(x2, y), opacity: 0 }];

// Chaque réaction : [dessin, images de l'animation, réglages], dans l'ordre où on les dessine.
export const EFFETS = {
  pousse: { attente: 420, pieces: [[DESSINS.pouce, [{ transform: t(27, 6, -8, 0) }, { transform: t(27, 0, 6, 1.12), offset: .4 }, { transform: t(27, 0, 0, 1), offset: .6, opacity: 1 }, { transform: t(27, 0, 3, 1), opacity: 0 }], { duration: 1000 }]] },
  limace: { attente: 600, pieces: [[DESSINS.limace, passe(-46, 34, 24), { duration: 1100, easing: 'ease-in-out' }]] },
  defi: { attente: 0, pieces: [[DESSINS.defi, [{ transform: t(0, -52, -25, .2), opacity: 0 }, { transform: t(0, -76, 0, 1.05), opacity: 1, offset: .35 }, { transform: t(0, -78, 8, 1), opacity: 1, offset: .75 }, { transform: t(0, -86, 12, .8), opacity: 0 }], { duration: 1200, easing: 'ease-out' }]] },
  orage: { attente: 900, pieces: [...[0, 1, 2, 3, 4, 5].map(i => goutte(-18 + (i * 15) % 41, -72, 62, 350 + i * 120)),
    [NUAGE, [{ transform: t(-46, -84), opacity: 0 }, { transform: t(0, -84), opacity: 1, offset: .25 }, { transform: t(4, -84), opacity: 1, offset: .8 }, { transform: t(26, -86), opacity: 0 }], { duration: 1400, easing: 'ease-out' }]] },
  taupe: { attente: 560, pieces: [[TAUPE, [{ transform: t(-27, 3), opacity: 0 }, { transform: t(-27, 3), opacity: 0, offset: .22 }, { transform: t(-27, 1), opacity: 1, offset: .28 }, { transform: t(-27, -9), opacity: 1, offset: .5 }, { transform: t(-27, -9), opacity: 1, offset: .8 }, { transform: t(-27, 2), opacity: 1, offset: .95 }, { transform: t(-27, 3), opacity: 0 }], { duration: 1300, easing: 'ease-in-out' }],
    [BUTTE, [{ transform: `translate(-27px, 8px) scale(1, 0)` }, { transform: `translate(-27px, 8px) scale(1, 1)`, offset: .25 }, { transform: `translate(-27px, 8px) scale(1, 1)`, opacity: 1, offset: .85 }, { transform: `translate(-27px, 8px) scale(1, .6)`, opacity: 0 }], { duration: 1400 }]] },
  herisson: { attente: 560, pieces: [[HERISSON, [{ transform: t(-58, 9), opacity: 0 }, { transform: t(-26, 9), opacity: 1, offset: .4 }, { transform: t(-26, 9, -4), opacity: 1, offset: .7 }, { transform: t(-22, 9), opacity: 0 }], { duration: 1300, easing: 'ease-out' }]] },
  rejouer: { attente: 320, pieces: [[MINI_DE, [{ transform: t(0, -54, -200, .3), opacity: 0 }, { transform: t(0, -84, -40, 1), opacity: 1, offset: .4 }, { transform: t(0, -72, 0, 1), opacity: 1, offset: .65 }, { transform: t(0, -74, 0, 1), opacity: 0 }], { duration: 1100, easing: 'ease-out' }]] },
  arrosoir: { attente: 700, pieces: [[FLEUR, [{ transform: t(27, 8, 0, 0) }, { transform: t(27, 8, 0, 0), offset: .35 }, { transform: t(27, 8, 0, 1.1), offset: .7 }, { transform: t(27, 8, 0, 1), opacity: 1, offset: .85 }, { transform: t(27, 8, 0, 1), opacity: 0 }], { duration: 1500 }],
    ...[0, 1, 2, 3, 4].map(i => goutte(20 + (i * 7) % 15, -44, 44, 180 + i * 120)),
    [ARROSOIR, [{ transform: t(-18, -76, -6), opacity: 0 }, { transform: t(-8, -72, 20), opacity: 1, offset: .2 }, { transform: t(-8, -72, 22), opacity: 1, offset: .7 }, { transform: t(-18, -78, -4), opacity: 0 }], { duration: 1200, easing: 'ease-in-out' }]] },
  // Le portail : quelques pétales qui retombent.
  portail: { attente: 750, pieces: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [ovale(0, 0, 4.5, 3, ['#f48fb1', '#ffd34d', '#fff', '#e8552f'][i % 4]),
    [{ transform: t(0, -50), opacity: 0 }, { transform: t((i - 4) * 9, -92 - (i % 3) * 9, i * 40), opacity: 1, offset: .35 }, { transform: t((i - 4) * 15, -12 + (i % 3) * 8, i * 40 + 200), opacity: 0 }], { duration: 1500, delay: 280 + i * 35, easing: 'ease-out' }]) },
  // Le coup de vent traverse tout le jardin : repères du plateau, pas ceux du jardinier.
  vent: { attente: 260, partout: true, pieces: [[190, 170, 0], [90, 330, 140], [260, 480, 60]].map(([x, y, delai]) => [SOUFFLE, [{ transform: t(x - 160, y), opacity: 0 }, { opacity: .9, offset: .35 }, { opacity: .9, offset: .6 }, { transform: t(x + 330, y + 50), opacity: 0 }], { duration: 950, delay: delai, easing: 'ease-in-out' }]) },
};
