// Les animaux du duel et leurs habits, en aplats du site (face claire, face foncée, sans trait noir).
// Repères : un animal a les pieds en 0,0 et regarde vers la droite.
// L'AJUSTEMENT : un haut ou un pantalon n'est pas un dessin posé par-dessus. C'est la forme même du corps de l'animal,
// découpée (haut : zone « haut », pantalon : zone « bas ») et remplie d'un tissu. Il tombe donc toujours juste.
// Chapeaux, lunettes et tours de cou sont dessinés une fois, puis posés sur l'ancre de chaque animal.
import { TEINTES, LIEUX, ARTICLES } from './duel-catalogue.js';

let numero = 0;
const idN = () => `duel-${numero++}`;
export const cercle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const pl = (d, c) => `<path d="${d}" fill="${c}"/>`;
const tr = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const suite = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Une forme à deux faces : la face foncée dessous, la face claire décalée dessus.
export const deux = (d, c, f, dx = -7, dy = -3) => { const i = idN(); return `<clipPath id="${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}"/><g clip-path="url(#${i})"><path d="${d}" fill="${c}" transform="translate(${dx} ${dy})"/></g>`; };
const oe = (x, y, r) => cercle(x, y, r, '#26301f') + cercle(x + r * 0.35, y - r * 0.35, r * 0.32, '#fff');
// La face foncée des accessoires, à droite. Le dégradé est donné avec chaque dessin (DEGRADE).
export const DEGRADE = '<defs><linearGradient id="duel-demi" x1="0" y1="0" x2="1" y2=".25"><stop offset=".6" stop-color="#3a1c00" stop-opacity="0"/><stop offset=".6" stop-color="#3a1c00" stop-opacity=".17"/></linearGradient><linearGradient id="duel-pli" x1="0" y1="0" x2="1" y2=".2"><stop offset=".76" stop-color="#3a1c00" stop-opacity="0"/><stop offset=".76" stop-color="#3a1c00" stop-opacity=".15"/></linearGradient></defs>';
const vol = (d, c) => pl(d, c) + pl(d, 'url(#duel-demi)');
const ov = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;
const ETOILE = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * 0.45 : r; return `${(x + Math.cos(a) * k).toFixed(2)} ${(y + Math.sin(a) * k).toFixed(2)}`; }).join('L') + 'Z';
const COEUR = (x, y, r) => `M${x} ${y + r}C${x - r * 1.7} ${y - r * 0.1} ${x - r * 0.9} ${y - r * 1.25} ${x} ${y - r * 0.35}C${x + r * 0.9} ${y - r * 1.25} ${x + r * 1.7} ${y - r * 0.1} ${x} ${y + r}Z`;
const petale = (x, y, r, c, coeur = '#ffd34d') => suite(5, i => { const a = i * Math.PI * 0.4 - 1.57; return cercle((x + Math.cos(a) * r).toFixed(1), (y + Math.sin(a) * r).toFixed(1), (r * 0.72).toFixed(1), c); }) + cercle(x, y, (r * 0.58).toFixed(1), coeur);
const brin = (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C4-7 13-7 18 0 13 6 4 6 0 0Z" fill="#5b9c45"/>`;

// ——— Les tissus : un fond et un motif répété sur toute la zone (de -70 à 60, de -80 à 10) ———
const bandesH = (c, pas, e) => suite(Math.ceil(90 / pas), i => `<path d="M-70 ${-80 + i * pas}H60v${e}H-70Z" fill="${c}"/>`);
const bandesV = (c, pas, e) => suite(Math.ceil(130 / pas), i => `<path d="M${-70 + i * pas} -80V10h${e}V-80Z" fill="${c}"/>`);
const semis = (f, pas = 9) => suite(Math.ceil(90 / pas), j => suite(Math.ceil(130 / pas), i => f(-70 + i * pas + (j % 2) * pas / 2, -80 + j * pas, i + j)));
const TISSUS = {
  blanc: ['#fbf7ee', () => ''],
  mariniere: ['#fbf7ee', () => bandesH('#2c5a96', 6, 2.4)],
  pois: ['#4aa79b', () => semis((x, y) => cercle(x, y, 1.9, '#fff'))],
  coeur: ['#ffd86b', (z) => pl(COEUR(z[0], z[1], z[2]), '#d8452f')],
  bucheron: ['#cf4536', () => bandesV('#7d231b', 10, 3.6).replaceAll('fill=', 'fill-opacity=".55" fill=') + bandesH('#7d231b', 10, 3.6).replaceAll('fill=', 'fill-opacity=".55" fill=')],
  tropical: ['#2f8fb3', () => semis((x, y, k) => petale(x, y, 2.5, ['#ffb35c', '#fff', '#f59ac0'][k % 3]), 12)],
  gilet: ['#e9ee3a', () => bandesH('#c9d0d6', 13, 4.5) + bandesH('#f08a2c', 13, 1.3)],
  arcenciel: ['#e8583f', (z, b, arc) => ['#f59a35', '#ffd34d', '#6cc05f', '#4a9bd4', '#9a6fd0'].map((c, i) => `<path d="M-70 ${arc[0] + i * arc[1]}H60V10H-70Z" fill="${c}"/>`).join('')],
  jean: ['#4a78b0', () => bandesV('#3d6899', 26, 1.2)],
  rouge: ['#d8503f', () => ''],
  travail: ['#8a8257', (z, b) => pl(`M${b[0] - 5} ${b[1] - 4}h10v9h-10Z`, '#6b6440') + pl(`M${b[0] - 5} ${b[1] - 4}h10v2.6h-10Z`, '#58522f')],
  rayures: ['#f7eee0', () => bandesV('#4aa06a', 7, 3)],
  ecossais: ['#3c7a58', () => bandesV('#234d37', 11, 4) + bandesH('#234d37', 11, 4).replaceAll('fill=', 'fill-opacity=".6" fill=') + bandesV('#f0c94a', 11, 1) + bandesH('#f0c94a', 11, 1)],
  etoile: ['#3d4a80', () => semis((x, y) => pl(ETOILE(x, y, 2.6), '#ffd34d'), 10)],
};
const tissu = (cle, forme, zone, A) => { const [fond, motif] = TISSUS[cle], a = idN(), b = idN();
  return `<clipPath id="${a}"><path d="${forme}"/></clipPath><clipPath id="${b}"><path d="${zone}"/></clipPath><g clip-path="url(#${a})"><g clip-path="url(#${b})">${pl('M-70-80H60V10H-70Z', fond)}${motif(A.coeur, A.poche, A.arc)}${pl(forme, 'url(#duel-pli)')}</g></g>`; };

// ——— Les chaussures : dessinées pour un pied qui va de x = 0 à 24, semelle en y = 0 ———
const basket = (c, f, bout = '#fff') => pl('M0-2V-9C5-11 9-10 12-8 17-5 24-6 25-1V0H0Z', c) + pl('M12-8C17-5 24-6 25-1H13Z', f) + pl('M19-5.800C23-5.500 25-4 25-1H18Z', bout) + pl('M-1-2H26V1H-1Z', '#fff') + tr('M9-7.500L13-4.500M12.500-8L16-5', '#fff', 1);
const botte = (c, f, haut, motif = '') => pl('M1-1V-14H13V-7C18-7 25-6 25-1Z', c) + pl('M13-7C18-7 25-6 25-1H11Z', f) + motif + pl('M0-15.500H14V-12.500H0Z', haut) + pl('M0-2H26V1H0Z', haut);
const CHAUSSURES = {
  baskets: () => basket('#d8452f', '#b2331f'),
  bleues: () => basket('#3a8ccb', '#1f5f96', '#ffd34d'),
  bottes: () => botte('#4f9a4a', '#3a7a37', '#2c5f2b'),
  securite: () => pl('M0-1V-12H11V-8C17-8 25-7 25-1Z', '#b07a3e') + pl('M17-7C22-7 25-5 25-1H16Z', '#7b838a') + pl('M-1-2H26V1H-1Z', '#3f3a34') + tr('M7-9L12-6.500M8-11.500L12-9', '#ffd34d', 1),
  bottespois: () => botte('#ef7fa8', '#d25f8a', '#fbc3d9', cercle(4, -9, 1.3, '#fff') + cercle(9, -6, 1.3, '#fff') + cercle(18, -4, 1.3, '#fff') + cercle(4, -4, 1.3, '#fff')),
  dorees: () => basket('#ffcf3f', '#e0a51f', '#fff3c4'),
};

// ——— Chapeaux et tours de cou : 0,0 est le point d'attache ———
const fleche = (x, y, c) => pl(`M${x - 3} ${y}L${x} ${y - 5}L${x + 3} ${y}Z`, c);
const ACCESSOIRES = {
  paille: () => vol('M-28 3C-28-4 28-4 28 3 28 9-28 9-28 3Z', '#e8c06a') + vol('M-15 1C-15-20 15-20 15 1 8 5-8 5-15 1Z', '#f2d083') + pl('M-15 0C-8 4 8 4 15 0V-5C8-1-8-1-15-5Z', '#c0492f'),
  casquette: () => vol('M10 1C22-3 34 0 35 5 26 8 14 7 8 5Z', '#1f5f96') + vol('M-17 4C-18-20 17-22 17 3 8 6-8 7-17 4Z', '#3a8ccb') + cercle(0, -15, 2.6, '#1f5f96'),
  noeud: () => vol('M0-4C-8-18-24-16-22-4-24 8-8 8 0-4Z', '#a25ad0') + vol('M0-4C8-18 24-16 22-4 24 8 8 8 0-4Z', '#a25ad0') + vol(ov(0, -4, 5, 6), '#8340b0') + [[-14, -7], [-13, 0], [14, -7], [13, 0]].map(([x, y]) => cercle(x, y, 1.8, '#f3e4fb')).join(''),
  bonnet: () => vol('M-17 2C-17-24 17-24 17 2Z', '#d8503f') + tr('M-13-7Q0-12 13-7', '#fff', 4) + vol('M-19-2Q0-7 19-2V6Q0 1-19 6Z', '#f7eee0') + vol(ov(0, -21, 7, 7), '#f7eee0'),
  couronne: () => tr('M-18 3Q0-9 18 3', '#5b9c45', 5) + brin(-20, 3, 150) + brin(20, 3, 30) + petale(-15, 0, 5, '#f59ac0') + petale(15, 0, 5, '#9fb8f5') + petale(-5, -4, 5.5, '#fff') + petale(6, -4, 5.5, '#ffb35c', '#fff0b0'),
  bob: () => vol('M-17-4C-25 2-26 6-25 8 -10 3 10 3 25 8 26 6 25 2 17-4Z', '#5fb0c9') + vol('M-15-1C-15-17-10-18 0-18 10-18 15-17 15-1 8 2-8 2-15-1Z', '#74c4dc') + petale(-6, -9, 2.6, '#fff') + petale(6, -7, 2.6, '#ffe08a', '#f08a2c') + petale(1, -14, 2, '#f9a6c3'),
  beret: () => vol('M-22-3C-24-16-4-19 8-17 22-15 24-5 17 0 6 4-10 4-22-3Z', '#b8383a') + pl('M-14 0Q0 6 15 0V4Q0 9-14 4Z', '#7f2022') + tr('M2-17Q3-21 6-22', '#7f2022', 2.4),
  chantier: () => vol('M-18 1C-18-21 18-21 18 1Z', '#ffc62e') + pl('M-4-16H4V1H-4Z', '#e9a91a') + vol('M-21 0H26C28 3 26 5 23 5H-19C-22 5-23 2-21 0Z', '#f2b21f'),
  fete: () => vol('M-13 3L1-32 14 3Q0 8-13 3Z', '#f27aa5') + pl('M-9.500-6L-6.500-13 9-7.500 11.500-3Z', '#ffe08a') + pl('M-4-19L-1.500-25 4.500-23 6.500-17.500Z', '#8cc8ee') + petale(1, -33, 3.4, '#ffd34d', '#f08a2c'),
  melon: () => vol('M-15 1C-16-22 16-22 15 1Z', '#4b4541') + pl('M-15-5Q0 0 15-5V0Q0 5-15 0Z', '#c0492f') + vol('M-23-1C-16 3 16 3 23-1 26 2 20 7 0 7-20 7-26 2-23-1Z', '#3b3632'),
  sorcier: () => vol('M-14 1C-10-12-6-24 8-36 7-28 20-30 17-22 10-23 11-10 14 1Z', '#5d4a9c') + pl('M-13.500-1Q0 4 13.500-1L12-6Q0-2-11.500-6Z', '#ffcf3f') + pl(ETOILE(1, -14, 4), '#ffd34d') + vol('M-27 2C-16-3 16-3 27 2 26 8-26 8-27 2Z', '#4d3c87'),
  roi: () => vol('M-16 3L-19-15-9-7 0-20 9-7 19-15 16 3Q0 7-16 3Z', '#ffcf3f') + cercle(-19, -16, 2.4, '#ffe79a') + cercle(0, -21, 2.6, '#ffe79a') + cercle(19, -16, 2.4, '#ffe79a') + cercle(-8, -1, 2.3, '#d8452f') + cercle(0, 0, 2.3, '#3a8ccb') + cercle(8, -1, 2.3, '#4f9a4a'),
  foulard: () => vol('M-2 3L15 4 10 21Z', '#d8452f') + vol('M-18-5Q0 5 18-5L17 4Q0 13-17 4Z', '#e8583f') + [[-9, 3], [0, 5], [9, 3], [8, 12]].map(([x, y]) => cercle(x, y, 1.5, '#fff')).join(''),
  papillon: () => tr('M-17-3Q0 5 17-3', '#2c5a96', 2.6) + vol('M6 4C0-4-6-5-7 1-7 9-1 11 6 4Z', '#3a78bb') + vol('M6 4C12-4 18-5 19 1 19 9 13 11 6 4Z', '#3a78bb') + cercle(6, 3.5, 2.8, '#ffd34d'),
  echarpe: () => pl('M4 3H14L16 24H6Z', '#f0b03a') + pl('M4.800 10H15L15.400 14H5.200ZM5.700 18H15.700L16 22H6Z', '#fff4d9') + vol('M-19-6Q0 4 19-6L18 5Q0 14-18 5Z', '#f0b03a') + pl('M-10-2.400L-5-1-5 9.400-10 8ZM4-1L9-2 9 8.200 4 9.400Z', '#fff4d9'),
  cravate: () => tr('M-17-3Q0 5 17-3', '#fbf7ee', 3.4) + vol('M4 1H12L10.500 6H5.500Z', '#2d7a6d') + vol('M5.500 6H10.500L13 20 8 26 3 20Z', '#3a9a8a') + tr('M4.600 12L11.600 10M3.800 17.500L12.600 15', '#ffe08a', 1.6),
  fleurs: () => [[-15, -2, '#f59ac0'], [-8, 2, '#fff'], [0, 5, '#ffb35c'], [8, 3, '#9fb8f5'], [15, -1, '#f59ac0']].map(([x, y, c]) => petale(x, y, 3.8, c)).join(''),
  medaille: () => tr('M-15-4L7 9 17-4', '#3a78bb', 3.4) + vol(ov(7, 14, 7.5, 7.5), '#ffcf3f') + cercle(7, 14, 5.2, '#ffe79a') + pl(ETOILE(7, 14, 4), '#e0a51f'),
};

// ——— Les lunettes : un verre est dessiné dans un carré de -1 à 1, puis étiré sur chaque œil ———
const verre = (forme, fond, bord, x, y, rx, ry, reflet) => `<g transform="translate(${x} ${y}) scale(${rx} ${ry})"><path d="${forme}" fill="${fond}" stroke="${bord}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>${reflet ? '<path d="M-.5-.1L0-.6" stroke="#fff" stroke-opacity=".75" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/>' : ''}</g>`;
const ROND = ov(0, 0, 1, 1), CARRE = 'M-.9-.8H.9Q1-.8 1-.7V.55Q1 .8 .75 .8H-.75Q-1 .8-1 .55V-.7Q-1-.8-.9-.8Z';
const LUNETTES = {   // [forme, verre, monture, agrandissement, reflet]
  rondes: [ROND, 'rgba(255,255,255,.22)', '#7a4a24', 1, true], carrees: [CARRE, 'rgba(255,255,255,.22)', '#2c5a96', 1.02, true],
  soleil: ['M-1-.7H1C1 .5 .5 .95 0 .95-.5 .95-1 .5-1-.7Z', '#33363d', '#1f2126', 1.02, true], protection: [CARRE, 'rgba(150,215,245,.45)', '#f08a2c', 1.15, true],
  coeurs: [COEUR(0, 0, 1.05), 'rgba(255,120,160,.55)', '#d83a6a', 1.25, false], etoiles: [ETOILE(0, 0.08, 1.35), 'rgba(255,215,80,.55)', '#d99a12', 1.2, false],
};
const poserLunettes = (cle, { y, verres, branche }) => { const [f, fond, bord, k, reflet] = LUNETTES[cle], [a, b] = verres;
  return tr(`M${a[0] - a[1]} ${y}L${branche[0]} ${branche[1]}M${a[0] + a[1]} ${y - 1}L${b[0] - b[1]} ${y - 1}`, bord, 2.4) + [b, a].map(([x, rx, ry]) => verre(f, fond, bord, x, y, rx * k, ry * k, reflet)).join(''); };

// ——— Les trois animaux. Chaque fonction reçoit les couleurs et h(lieu), la pièce choisie (ou rien). ———
const ANIMAUX = {
  ecureuil: {
    tete: [10, -85, 0.95], cou: [8, -45, 1], lunettes: { y: -67, verres: [[17, 8, 8], [34, 6, 7]], branche: [-3, -70] }, coeur: [3, -22, 4.6], poche: [4, -9], arc: [-43, 5],
    corps: 'M-20 0C-26-36-8-54 8-52 26-48 26-14 20 0Z', zHaut: 'M-40-60H40V-15Q4-11-40-16Z', zBas: 'M-40-19Q4-14 40-18V4H-40Z', pieds: [[-5, 0, 1.15, 1]],
    dessin: ([c, f], A, t) => deux('M-10 0C-62 2-80-52-52-80-28-100 6-76-10-56-20-46-34-58-38-44-40-26-14-24-8-10Z', c, f) + deux(A.corps, c, f) + pl('M6 0C0-20 4-42 14-44 26-38 24-12 20 0Z', '#fbe7c8') + t.haut(A.corps) + t.bas(A.corps)
      + pl('M-9-74L-12-99 7-85Z', c) + pl('M10-84L22-100 24-79Z', f) + deux('M-14-62C-14-80 2-88 14-86 30-84 38-68 42-61 38-50 20-44 8-44-5-44-14-51-14-62Z', c, f, -5, -4) + pl('M18-52Q30-62 42-61C38-51 28-47 18-46Z', '#fbe7c8') + oe(17, -67, 5) + cercle(41, -61, 4, '#4a2a18')
      + pl('M0-40H32Q38-34 32-29H2Q-6-34 0-40Z', f) + t.manche('M0-41.500H17V-27.500H2Q-7-34 0-41.500Z') + t.cou() + (t.pieds() || pl('M-8 0A15 8 0 0 1 24 0Z', f)),
  },
  grenouille: {
    tete: [13, -77, 1.05], cou: [20, -33, 1.05], lunettes: { y: -65, verres: [[0, 10.5, 10.5], [27, 9.5, 10]], branche: [-15, -61] }, coeur: [11, -23, 4.8], poche: [-26, -12], arc: [-32, 4.6],
    corps: 'M-46 0C-52-42-22-64 6-64 38-64 48-36 42 0Z', zHaut: 'M-60-40C-30-30 10-30 60-33V-5H-60Z', zBas: 'M-60-9H60V4H-60Z', pieds: [[-50, 1, 1.5, 1.05], [20, 1, 1.05, 1]],
    dessin: ([c, f], A, t) => cercle(-2, -64, 14, c) + cercle(25, -63, 13, f) + deux(A.corps, c, f, -9, -2) + pl('M6 0C2-22 16-32 42-32 46-20 44-8 42 0Z', '#f4f6d2') + t.haut(A.corps) + t.bas(A.corps)
      + cercle(-1, -65, 9, '#fff') + cercle(25, -64, 8.5, '#fff') + oe(2, -65, 5.5) + oe(28, -64, 5.5) + tr('M6-44Q24-34 42-45', '#2f5a2a', 2.6)
      + pl('M-50 0C-54-28-28-38-12-27 4-16 0 0 0 0Z', f) + t.jambe('M-50 0C-54-28-28-38-12-27 4-16 0 0 0 0Z') + (t.pieds() || pl('M-52-3H4V4H-52Z', f)) + pl('M16-24H42Q48-19 42-14H18Q10-19 16-24Z', f) + t.manche('M16-25.500H27V-12.500H18Q9-19 16-25.500Z') + t.cou(),
  },
  abeille: {
    tete: [24, -67, 0.85], cou: [6, -33, 0.8], lunettes: { y: -50, verres: [[31, 7.5, 7.5], [43.5, 4, 6.5]], branche: [12, -53] }, coeur: [-8, -44, 6], poche: [-34, -36], arc: [-64, 8],
    corps: 'M-50-44C-46-70-10-76 12-64 26-54 24-30 8-22-16-14-46-22-50-44Z', zHaut: 'M-28-80H40V-10H2C-8-30-18-50-28-80Z', zBas: 'M-60-80H-29C-19-50-9-30 4-10H-60Z', pieds: [[-15, -7, 0.55, 0.62], [-1, -7, 0.55, 0.62]],
    dessin: ([c, f], A, t) => { const i = idN(); return `<g class="aile">${pl('M-8-64C-34-112-2-122 6-96 9-82 4-70-2-62Z', '#e9f6fc')}${pl('M-14-62C-52-98-56-72-44-64-36-58-24-58-14-62Z', '#c6e4f2')}</g>` + pl('M-46-50L-62-43-46-36Z', '#3f3022') + deux(A.corps, c, f, -2, -7)
      + `<clipPath id="${i}"><path d="${A.corps}"/></clipPath><g clip-path="url(#${i})">${pl('M-36-80H-26V-10H-36ZM-16-80H-5V-10H-16Z', '#4a3726')}</g>` + t.haut(A.corps) + t.bas(A.corps)
      + tr('M22-66Q24-86 36-88M30-64Q38-78 48-76', '#4a3726', 3) + cercle(37, -88, 4, '#4a3726') + cercle(49, -76, 4, '#4a3726') + t.cou() + deux('M4-46A21 21 0 1 1 46-46 21 21 0 1 1 4-46Z', c, f, -4, -4) + oe(31, -50, 5.5) + tr('M30-36Q36-32 41-37', '#4a3726', 2.4) + cercle(22, -38, 4.5, '#ff9a80')
      + tr('M-12-20V-10M2-20V-10M26-32L38-28', '#4a3726', 4) + t.jambe('M-16-24H-8V-14H-16ZM-2-24H6V-14H-2Z') + t.pieds(); },
  },
};
// Un pied de grenouille et un pied d'abeille sont plus petits ou plus longs : chaque animal dit où vont ses chaussures.
const poser = (cle, [x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${ACCESSOIRES[cle]()}</g>`;
const ok = (tenue, lieu) => (ARTICLES.get(tenue?.[lieu])?.lieu === lieu ? tenue[lieu] : null);

export const teinteDe = (espece, tenue, place = 0) => TEINTES[espece].find(t => t.cle === tenue?.couleur) ?? TEINTES[espece][place];
// L'animal habillé. tenue : { couleur, tete, yeux, cou, haut, bas, pieds } (clés du catalogue, toutes facultatives).
export function animalHabille(espece, tenue = {}, place = 0) {
  const A = ANIMAUX[espece], t = teinteDe(espece, tenue, place), p = Object.fromEntries(LIEUX.map(l => [l, ok(tenue, l)]));
  const morceaux = {
    haut: forme => (p.haut ? tissu(p.haut, forme, A.zHaut, A) : ''), bas: forme => (p.bas ? tissu(p.bas, forme, A.zBas, A) : ''),
    manche: forme => (p.haut && p.haut !== 'gilet' ? tissu(p.haut === 'coeur' ? 'mancheJaune' : p.haut, forme, forme, A) : ''),
    jambe: forme => (p.bas ? tissu(p.bas, forme, forme, A) : ''),
    cou: () => (p.cou ? poser(p.cou, A.cou) : ''),
    pieds: () => (p.pieds ? A.pieds.map(([x, y, sx, sy]) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${CHAUSSURES[p.pieds]()}</g>`).join('') : ''),
  };
  return A.dessin([t.claire, t.foncee], A, morceaux) + (p.tete ? poser(p.tete, A.tete) : '') + (p.yeux ? poserLunettes(p.yeux, A.lunettes) : '');
}
TISSUS.mancheJaune = [TISSUS.coeur[0], () => ''];
// Chaque habit du catalogue doit avoir son dessin (vérifié par les tests).
export const dessinExiste = a => !!({ couleur: { [a.cle]: 1 }, tete: ACCESSOIRES, cou: ACCESSOIRES, yeux: LUNETTES, haut: TISSUS, bas: TISSUS, pieds: CHAUSSURES })[a.lieu][a.cle];
export const portrait = (espece, tenue, place = 0, classe = 'duel-portrait') => `<svg class="${classe}" viewBox="-74 -128 148 136" aria-hidden="true">${DEGRADE}${animalHabille(espece, tenue, place)}</svg>`;
