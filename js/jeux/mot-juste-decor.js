// Le DÉCOR du « Mot juste » : « La nuit des lucioles » en aplats du site (idée 337, choix d'Anthony, 01/01/2027).
// Formes simples, face claire et face foncée, aucun trait noir. Styles : css/mot-juste.css.
// Le décor de jour (la guinguette) est dans mot-juste-guinguette.js ; les jardiniers, dans mot-juste-jardiniers.js.
//   - fondNuit : ciel, lune, collines, serre allumée, fleurs et lucioles libres (aucune étoile derrière la définition) ;
//   - bocal : le bocal d'un joueur, une luciole par point (un papillon le jour) ; remplir(bocal, points) en allume le bon nombre ;
//   - lampion : une manche, éteinte ; sa lueur (mj-lueur) s'allume par-dessus ; sa couleur est celle du joueur qui a trouvé le mot (--c).
export const n1 = v => +v.toFixed(1);
const hasard = k => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };   // toujours le même dessin
export const P = (d, c, o = '') => `<path d="${d}" fill="${c}" ${o}/>`, C = (x, y, r, c, o = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}" ${o}/>`;
export const E = (x, y, a, b, c, o = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${c}" ${o}/>`, R = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
export const G = (t, s) => `<g transform="${t}">${s}</g>`;
export const vole = (s, k) => `<g class="mj-vole" style="animation-delay:-${n1(hasard(k) * 6)}s;animation-duration:${n1(5 + hasard(k * 2) * 4)}s">${s}</g>`;
export const svg = (cadre, s, o = '') => `<svg viewBox="${cadre}" aria-hidden="true" focusable="false" ${o}>${s}</svg>`;

/* ——— Le fond ——— */
const etoiles = () => Array.from({ length: 46 }, (_, k) => [hasard(k) * 1000, hasard(k * 5 + 2) * 330, 1.2 + hasard(k * 3) * 1.5, k % 4 ? '#dfeaf5' : '#ffd34d'])
  .filter(([x, y]) => y < 50 || (y > 150 && (x < 215 || x > 785))).map(e => C(...e)).join('');
export const nuage = (a = '#4a6d9c', b = '#3b5c8a') => P('M-60 20a22 22 0 0 1 12 -42a34 34 0 0 1 62 -6a26 26 0 0 1 42 48z', a) + P('M-60 20h116a24 24 0 0 0 9 -17Q0 16 -73 2a22 22 0 0 0 13 18z', b);
export const arbre = (x, y, r, a = '#3f7a52', b = '#2b5c40', reflet = '#5f9a6a') => P(`M${x - 5} ${y - r}h5v${r}h-5z`, '#8a6238') + P(`M${x} ${y - r}h6v${r}h-6z`, '#64452a') + C(x, y - r * 1.5, r, a)
  + P(`M${n1(x + r * .25)} ${n1(y - r * 2.47)}A${r} ${r} 0 0 1 ${n1(x - r * .2)} ${n1(y - r * .52)}Q${n1(x + r * .55)} ${n1(y - r * 1.5)} ${n1(x + r * .25)} ${n1(y - r * 2.47)}z`, b) + E(x - r * .45, y - r * 1.9, r * .2, r * .12, reflet);
const sapin = (x, y, h) => P(`M${x - 4} ${y - 14}h8v14h-8z`, '#64452a') + [2, 1, 0].map(i => {
  const t = y - h + i * h * .24, l = h * (.17 + i * .07), b = t + h * .38, cote = s => `M${x} ${n1(t)}L${n1(x + s * l)} ${n1(b)}Q${x} ${n1(b + 8)} ${x} ${n1(b + 6)}z`;
  return P(cote(-1), '#347055') + P(cote(1), '#23533f');
}).join('');
// La serre en perspective, allumée de l'intérieur : un long côté clair, un pignon plus foncé avec la porte.
function serre() {
  const p = (u, v, z) => [480 + u * .9 - v * .9, 548 + u * .38 + v * .38 - z], face = (c, ...pts) => P('M' + pts.map(t => `${n1(t[0])} ${n1(t[1])}`).join('L') + 'z', c);
  const barre = (a, b, c, w) => `<path d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}" stroke="${c}" stroke-width="${w}"/>`;
  const L = 75, W = 45, H = 58, T = 96, clair = '#f7f3e4', fonce = '#d9d0b4';
  let s = face('#c9a86a', p(-L - 12, -W - 12, 0), p(L + 12, -W - 12, 0), p(L + 12, W + 12, 0), p(-L - 12, W + 12, 0))
    + face('#ffe08a', p(-L, W, 0), p(L, W, 0), p(L, W, H), p(-L, W, H)) + face('#f2b84b', p(L, W, 0), p(L, -W, 0), p(L, -W, H), p(L, 0, T), p(L, W, H)) + face('#fff0b8', p(-L, W, H), p(L, W, H), p(L, 0, T), p(-L, 0, T));
  for (let u = -L; u <= L; u += 30) s += barre(p(u, W, 0), p(u, W, H), clair, 3) + barre(p(u, W, H), p(u, 0, T), clair, 3);
  return s + barre(p(-L, W, H), p(L, W, H), clair, 4) + barre(p(-L, 0, T), p(L, 0, T), clair, 4) + barre(p(-L, W, 0), p(L, W, 0), '#d8c9a0', 4)
    + barre(p(L, W, H), p(L, 0, T), fonce, 4) + barre(p(L, -W, H), p(L, 0, T), fonce, 4) + barre(p(L, -W, 0), p(L, -W, H), fonce, 3) + barre(p(L, W, 0), p(L, -W, 0), '#bba877', 4)
    + face('#a5763a', p(L, 16, 0), p(L, -16, 0), p(L, -16, 46), p(L, 16, 46));
}
export const fleur = (x, y, c, d) => P(`M${x - 1.5} ${y}h3v18h-3z`, '#3f7a45') + [0, 72, 144, 216, 288].map(a => G(`rotate(${a} ${x} ${y})`, E(x, y - 6, 4, 5.5, a < 180 ? d : c))).join('') + C(x, y, 3, '#ffd34d');
const FLEURS = [['#e8552f', '#bd3d1d'], ['#fff8ee', '#cfd3da'], ['#ffd34d', '#e6ae2a']];
const LIBRES = [[215, 345], [160, 395], [785, 330], [330, 445], [668, 452], [640, 575], [372, 580], [150, 250], [700, 410], [905, 330]];

export const fondNuit = svg('0 0 1000 620', R(0, 0, 1000, 620, '#1d3a66') + P('M0 0H1000V150Q500 250 0 150z', '#16305a') + etoiles()
  + '<g class="mj-astre">' + C(850, 165, 92, '#26487a') + C(850, 165, 50, '#ffeeb0') + P('M850 115A50 50 0 0 1 850 215Q884 165 850 115z', '#f0cf78') + C(832, 150, 8, '#f0cf78') + C(840, 186, 5, '#f0cf78') + '</g>'
  + G('translate(130 215)', `<g class="mj-nuage">${nuage()}</g>`) + G('translate(165 330) scale(.5)', `<g class="mj-nuage">${nuage()}</g>`)
  + P('M0 420Q180 340 400 405T1000 370V620H0z', '#2b5f63') + sapin(262, 462, 112) + sapin(310, 468, 76) + sapin(742, 458, 120) + sapin(694, 466, 78)
  + P('M0 465Q300 420 560 460T1000 445V620H0z', '#35735a') + P('M0 545Q300 500 1000 560V620H0z', '#2c634c') + E(505, 570, 215, 48, '#5c9a55') + E(505, 570, 160, 34, '#86b55c')
  + arbre(214, 520, 46) + arbre(792, 520, 50) + arbre(905, 490, 34) + arbre(95, 492, 34) + serre() + P('M533 583L562 570L682 620H620z', '#ead9b0') + P('M548 577L562 570L682 620H651z', '#d8c393')
  + [[318, 560], [340, 574], [362, 562], [668, 566], [690, 578], [712, 564]].map(([x, y], k) => fleur(x, y, ...FLEURS[k % 3])).join('')
  + LIBRES.map(([x, y], k) => vole(C(x, y, 11, '#ffe98a', 'opacity=".28"') + C(x, y, 4.5, '#ffe98a') + P(`M${x} ${y - 4.5}a4.5 4.5 0 0 1 0 9z`, '#f5bd35'), k)).join(''), 'preserveAspectRatio="xMidYMax slice"');

/* ——— Le bocal d'un joueur ——— */
// Les places des lucioles : les 4 premières bien écartées, puis entre elles. Au-delà, le bocal est plein : le nombre est écrit dessous.
const PLACES = [[62, 78], [112, 92], [66, 126], [112, 138], [88, 104], [56, 102], [90, 64], [120, 116], [88, 146], [118, 70], [46, 142], [90, 125]];
export const LUCIOLES_MAX = PLACES.length;
export const luciolesAllumees = points => Math.max(0, Math.min(LUCIOLES_MAX, Math.floor(Number(points) || 0)));
const luciole = (x, y) => C(x, y, 15, '#ffe98a', 'opacity=".28"') + E(x - 7, y - 5, 7, 4.5, '#fff', `transform="rotate(28 ${x - 7} ${y - 5})"`) + E(x + 7, y - 5, 7, 4.5, '#d5e4ee', `transform="rotate(-28 ${x + 7} ${y - 5})"`)
  + E(x, y + 3, 5, 7.5, '#ffd34d') + P(`M${x} ${y - 4.5}a5 7.5 0 0 1 0 15z`, '#f0ab2a') + C(x, y - 6, 3.8, '#4a3524');
const AILES = [['#f08fa8', '#d56d89'], ['#ffb35c', '#e89038'], ['#a678d4', '#8455b5'], ['#fff8ee', '#dfd5c6']];
const papillon = (x, y, k) => { const [a, b] = AILES[k % 4]; return [[-7, -5, 7.5, 6.5, 30, a], [7, -5, 7.5, 6.5, -30, b], [-5, 5, 5, 4.5, -30, a], [5, 5, 5, 4.5, 30, b]].map(([i, j, l, m, t, c]) => E(x + i, y + j, l, m, c, `transform="rotate(${t} ${x + i} ${y + j})"`)).join('') + R(x - 1.2, y - 9, 2.4, 17, '#4a3524', 1.2); };
const teinte = (d, classe) => `<path d="${d}" class="${classe}"/>`;
export const bocal = svg('0 0 190 236', P('M4 190L95 166L186 190L95 214z', '#d9ab68') + P('M4 190L95 214V236L4 212z', '#c99a58') + P('M186 190L95 214V236L186 212z', '#9a6e36')
  + G('translate(0 14)', P('M52 38H138Q166 50 166 78V150Q166 176 140 176H50Q24 176 24 150V78Q24 50 52 38z', '#7fb3cc') + P('M138 38Q166 50 166 78V150Q166 176 140 176H122Q146 170 146 146V78Q146 48 118 38z', '#5b91ae')
    + P('M54 48H124Q138 58 138 82V146Q138 166 118 166H54Q34 166 34 146V82Q34 58 54 48z', '#2b5480', 'class="mj-verre"') + P('M34 142Q64 130 92 142T138 140V146Q138 166 118 166H54Q34 166 34 146z', '#83b95e') + P('M42 82Q42 68 52 62V126Q42 124 42 116z', '#a9cfe0', 'opacity=".7"')
    + `<g class="mj-couvercle">${teinte('M46 14H95V40H46z', 'mj-clair')}${teinte('M95 14H144V40H95z', 'mj-fonce')}</g>`
    + PLACES.map(([x, y], k) => `<g class="mj-luciole" style="transform-origin:${x}px ${y}px">${vole(`<g class="mj-de-nuit">${luciole(x, y)}</g><g class="mj-de-jour">${papillon(x, y, k)}</g>`, k + 3)}</g>`).join('')));
export function remplir(el, points) { const n = luciolesAllumees(points); el.querySelectorAll('.mj-luciole').forEach((l, k) => l.classList.toggle('la', k < n)); }

/* ——— Les lampions : une manche chacun ——— */
export const lampion = svg('0 0 36 50', R(17, 0, 2, 10, '#dfeaf5') + E(18, 27, 14.5, 14.5, '#3b5c8a', 'class="mj-clair"') + P('M18 12.5A14.5 14.5 0 0 1 18 41.5Q28 27 18 12.5z', '#2d4a74', 'class="mj-fonce"')
  + `<g class="mj-lueur">${C(18, 27, 18, 'none', 'class="mj-halo"')}${E(18, 27, 14.5, 14.5, 'none', 'class="mj-clair"')}${P('M18 12.5A14.5 14.5 0 0 1 18 41.5Q28 27 18 12.5z', 'none', 'class="mj-fonce"')}</g>`
  + R(11, 10, 14, 5, '#b98a4a', 1) + R(18, 10, 7, 5, '#8f6735', 1) + R(13, 40, 10, 4, '#b98a4a', 1));
export const fil = svg('0 0 100 34', '<path d="M0 0Q50 62 100 0" fill="none" stroke="#dfeaf5" stroke-width="2.5" vector-effect="non-scaling-stroke"/>', 'preserveAspectRatio="none"');
// Les numéros des manches à montrer : toutes, ou dix par dix en partie libre.
export function manchesVisibles(manches, k) { const n = manches || 10, debut = manches ? 0 : Math.floor(k / 10) * 10; return Array.from({ length: n }, (_, i) => debut + i); }
