// LE PETIT PERSONNAGE À CÔTÉ DU PSEUDO, commun à tous les jeux (demande d'Anthony, 01/01/2027), en aplats du site.
// Huit jardiniers dessinés par l'agent du « Mot juste », tirés au hasard à chaque partie, jamais deux fois le même
// (8 joueurs au plus). Plus tard, le personnage créé par l'élève (idée 339) prendra sa place dans tous les jeux d'un
// coup : il suffira de donner les images des joueurs dans table.avatars.
//   const personnage = personnages(joueurs.length, table.graine, table.avatars);   // une fois par partie
//   h('span', {}, personnage(i), joueurs[i])                                        // à côté du pseudo du joueur n° i
// La taille se règle dans le css de chaque jeu (classe « perso-joueur »). Repères : pieds en 0,0 ; cadre de 92 × 128.
import { h } from '../dom.js';

const P = (d, c) => `<path d="${d}" fill="${c}"/>`, C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const E = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`, R = (x, y, w, l, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${l}" rx="${r}" fill="${c}"/>`;
// Chaque couleur va par deux : la face claire, la face foncée.
const ROUGE = ['#e8552f', '#c23f1d'], JAUNE = ['#ffd34d', '#e6ae2a'], VERT = ['#5f9f4d', '#3f7a3c'], BLEU = ['#4f8fc4', '#33699a'], CREME = ['#fff3dc', '#ecd9b4'], VIOLET = ['#a678d4', '#8455b5'], MARINE = ['#35547f', '#243d61'], ROSE = ['#f08fa8', '#d56d89'];
const CLAIR = ['#f6cfaa', '#e6b488'], HALE = ['#dca072', '#c48658'], BRUN = ['#a56c42', '#8a5632'], FONCE = ['#6f4629', '#57351d'];

const corps = ([a, b], [s, t], peau) => P('M-36 0Q-38 -54 0 -56Q38 -54 36 0z', a) + P('M12 -55Q38 -50 36 0H22V-34z', b) + P('M-22 0V-34H22V0z', s) + P('M4 0V-34H22V0z', t)
  + R(-20, -54, 6, 22, s) + R(14, -54, 6, 22, t) + C(-17, -31, 2.5, '#ffd34d') + C(17, -31, 2.5, '#ffd34d') + R(-7, -66, 14, 14, peau[1]);
const marin = ([a, b], [s, t], peau) => corps([a, b], [s, t], peau).replace('<path d="M-22 0V-34', `${[-46, -38].map(y => P(`M-33 ${y}Q0 ${y - 9} 33 ${y}V${y + 3.5}Q0 ${y - 5.5} -33 ${y + 3.5}z`, '#4f8fc4')).join('')}<path d="M-22 0V-34`);
const tete = ([p, f]) => C(0, -82, 22, p) + P('M0 -104A22 22 0 0 1 0 -60Q14 -82 0 -104', f);
const visage = (joue = '#ee8f74') => C(-8, -81, 2.5, '#33251c') + C(8, -81, 2.5, '#33251c') + P('M-7 -74Q0 -65 7 -74z', '#fff') + `<g opacity=".5">${C(-14, -75, 3.5, joue)}${C(14, -75, 3.5, joue)}</g>`;
// Cheveux : ce qui passe derrière la tête, puis ce qui passe devant.
const longs = (a, b) => [P('M-25 -84Q-30 -54 -21 -46H0V-104Q-24 -104 -25 -84z', a) + P('M25 -84Q30 -54 21 -46H0V-104Q24 -104 25 -84z', b), P('M-22 -84Q-20 -102 0 -102Q20 -102 22 -84Q8 -94 -4 -93Q-14 -92 -22 -84z', a)];
const courts = (a, b) => [P('M-24 -78Q-26 -106 0 -106V-78z', a) + P('M24 -78Q26 -106 0 -106V-78z', b), P('M-22 -84Q-20 -102 0 -102Q20 -102 22 -84Q0 -94 -22 -84z', a)];
const boucles = (a, b) => [[[-22, -88], [-25, -76], [-15, -101], [0, -107]].map(([x, y]) => C(x, y, 12, a)).join('') + [[22, -88], [25, -76], [15, -101]].map(([x, y]) => C(x, y, 12, b)).join(''), P('M-20 -88Q-14 -102 0 -102Q14 -102 20 -88Q0 -95 -20 -88z', a)];
const tresses = (a, b) => [P('M-24 -88Q-36 -66 -28 -44L-19 -42Q-16 -66 -14 -90z', a) + P('M24 -88Q36 -66 28 -44L19 -42Q16 -66 14 -90z', b) + C(-24, -45, 4.5, '#e8552f') + C(24, -45, 4.5, '#c23f1d'), P('M-22 -84Q-20 -102 0 -102Q20 -102 22 -84Q8 -94 0 -94Q-8 -94 -22 -84z', a)];
const barbe = (a, b) => P('M-22 -80Q-24 -54 0 -53Q24 -54 22 -80Q14 -70 6 -72Q0 -75 -6 -72Q-14 -70 -22 -80z', a) + P('M22 -80Q24 -54 0 -53Q12 -62 10 -72Q16 -71 22 -80z', b) + P('M-6 -67Q0 -62 6 -67z', '#fff');
// Chapeaux.
const paille = ([r]) => E(0, -94, 40, 8, '#ffd34d') + P('M-21 -95Q-19 -121 0 -121Q19 -121 21 -95z', '#ffdf7a') + P('M4 -121Q19 -121 21 -95H7z', '#e9b52f') + P('M-21 -101H21V-94Q0 -90 -21 -94z', r);
const canotier = ([r, f]) => E(0, -95, 36, 7, '#f3dfa8') + R(-20, -115, 40, 20, '#fbeec6', 2) + R(5, -115, 15, 20, '#e3cb8c', 2) + R(-20, -104, 40, 8, r) + R(5, -104, 15, 8, f);
const casquette = ([a, b]) => P('M-23 -90Q-22 -114 0 -114Q22 -114 23 -90Q0 -98 -23 -90z', a) + P('M4 -114Q22 -113 23 -90Q16 -93 9 -94z', b) + P('M0 -96Q28 -101 40 -89Q22 -91 2 -90z', b);
const bonnet = ([a, b]) => P('M-23 -90Q-23 -116 0 -116Q23 -116 23 -90z', a) + P('M4 -116Q23 -115 23 -90H9z', b) + R(-25, -97, 50, 10, '#fff3dc', 5) + C(0, -117, 6, '#fff3dc');
const bandana = ([a, b]) => P('M-23 -88Q-22 -109 0 -109Q22 -109 23 -88Q0 -98 -23 -88z', a) + P('M4 -109Q22 -108 23 -88Q16 -92 9 -93z', b) + P('M21 -93L36 -99L32 -86z', b) + [[-12, -97], [-2, -103], [10, -99]].map(([x, y]) => C(x, y, 2, '#fff')).join('');
const beret = ([a, b]) => P('M-27 -95Q-26 -114 4 -113Q31 -111 27 -95Q0 -102 -27 -95z', a) + P('M8 -113Q31 -111 27 -95Q20 -98 12 -98z', b) + R(0, -119, 3, 7, b);

