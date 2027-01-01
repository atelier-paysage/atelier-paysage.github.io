// Le décor de « La course du jardinier » (idée 337, choisi par Anthony le 01/01/2027) : « Un jardin par étage ».
// Cinq terrasses en relief, dans les aplats du site (une face claire, une face foncée, aucun trait noir) :
// potager, roseraie, bassin, verger et belvédère. Le départ est en bas, le portail en haut : les échelles montent vraiment.
// Ce fichier ne fait que dessiner. Les règles du jeu (échelles, cases spéciales) restent dans course.js.

const PAR_RANG = 6, HAUT = 46;                                   // 6 cases par terrasse ; hauteur d'une terrasse
export const VUE = { x: -25, y: -50, l: 900, h: 740 };            // le cadre du dessin

// ——— Petits outils de dessin ———
const n1 = v => +v.toFixed(1);
export const rond = (x, y, r, c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${c}"/>`;
export const ovale = (x, y, a, b, c) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${a}" ry="${b}" fill="${c}"/>`;
export const forme = (d, c) => `<path d="${d}" fill="${c}"/>`;
export const rect = (x, y, l, h, c, r = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${l}" height="${h}" rx="${r}" fill="${c}"/>`;
const place = (x, y, e, d) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${e})">${d}</g>`;
const trait = (a, b, c, l) => `<path d="M${a.map(n1).join(' ')}L${b.map(n1).join(' ')}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"/>`;

// La vue de biais : x = le long de la terrasse, p = la profondeur (une terrasse = 1), z = la hauteur.
const P = (x, p, z) => [130 + 76 * x + 50 * p, 425 + 27 * x - 34 * p - z];
const pt = (x, p, z) => P(x, p, z).map(n1).join(' ');
const face = (c, ...points) => forme(`M${points.map(q => pt(...q)).join('L')}z`, c);
// Un bloc : dessus, face avant et côté, chacun sa couleur.
const bloc = (x1, x2, p1, p2, z1, z2, [dessus, avant, cote]) =>
  face(avant, [x1, p1, z1], [x2, p1, z1], [x2, p1, z2], [x1, p1, z2])
  + face(cote, [x2, p1, z1], [x2, p2, z1], [x2, p2, z2], [x2, p1, z2])
  + face(dessus, [x1, p1, z2], [x2, p1, z2], [x2, p2, z2], [x1, p2, z2]);

// Où se trouve une case : sa terrasse et sa place dans la rangée (une rangée sur deux va de droite à gauche).
const rangee = k => { const t = Math.floor(k / PAR_RANG), c = k % PAR_RANG; return [t, t % 2 ? PAR_RANG - 1 - c : c]; };
const centre = k => { const [t, c] = rangee(k); return P(c, t + .46, t * HAUT); };

// Où poser le pion sur la case k ; rang et combien : sa place quand plusieurs joueurs sont sur la même case (4 par ligne, 2 lignes).
export function placePion(k, rang = 0, combien = 1, derniere = 29) {
  const [x, y] = centre(k), bord = k === 0 || k === derniere;      // devant la maison et devant le portail
  const devant = Math.min(4, combien), derriere = combien - devant, arriere = rang < derriere;   // les derniers dessinés sont devant
  const nb = arriere ? derriere : devant, place = arriere ? rang : rang - derriere, d = (place - (nb - 1) / 2) * (bord ? 27 : 19);
  return [n1(x + d + (bord ? -8 : 0) + (arriere ? 16 : 0)), n1(y + d * .355 + (bord ? 15 : combien > 4 ? -11 : -17) - (arriere ? 14 : 0))];
}
// L'anneau blanc du joueur du tour : autour de sa case (sous ses pieds devant la maison et le portail).
export function placeAnneau(k, pieds, derniere = 29) {
  const [x, y] = centre(k);
  return k === 0 || k === derniere ? { cx: pieds[0], cy: pieds[1], rx: 17, ry: 8 } : { cx: n1(x), cy: n1(y + 3), rx: 39, ry: 23 };
}

// Par où passer de la case k à la suivante quand elle est sur la terrasse du dessus : [bas, haut] de l'escalier, ou rien.
export function cheminEscalier(k) {
  const [t] = rangee(k);
  if (rangee(k + 1)[0] === t) return null;
  const c = t % 2 ? -.72 : 5.72;
  return [P(c, t + .62, t * HAUT), P(c, t + 1.2, (t + 1) * HAUT)].map(p => p.map(n1));
}
// L'échelle dont le pied est à la case k : les 5 barreaux, de bas en haut.
export function cheminEchelle(k) {
  const [t, c] = rangee(k);
  return [0, .24, .48, .72, .96].map(h => P(c, t + .84 + .27 * h, (t + h) * HAUT).map(n1));
}

// ——— Les couleurs des cases ———
const DALLE = ['#fff8e6', '#cdb994', '#a8926b'];
const CASES_COULEURS = {
  pouce: ['#c9ec9f', '#8fbf5f', '#6d9c43'], limace: ['#ffc9a8', '#d98f68', '#b06b45'], defi: ['#ffe27a', '#d9ae32', '#b0871c'],
  piege: ['#ff9f86', '#cf5f45', '#a5432c'], surprise: ['#d3c0f5', '#9a80cc', '#775ea8'],
  montee: ['#f3cf94', '#b9843f', '#8f6229'], descente: ['#ffb7a2', '#c9502f', '#99371c'],
};

// ——— Les dessins des cases spéciales (centrés sur 0,0) ———
export const DESSINS = {
  pouce: rect(-2, 0, 4, 13, '#4b8a3c') + forme('M0 3Q-15 3 -15 -10Q-2 -11 0 3z', '#5f9f4d') + forme('M0 1Q14 -1 14 -13Q1 -13 0 1z', '#3f7f3a'),
  limace: forme('M-16 9Q-16 3 -6 4Q4 5 7 -4Q8 -10 13 -9Q18 -7 16 1Q14 9 6 9z', '#a8603a') + rond(-2, -1, 9, '#e8954f')
    + forme('M-2 -10A9 9 0 0 1 -2 8z', '#c97539') + rond(-2, -1, 3.5, '#a8603a') + rect(10, -15, 2, 7, '#a8603a') + rect(15, -14, 2, 7, '#a8603a'),
  defi: forme('M0 -16L4.1 -5.7L15.2 -5L6.7 2.2L9.4 13L0 7L-9.4 13L-6.7 2.2L-15.2 -5L-4.1 -5.7z', '#f09a1a') + forme('M0 -16L4.1 -5.7L15.2 -5L6.7 2.2L9.4 13L0 7z', '#d17c0c'),
  piege: forme('M3 -16L-10 3H-2L-5 16L10 -4H2L7 -16z', '#fff3c4') + forme('M2 -4H10L-5 16L-2 3H1z', '#ffd34d'),
  surprise: rect(-13, -4, 26, 17, '#7b5bc4', 2) + rect(0, -4, 13, 17, '#6244a8', 2) + rect(-15, -9, 30, 7, '#9a7ce0', 2) + rect(-3, -9, 6, 22, '#ffd34d')
    + forme('M0 -9Q-12 -11 -8 -17Q-2 -18 0 -9Q2 -18 8 -17Q12 -11 0 -9z', '#ffd34d'),
};

// Une échelle posée contre le muret, de la terrasse t à la suivante ; cassée : rouge, un barreau manque, un montant a lâché.
function echelle(t, c, cassee) {
  const clair = cassee ? '#e04e2c' : '#c98a3c', fonce = cassee ? '#a33014' : '#7d4a17';
  const q = (cote, h) => P(c + cote, t + .87 + .27 * h, (t + h) * HAUT);
  let s = '';
  for (let i = 0; i < 5; i++) {
    if (cassee && i === 2) continue;
    const h = .1 + i * .2;
    s += trait(q(-.16, h), cassee && i === 3 ? q(.12, h - .14) : q(.16, h), fonce, 4.5);
  }
  s += trait(q(-.17, 0), q(-.17, .99), clair, 5.5);
  return s + (cassee ? trait(q(.17, 0), q(.27, .45), clair, 5.5) + trait(q(.17, .68), q(.17, .99), clair, 5.5) : trait(q(.17, 0), q(.17, .99), clair, 5.5));
}

// ——— La maison du départ et le portail de l'arrivée ———
const maison = () => bloc(-.34, .3, .2, .72, 0, 30, ['#fff', '#fff1d6', '#dcc08e'])
  + face('#e8552f', [-.42, .14, 28], [.38, .14, 28], [.38, .46, 56], [-.42, .46, 56]) + face('#f0cf9a', [.38, .14, 28], [.38, .78, 28], [.38, .46, 56])
  + face('#4b8a3c', [-.15, .2, 0], [.05, .2, 0], [.05, .2, 20], [-.15, .2, 20]);
const PORTAIL = forme('M-27 -40Q0 -76 27 -40V-33Q0 -66 -27 -33z', '#e8552f')
  + [-38, 24].map(x => rect(x, -44, 14, 64, '#f3ead6') + rect(x + 7, -44, 7, 64, '#cdbf9f') + rect(x - 3, -50, 20, 7, '#e0d3b6')).join('')
  + '<g class="battant gauche">' + forme('M-24 -32L-6 -24V24L-24 18z', '#4b8a3c') + '</g><g class="battant droit">' + forme('M24 -32L6 -24V24L24 18z', '#2f6a32') + '</g>'
  + rect(-1.5, -92, 3, 32, '#8a6230') + forme('M1.5 -92L26 -84L1.5 -75z', '#ffd34d') + forme('M1.5 -83.5L26 -84L1.5 -75z', '#e8b52e');

// ——— Les plantes ———
const chou = (x, p, z) => { const [a, b] = P(x, p, z); return ovale(a, b + 1, 9, 4, '#00000022') + rond(a - 4, b - 4, 5.5, '#4f9a4a') + rond(a + 4, b - 4, 5.5, '#3c8040') + rond(a, b - 7, 5.5, '#8fcc6e'); };
const carotte = (x, p, z) => { const [a, b] = P(x, p, z); return forme(`M${n1(a - 4)} ${n1(b - 2)}h8l-4 6z`, '#f08a2e') + [-5, 0, 5].map(d => forme(`M${n1(a)} ${n1(b - 2)}l${d - 2} -12h4z`, d ? '#4f9a4a' : '#8fcc6e')).join(''); };
const rosier = (x, p, z, c) => { const [a, b] = P(x, p, z); return ovale(a + 2, b + 1, 14, 5, '#00000022') + rond(a - 7, b - 7, 8, '#4f9a4a') + rond(a + 7, b - 7, 8, '#3c8040') + rond(a, b - 12, 9, '#6fb04f')
  + [[-8, -9], [0, -16], [8, -9], [1, -6]].map(([i, j]) => rond(a + i, b + j, 3.4, c)).join(''); };
const pommier = (x, p, z) => place(...P(x, p, z), .56, ovale(6, 1, 20, 6, '#00000022') + rect(-4, -22, 8, 23, '#8a6230') + rond(0, -42, 23, '#7fc25a')
  + forme('M6 -64A23 23 0 0 1 -6 -20Q14 -36 6 -64z', '#4f8f3e') + [[-10, -46], [6, -52], [10, -36], [-4, -32]].map(([i, j]) => rond(i, j, 4.2, '#e8432f')).join(''));
const arbre = (x, y, e, clair = '#6fb04f', fonce = '#4d8a3c') => place(x, y, e, rect(-4, -20, 8, 20, '#8a6230') + rond(0, -38, 22, clair) + forme('M0 -60A22 22 0 0 1 0 -16z', fonce));
const fleurs = (x, y, c) => [-9, 0, 9].map((d, i) => rect(x + d - 1, y - 6 + i % 2 * 3, 2, 12, '#3f7f3a') + rond(x + d, y - 7 + i % 2 * 3, 5, c)).join('');
const nuage = (x, y, e) => place(x, y, e, forme('M0 0a16 16 0 0 1 30 -8a20 20 0 0 1 36 4a13 13 0 0 1 4 25h-66a11 11 0 0 1 -4 -21z', '#fff') + forme('M-4 12a11 11 0 0 0 8 9h66a13 13 0 0 0 11 -9z', '#e3f1f8'));

// ——— Le thème de chaque terrasse, du bas vers le haut ——— (x : où est posé son panneau sur le muret)
const THEMES = [
  { nom: 'POTAGER', x: .25, dessin: z => bloc(-.05, 4.95, .76, .98, z, z + 3, ['#8a5a36', '#6e4527', '#5c3920'])
    + Array.from({ length: 13 }, (_, i) => (i % 3 === 2 ? carotte : chou)(.1 + i * .38, .87, z + 3)).join('') },
  { nom: 'ROSERAIE', x: 3.72, dessin: z => ['#e8432f', '#fff', '#f48fb1', '#ffd34d', '#e8432f'].map((c, i) => rosier(.5 + i, 1.86, z, c)).join('') },
  { nom: 'BASSIN', x: 3.15, dessin: z => bloc(-.05, 4.95, 2.74, 2.99, z, z + 4, ['#efe3c6', '#d0bf9a', '#b3a587'])
    + face('#6cbfe2', [0, 2.78, z + 4], [4.9, 2.78, z + 4], [4.9, 2.95, z + 4], [0, 2.95, z + 4])
    + Array.from({ length: 6 }, (_, i) => { const [a, b] = P(.35 + i * .83, 2.87, z + 4);
      return i % 2 ? ovale(a, b, 9, 3.6, '#5f9f4d') + rond(a + 2, b - 3, 3.6, '#f48fb1') : `<path d="M${n1(a - 9)} ${n1(b)}q5 -4 9 0t9 0" stroke="#fff" stroke-width="2" fill="none"/>`; }).join('') },
  { nom: 'VERGER', x: 1.45, dessin: z => [0, 1, 2, 3].map(i => pommier(.5 + i, 3.9, z)).join('') },
  { nom: 'BELVÉDÈRE', x: 4.15, dessin: z => Array.from({ length: 9 }, (_, i) => bloc(-.9 + i * .72, -.3 + i * .72, 4.82, 4.98, z, z + 15, i % 2 ? ['#78b955', '#5f9f4d', '#4d8a3c'] : ['#85c063', '#67a854', '#4d8a3c'])).join('')
    + place(P(2.5, 4.72, z)[0], P(2.5, 4.72, z)[1] - 8, 1, [-26, -9, 9, 26].map(x => rect(x - 2.5, -44, 5, 44, '#fff8e6') + rect(x + .5, -44, 2, 44, '#cdb994')).join('')
      + forme('M-38 -42L0 -74L38 -42z', '#e8552f') + forme('M0 -74L38 -42H8z', '#bb3d1b') + rect(-34, -44, 68, 6, '#fff8e6') + rond(0, -76, 4, '#ffd34d')) },
];
function panneau({ nom, x }, t) {
  const l = nom.length * .165 + .25, z = t ? t * HAUT - 34 : -36, [a, b] = P(x + .12, t, z + 7);
  return face('#8a6230', [x, t, z], [x + l, t, z], [x + l, t, z + 24], [x, t, z + 24])
    + `<text transform="matrix(1 .355 0 1 ${n1(a)} ${n1(b)})" font-size="17" font-weight="700" fill="#fff8e6">${nom}</text>`;
}

// ——— Tout le décor, qui ne bouge pas pendant la partie ———
// cases : nombre de cases ; montees, descentes : { départ: arrivée } ; speciales : { case: nom }.
export function dessinerJardin({ cases, montees, descentes, speciales }) {
  let s = rect(-30, -60, 960, 780, '#cfeaf6') + rond(590, 62, 78, '#ffe89a') + rond(590, 62, 54, '#ffd34d') + nuage(330, 10, 1) + nuage(730, 52, 1.15) + nuage(250, 150, .8)
    + forme('M-30 430Q90 330 250 400T560 360T930 400V720H-30z', '#b5dba0') + forme('M-30 500Q160 420 360 490T930 460V720H-30z', '#a3d088')
    + arbre(20, 470, 1) + arbre(62, 464, .75, '#85c063', '#5f9f4d') + arbre(868, 452, 1.1) + arbre(826, 458, .8, '#85c063', '#5f9f4d')
    + forme('M-30 570Q200 525 430 590T930 560V720H-30z', '#8cc164') + forme('M-30 570Q200 525 430 590T930 560V568Q700 560 430 598T-30 578z', '#aedb86')
    + ovale(150, 640, 104, 27, '#5fa9cc') + ovale(150, 637, 100, 24, '#8fd0ea') + '<path d="M90 632q12 -6 24 0M150 646q12 -6 24 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>'
    + ovale(205, 632, 13, 5, '#5f9f4d') + rond(208, 627, 5, '#e77aa8')
    + fleurs(30, 606, '#e8552f') + fleurs(262, 612, '#ffd34d') + fleurs(290, 668, '#fff') + fleurs(22, 670, '#ffd34d');
  const terrasses = THEMES.length;
  for (let t = terrasses - 1; t >= 0; t--) {                       // de la plus haute (au fond) à la plus basse (devant)
    const z = t * HAUT, bas = t ? z - HAUT : -58;
    s += bloc(-1, 6, t, t + 1, bas, z, [t % 2 ? '#97c96f' : '#a5d57c', ...(t ? ['#d8ccb4', '#b3a587'] : ['#b98a4a', '#946a33'])])
      + `<path d="M${pt(-1, t, z)}L${pt(6, t, z)}L${pt(6, t + 1, z)}" fill="none" stroke="#5f9f4d" stroke-width="7"/>`;
    if (t) {                                                       // les pierres du muret
      for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) {
        const a = -.93 + i * .52 + j * .2, y = bas + 5 + j * 17;
        if (a < 5.6) s += face((i + j) % 3 ? '#c5b799' : '#e6dcc8', [a, t, y], [a + .36, t, y], [a + .34, t, y + 12], [a + .03, t, y + 12]);
      }
    } else for (let i = 0; i < 16; i++) s += ovale(...P(-.4 + i * .4, 0, -20 - (i * 13) % 30), 5, 3, i % 2 ? '#d6ab6c' : '#946a33');
    s += bloc(t ? -.72 : -.1, t === terrasses - 1 ? 5.1 : 5.72, t + .33, t + .6, z, z + 2, ['#ecd7a2', '#c7ab6e', '#c7ab6e'])   // le chemin
      + THEMES[t].dessin(z) + panneau(THEMES[t], t);
    for (let c = 0; c < PAR_RANG; c++) {
      const k = t * PAR_RANG + (t % 2 ? PAR_RANG - 1 - c : c), [x, y] = centre(k);
      if (k >= cases) continue;
      if (k === 0) { s += maison(); continue; }
      if (k === cases - 1) { s += place(x, y + 6, 1.12, PORTAIL); continue; }
      const sp = speciales[k], [dessus, avant, cote] = montees[k] ? CASES_COULEURS.montee : descentes[k] ? CASES_COULEURS.descente : CASES_COULEURS[sp] ?? DALLE;
      s += ovale(x + 3, y + 12, 35, 18, '#00000020') + forme(`M${n1(x - 33)} ${n1(y)}v9a33 17 0 0 0 66 0v-9z`, avant)
        + forme(`M${n1(x + 5)} ${n1(y + 16)}v10a33 17 0 0 0 28 -17v-9z`, cote) + ovale(x, y, 33, 17.5, dessus)
        + (sp ? place(x, y - 5, .98, DESSINS[sp]) : `<text x="${n1(x)}" y="${n1(y + 9)}" text-anchor="middle" font-size="25" font-weight="700" fill="#43361f">${k}</text>`);
    }
  }
  for (const k of Object.keys(montees)) s += echelle(...rangee(Number(k)), false);
  for (const k of Object.values(descentes)) s += echelle(...rangee(k), true);
  for (let t = 0; t < terrasses - 1; t++) {                        // l'escalier au bout de chaque terrasse
    const c = t % 2 ? -.72 : 5.72, z = t * HAUT;
    for (let i = 4; i >= 0; i--) s += bloc(c - .24, c + .24, t + .7 + i * .07, t + 1.02 + i * .03, z, z + (i + 1) * 9.2, ['#fbf2dc', '#d9c79f', '#b5a077']);
  }
  return s;
}

