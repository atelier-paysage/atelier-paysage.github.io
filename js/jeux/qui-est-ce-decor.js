// L'habillage « papier découpé » du Qui est-ce ? (idée 337, choix d'Anthony du 01/01/2027) : la bande de paysage avec la
// carte cachée, les pictos des tuiles, l'étiquette OUI / NON et le choix du paquet.
// Les cartes, elles, montrent toujours la PHOTO avec le nom en dessous (jamais un dessin). Styles : css/qui-est-ce.css.
import { h } from '../dom.js';

const V = '#6c9a5b', F = '#3f6f4a', C = '#e67a5b', M = '#e2ac3f', B = '#5d93a8', K = '#fbf3e2', N = '#41606e', T = '#a8764b';
const p = (d, c) => `<path d="${d}" fill="${c}" filter="url(#papier-qui)"/>`;
const rond = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" filter="url(#papier-qui)"/>`;
const place = (x, y, k, d) => `<g transform="translate(${x} ${y}) scale(${k})">${d}</g>`;
const sapin = (x, y, k, a, b) => place(x, y, k, p('M-4 0V-18H4V0z', T) + p('M-26 -14H26L0 -50z', a) + p('M-21 -36H21L0 -68z', b) + p('M-15 -56H15L0 -84z', a));
const fleur = (x, y, c) => place(x, y, .17, [0, 72, 144, 216, 288].map(r => `<g transform="rotate(${r})">${p('M0 0Q16 -24 0 -52Q-16 -24 0 0z', c)}</g>`).join('')) + rond(x, y, 2.8, N);
// L'ombre douce sous chaque feuille et un très léger grain.
const FILTRE = `<defs><filter id="papier-qui" filterUnits="userSpaceOnUse" x="-120" y="-140" width="1240" height="440"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .18 0 0 0 0 .1 0 0 0 .5 -.19"/><feComposite in2="SourceAlpha" operator="in" result="g"/><feDropShadow in="SourceGraphic" dx="1.2" dy="2.2" stdDeviation="1.5" flood-color="#3a2614" flood-opacity=".42" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="g"/></feMerge></filter></defs>`;
const dessin = (classe, d) => `<svg class="${classe}" viewBox="0 0 960 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${d}</svg>`;
const FOND = dessin('fond-qui', FILTRE + rond(600, 48, 33, '#f0c56b') + rond(600, 48, 24, M)
  + p('M-5 70L120 36L230 82L310 44L390 80L480 36L570 84L690 52L790 86L880 42L965 76V160H-5z', B)
  + p('M-5 96Q140 64 300 92T620 84T965 92V160H-5z', '#a9c48c')
  + sapin(90, 118, .9, F, V) + sapin(330, 112, .9, F, V) + sapin(376, 118, .66, V, F) + sapin(668, 110, .86, F, V) + sapin(850, 116, 1, V, F));
const DEVANT = dessin('devant-qui', p('M-5 118Q200 92 420 116T965 104V160H-5z', V) + p('M-5 134Q300 112 560 132T965 124V160H-5z', F)
  + [[150, 128, K], [404, 128, C], [428, 134, M], [556, 134, C], [580, 130, K], [770, 130, M]].map(a => fleur(...a)).join(''));

// La bande de paysage : la carte cachée (« ? ») est glissée entre deux feuilles ; quand la manche est finie, sa photo apparaît.
export const scene = (carte = null) => h('div', { class: 'scene-qui' },
  h('div', { class: 'feuille-qui', html: FOND }),
  h('div', { class: ['secrete-qui', carte && 'trouvee'] }, carte ? [photo(carte), h('span', {}, nomCourt(carte))] : h('b', { 'aria-hidden': 'true' }, '?')),
  h('div', { class: 'feuille-qui', html: DEVANT }));

export const nomCourt = c => c.nom.replace(/\s*\(.*\)$/, '');
// La photo d'une carte (ou l'icône, si le professeur ajoute une carte sans photo).
export const photo = c => (c.image ? h('img', { class: 'photo-qui', src: c.image, alt: '', loading: 'lazy', draggable: 'false' }) : h('span', { class: 'icone-qui', 'aria-hidden': 'true' }, c.icone));
export const tampon = oui => h('strong', { class: ['tampon-qui', oui ? 'oui' : 'non'] }, oui ? 'OUI' : 'NON');

const PICTOS = {
  proposer: p('M8 6H36V42H8z', C) + p('M14 24L19 20L23 27L31 14L35 17L23 35z', K),
  retourner: p('M5 12H23V43H5z', F) + p('M27 16H43V45H27z', M) + p('M14 4Q32 1 36 10L41 8L37 19L27 13L31 11Q27 7 14 8z', C),
  idees: p('M24 4Q40 5 39 20Q38 27 31 33H17Q10 27 9 20Q8 5 24 4z', M) + p('M17 35H31V39H29V44H19V39H17z', F),
};
export const picto = nom => h('span', { class: 'icone-tuile', 'aria-hidden': 'true', html: `<svg viewBox="0 0 48 48">${PICTOS[nom]}</svg>` });

// « Quel paquet de cartes ? » : trois photos du paquet en éventail.
export const choixPaquet = (paquets, categorie, choisir) => h('section', { class: 'carte choix-paquet papier-qui' },
  h('h2', {}, 'Quel paquet de cartes ?'),
  h('div', { class: 'choix-jeux' }, paquets.map(q => h('button', { type: 'button', class: ['choix-jeu', categorie === 'RV' && q.id === 'vegetaux' && 'actif'], onclick: () => choisir(q) },
    h('span', { class: ['eventail-qui', `paquet-${q.id}`] }, q.cartes.slice(0, 3).map(photo)),
    h('strong', {}, q.nom), h('span', { class: 'petit' }, `${q.cartes.length} cartes`)))));

// ——— Les jardiniers à côté des prénoms (demande d'Anthony, 01/01/2027) ———
// Tirés au hasard à chaque partie, jamais deux fois le même. Plus tard, l'avatar du joueur prendra la place du jardinier :
// il suffira de donner son image (table.avatars[i]).
const tete = (peau, cheveux) => cheveux + p('M-5 6H5V16H-5z', peau) + rond(0, -2, 12, peau)
  + '<circle cx="-4.5" cy="-2" r="1.6" fill="#2b2a2a"/><circle cx="4.500" cy="-2" r="1.600" fill="#2b2a2a"/><path d="M-4 4Q0 7.500 4 4" fill="none" stroke="#2b2a2a" stroke-width="1.500" stroke-linecap="round"/>';
const habit = (chemise, tablier) => p('M-21 32Q-21 12 0 12Q21 12 21 32z', chemise) + p('M-10 18H10V32H-10z', tablier) + p('M-10 20L-9 12H-6V20zM10 20L9 12H6V20z', tablier);
const paille = c => p('M-22 -8Q0 -16 22 -8Q12 -4 0 -5Q-12 -4 -22 -8z', '#e2ac3f') + p('M-11 -9Q-10 -23 0 -23Q10 -23 11 -9Q0 -13 -11 -9z', '#efc262') + p('M-11.500 -8.500Q0 -13 11.500 -8.500L11 -13Q0 -17 -11 -13z', c);
const casquette = c => p('M-13 -6Q-13 -20 0 -20Q13 -20 13 -6Q0 -10 -13 -6z', c) + p('M2 -8Q16 -11 22 -4Q12 -5 2 -5z', N);
const bonnet = c => p('M-13 -5Q-13 -22 0 -22Q13 -22 13 -5z', c) + p('M-14 -10H14V-4H-14z', M);
const bandana = c => p('M-13 -5Q-12 -19 0 -19Q12 -19 13 -5Q0 -11 -13 -5z', c) + p('M11 -8L21 -12L18 -4z', c);
const longs = c => p('M-14 12Q-18 -16 0 -16Q18 -16 14 12z', c), courts = c => p('M-13.500 0Q-15 -16 0 -16Q15 -16 13.500 0z', c);
const barbe = c => p('M-12 0Q-13 15 0 16Q13 15 12 0Q8 5 4 3Q0 1 -4 3Q-8 5 -12 0z', c) + '<path d="M-3 6.500Q0 8.500 3 6.500" fill="none" stroke="#fbf3e2" stroke-width="1.500" stroke-linecap="round"/>';
const JARDINIERS = [
  ['#cfe3ea', habit(C, F) + tete('#f2c9a5', courts('#7a4a2b')) + paille(C)],
  ['#f6dca6', habit(B, '#8a5a36') + tete('#8a5a3c', longs('#2b211d')) + bandana(C)],
  ['#d6e6c8', habit(M, N) + tete('#eab68c', courts('#3a2b22')) + barbe('#5a3a26') + casquette(F)],
  ['#f4cdbd', habit(V, K) + tete('#f6d3b5', longs('#c9662f')) + paille(F)],
  ['#dcd3ea', habit('#8d6fa8', M) + tete('#5f3d2a', courts('#1f1815')) + casquette(M)],
  ['#f4cdbd', habit(B, M) + tete('#f0c7a3', courts('#8f8a80')) + barbe('#a39d92') + bonnet(F)],
  ['#f6dca6', habit(C, B) + tete('#c98d62', longs('#3a2620')) + bonnet(B)],
  ['#d6e6c8', habit(N, V) + tete('#f2c9a5', longs('#e2b457')) + casquette(C)],
];
// graine : la même sur les deux ordinateurs, pour que chacun voie les mêmes jardiniers.
export function jardiniers(nombre, graine = Math.floor(Math.random() * 1e9), avatars = null) {
  const depart = Math.abs(Math.floor(Number(graine) || 0)) % JARDINIERS.length, pas = [1, 3, 5, 7][Math.abs(Math.floor((Number(graine) || 0) / 8)) % 4];
  return i => {
    if (avatars?.[i]) return h('img', { class: 'jardinier-qui', src: avatars[i], alt: '' });
    const [fond, d] = JARDINIERS[(depart + (i % nombre) * pas) % JARDINIERS.length];
    return h('span', { class: 'jardinier-qui', 'aria-hidden': 'true', html: `<svg viewBox="-27 -29 54 54"><circle cy="-2" r="27" fill="${fond}"/>${d}</svg>` });
  };
}