const faire = (peau, [derriere, devant], habit, chapeau, poil = '') => derriere + habit(peau) + tete(peau) + devant + visage() + poil + chapeau;
const salopette = (haut, bas) => peau => corps(haut, bas, peau), mariniere = bas => peau => marin(CREME, bas, peau);
const JARDINIERS = [
  faire(CLAIR, tresses('#b5502a', '#93401f'), salopette(CREME, VERT), paille(ROUGE)),
  faire(BRUN, courts('#2b1d16', '#1c120d'), mariniere(MARINE), canotier(ROUGE)),
  faire(HALE, longs('#3a2620', '#281914'), salopette(JAUNE, BLEU), bandana(ROUGE)),
  faire(CLAIR, courts('#7a4a2b', '#5e3820'), salopette(BLEU, ROUGE), casquette(VERT), barbe('#7a4a2b', '#5e3820')),
  faire(FONCE, boucles('#241812', '#170f0b'), salopette(ROSE, VIOLET), ''),
  faire(HALE, courts('#d9d5cc', '#bdb8ad'), mariniere(ROUGE), beret(MARINE), barbe('#ece8de', '#cfcabd')),
  faire(CLAIR, longs('#e2b457', '#c4953a'), salopette(VIOLET, JAUNE), bonnet(VIOLET)),
  faire(FONCE, tresses('#2b1d16', '#1c120d'), salopette(VERT, CREME), canotier(BLEU)),
];
export const NOMBRE_JARDINIERS = JARDINIERS.length;

// Le numéro du jardinier de chaque joueur. graine : celle de la partie, la même sur tous les ordinateurs en ligne.
export function tirage(nombre, graine) {
  const g = Math.abs(Math.floor(Number(graine) || 0)), depart = g % NOMBRE_JARDINIERS, pas = [1, 3, 5, 7][Math.floor(g / 8) % 4];
  return Array.from({ length: nombre }, (_, i) => (depart + i * pas) % NOMBRE_JARDINIERS);
}
// Rend une fonction : n° du joueur → son jardinier, ou son avatar s'il en a un.
export function personnages(nombre, graine, avatars = null, classe = 'perso-joueur') {
  const numeros = tirage(nombre, graine);
  return i => (avatars?.[i] ? h('span', { class: classe, 'aria-hidden': 'true' }, h('img', { src: avatars[i], alt: '' }))
    : h('span', { class: classe, 'aria-hidden': 'true', html: `<svg viewBox="-46 -128 92 128">${JARDINIERS[numeros[i]]}</svg>` }));
}