// Le petit jardinier d'un joueur, à sa couleur (les pieds en 0,0).
export const dessinerPion = couleur => `<g transform="scale(1.22)">${ovale(0, 1, 14, 4, '#00000026')}<g class="jambe">${rect(-8, -8, 7, 9, '#4a5a3c', 2)}</g><g class="jambe autre">${rect(1, -8, 7, 9, '#38462d', 2)}</g>`
  + forme('M-11 -7Q-11 -27 0 -27Q11 -27 11 -7z', couleur) + forme('M0 -27Q11 -27 11 -7H0z', '#0000003a') + rect(-6, -18, 12, 9, '#ffffff66', 2)
  + rond(0, -32, 8.5, '#f2c49b') + forme('M0 -40.5A8.5 8.5 0 0 1 0 -23.5z', '#dfa878') + `<g class="yeux-pion">${rond(-3, -31, 1.3, '#43361f')}${rond(3, -31, 1.3, '#43361f')}</g>` + ovale(0, -37, 15, 4.5, '#ffd34d')
  + forme('M-8 -38Q-8 -48 0 -48Q8 -48 8 -38z', '#ffdf7a') + forme('M0 -48Q8 -48 8 -38H0z', '#e8b52e') + rect(-8, -40, 16, 3.5, couleur) + '</g>';
export const svgPion = couleur => `<svg class="pion-legende" viewBox="-20 -62 40 66" aria-hidden="true">${dessinerPion(couleur)}</svg>`;

// Les petits dessins de la légende, sous le plateau.
const barreaux = [-15, -5, 5, 15];
const ECHELLE_LEGENDE = cassee => { const a = cassee ? '#e04e2c' : '#c98a3c', b = cassee ? '#a33014' : '#7d4a17';
  return barreaux.map((y, i) => (cassee && i === 1 ? '' : rect(-9, y - 2, cassee && i === 2 ? 12 : 18, 4, b))).join('') + rect(-12, -20, 5, 40, a, 2) + (cassee ? rect(8, -20, 5, 13, a, 2) + rect(9, 4, 5, 16, a, 2) : rect(7, -20, 5, 40, a, 2)); };
export const svgLegende = nom => `<svg class="dessin-case" viewBox="-22 -22 44 44" aria-hidden="true">${nom === 'montee' || nom === 'descente' ? ECHELLE_LEGENDE(nom === 'descente')
  : rond(0, 0, 21, CASES_COULEURS[nom][0]) + place(0, 0, .92, DESSINS[nom])}</svg>`;
