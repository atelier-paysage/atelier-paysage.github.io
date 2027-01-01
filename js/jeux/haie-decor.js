// Le décor de « La haie avant l'orage » : le refuge des petites bêtes, en aplats du site (idée 337, choix d'Anthony, 01/01/2027).
// Formes simples, face claire à gauche et face foncée à droite, aucun trait noir. Styles et animations : css/haie.css.
// La scène est faite de plusieurs couches posées l'une sur l'autre (ciel, soleil, collines, haie, nuage) : chacune bouge
// seule, sans redessiner les autres, pour que les mouvements restent fluides (retour d'Anthony, 01/01/2027).
// Un arbuste qui pousse : le parapluie se ferme, la bête saute devant, l'arbuste monte, son abri s'ouvre, elle entre dedans.
export const PLACES = 10;
// Les petites bêtes, dans l'ordre des arbustes.
export const BETES = ['Le rouge-gorge', 'Le hérisson', 'La coccinelle', 'Le papillon', 'L’escargot', 'La mésange', 'L’écureuil', 'La grenouille', 'L’abeille', 'Le merle'];

// ——— Petits outils de dessin ———
const al = k => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, n1 = v => +v.toFixed(1);
const N = n => Array.from({ length: n }, (_, i) => i);
const g = (x, y, c, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${c}</g>`;
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const C = (x, y, r, f, o = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${f}" ${o}/>`;
const E = (x, y, a, b, f, o = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const H = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const L = (d, c, w, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const demi = (x, y, r, a, b) => C(x, y, r, a) + H(`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}z`, b);   // une boule : face claire, face foncée
// La face foncée d'une bête : le même dessin, couleurs assombries, coupé à droite.
const foncer = c => c.replace(/#[0-9a-f]{6}/gi, k => '#' + [1, 3, 5].map(i => Math.round(parseInt(k.slice(i, i + 2), 16) * 0.84).toString(16).padStart(2, '0')).join(''));
const ombre = c => `${c}<g clip-path="url(#haie-droite)">${foncer(c)}</g>`;

// ——— Les petites bêtes ———
const o = '#33413c';
const oe=(x,y,r=3)=>C(x,y,r,o)+C(x-.9,y-1,r*.35,'#fff');
const oiseau=(dos,ventre,tete)=>H('M14 4L34 -4L30 10z',dos)+E(0,4,19,17,dos)+E(-4,9,13,12,ventre)+C(-8,-10,12,tete||dos)+H('M-19 -10L-29 -6L-19 -4z','#f0a12f')+oe(-11,-12)+H('M4 -2Q20 0 16 14Q4 12 4 -2z','#000','opacity=".18"')+L('M-4 20V26M4 20V26','#c77f2b',2.5);
const B=[
  oiseau('#8a6a4d','#ef6b3c','#ef6b3c'),
  H('M-22 14Q-26 -18 4 -20Q30 -18 28 14z','#7a5a41')+L('M-10 -14l-5 -9M0 -19l-2 -9M10 -18l3 -9M19 -12l8 -7M25 -2l8 -3M-17 -6l-7 -5M-2 -8l-2 -7M9 -7l3 -7M17 2l6 -4','#5d4230',3)+H('M-34 8Q-26 -8 -12 -4Q-8 8 -12 15H-26Q-32 14 -34 8z','#e9c69b')+C(-34,8,3.4,o)+oe(-21,2)+L('M-16 16V20M16 16V20','#5d4230',4),
  C(2,2,20,'#e5483d')+L('M2 -18V22',o,2)+[[-7,-5],[11,-5],[-6,9],[11,9]].map(([x,y])=>C(x,y,3.800,o)).join('')+H('M-14 -10A20 20 0 0 1 18 -10Q2 -24 -14 -10z',o)+C(2,-17,9,o)+C(-2,-18,2.4,'#fff')+C(6,-18,2.4,'#fff')+L('M-3 -25L-8 -32M7 -25L12 -32',o,2),
  L('M0 -12V16',o,5)+H('M-2 -2Q-32 -30 -30 -2Q-28 10 -2 4zM2 -2Q32 -30 30 -2Q28 10 2 4z','#8f6fd1')+H('M-2 4Q-26 8 -20 20Q-10 26 -2 8zM2 4Q26 8 20 20Q10 26 2 8z','#c3a4f0')+C(-18,-6,4,'#ffe08a')+C(18,-6,4,'#ffe08a')+C(0,-15,6,o)+L('M-2 -20Q-6 -28 -11 -28M2 -20Q6 -28 11 -28',o,2)+C(-2,-16,1.4,'#fff')+C(2.500,-16,1.4,'#fff'),
  H('M-30 18Q-32 6 -26 -4Q-20 -8 -17 -2L-14 8H22Q30 12 30 18z','#e6bf8d')+C(6,-2,18,'#d98352')+L('M6 -2m0 0q5 -5 8 1t-6 9t-15 -5t4 -17t20 2','#9c5232',3)+L('M-26 -4L-30 -16M-20 -5L-18 -17','#e6bf8d',3)+C(-30,-17,3,o)+C(-18,-18,3,o)+L('M-27 7q4 3 7 0',o,1.800,'class="haie-sourire"'),
  oiseau('#5b8fc0','#ffd95e','#3c6fa3'),
  H('M12 18Q40 14 34 -14Q28 -30 16 -22Q26 -12 14 2z','#c9642f')+E(0,8,15,16,'#dd7b3f')+E(-4,10,8,11,'#ffe6c4')+C(-7,-11,12,'#dd7b3f')+H('M-15 -18L-14 -30L-6 -21zM-4 -22L4 -29L4 -16z','#dd7b3f')+oe(-11,-12)+C(-19,-8,2.400,o)+E(-14,8,5,6,'#8a5a33'),
  E(0,8,22,15,'#6fb54c')+E(0,12,14,9,'#d8efac')+C(-10,-8,8,'#6fb54c')+C(10,-8,8,'#6fb54c')+C(-10,-9,5,'#fff')+C(10,-9,5,'#fff')+C(-9,-9,2.600,o)+C(9,-9,2.600,o)+L('M-10 6Q0 13 10 6',o,2,'class="haie-sourire"')+L('M-20 20h-8M20 20h8','#5a9a3c',5),
  E(2,4,20,14,'#ffc93c')+L('M-2 -9V17M8 -9V17',o,5)+E(0,-14,9,13,'#d9f0f7','transform="rotate(-20 0 -14)" opacity=".9"')+E(13,-13,8,12,'#d9f0f7','transform="rotate(20 13 -13)" opacity=".9"')+C(-17,2,9,'#ffc93c')+oe(-20,1,2.600)+L('M-20 -6l-5 -7M-14 -7l0 -7',o,2),
  oiseau('#3b3f4a','#525767')];

// Une couche de la scène (800 × 440) : un petit dessin placé en x, y, de taille w × h. Ce qui dépasse reste visible.
const couche = (classe, x, y, w, h, c) => `<svg class="haie-couche ${classe}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="left:${x / 8}%;top:${n1(y / 4.4)}%;width:${w / 8}%"><g transform="translate(${-x} ${-y})">${c}</g></svg>`;
const G = (classe, c, o = '') => `<g class="${classe}" ${o}>${c}</g>`;

// ——— Les arbustes (avec leur abri), les trous, les parapluies en feuille ———
const boule = (n, x, y, r, a, b) => g(x, y, G(`haie-boule n${n}`, demi(0, 0, r, a, b)));
const arbuste = i => {
  const h = [0, 12, -6, 8, 3, 14, -2][i % 7];
  const baies = (i % 2 ? [[-24, -84], [20, -92], [4, -112]] : [[-4, -108], [26, -76]]).map(([x, y]) => C(x, y - h / 2, 4.5, '#e8552f')).join('');
  return E(4, 3, 42, 8, '#4d8540') + L('M-4 2L-12 -12M4 2L12 -12M0 2V-60', '#8f6535', 6)
    + boule(1, -19, -34, 27, '#7dbb5d', '#6cae55') + boule(1, 19, -34, 27, '#6cae55', '#5f9f4d') + boule(3, 0, -88 - h, 29, '#8fcb6c', '#6cae55')
    + boule(2, -14, -62 - h / 2, 27, '#84c263', '#74b457') + boule(2, 15, -62 - h / 2, 27, '#6cae55', '#5f9f4d')
    + G('haie-baies', C(-10, -100 - h, 5, '#b4e092') + baies)
    + g(0, -42, G('haie-abri', C(0, 0, 31, '#d6ebbf') + H('M-29 10A31 31 0 0 0 29 10z', '#b98a4a') + H('M0 10H29A31 31 0 0 1 0 31z', '#99703a')));
};
const trou=()=>E(0,2,31,9,'#a87a45')+E(0,3,22,5.5,'#6d4a28');
const parap=()=>L('M0 -4V-56','#8f6535',3.5)+H('M-35 -50A35 35 0 0 1 35 -50z','#97c96f')+H('M0 -85A35 35 0 0 1 35 -50H0z','#5f9f4d')+L('M-18 -52L0 -84L18 -52','#84b95e',2.5)+C(0,-86,3,'#8f6535');
const feuilles = N(6).map(k => g(0, -48, G('haie-feuille', H('M0 0Q6 -9 0 -16Q-6 -9 0 0z', k % 2 ? '#8fcb6c' : '#5f9f4d'), `style="--dx:${[-46, -30, -12, 14, 32, 48][k]}px;--dy:${[-16, -40, -54, -52, -38, -14][k]}px;--tour:${k * 70 - 160}deg"`))).join('');
// Les bêtes encore dehors s'inquiètent quand le nuage approche (Anthony, 01/01/2027) : sourcils, puis grands yeux et goutte
// de sueur ; elles se tassent et tremblent (--peur, css/haie.css). Pour chaque bête : ses yeux [x, y, taille], la goutte, sa bouche.
const CLAIRS = [2, 3, 9];   // têtes sombres : sourcils clairs
const INQUIETS = [
  [[[-11, -12, 4]], [4, -22]], [[[-21, 2, 4.2]], [-36, -9]], [[[-2.5, -18, 3.6], [6.5, -18, 3.6]], [21, -22]], [[[-3, -16, 2.9], [3.2, -16, 2.9]], [13, -22]],
  [[[-30, -17, 4.2], [-18, -18, 4.2]], [-39, -4], 'M-27 9q3.500 -4 7 0'], [[[-11, -12, 4]], [4, -22]], [[[-11, -12, 4.2]], [-24, -19]],
  [[[-10, -9, 6], [10, -9, 6]], [24, -12], 'M-8 9Q0 2 8 9'], [[[-20, 1, 4.2]], [-31, -7]], [[[-11, -12, 4]], [4, -22]],
];
const inquiet = i => { const [yeux, [gx, gy], bouche] = INQUIETS[i], c = CLAIRS.includes(i) ? '#fff3dc' : o;
  return G('haie-grands-yeux', yeux.map(([x, y, r]) => C(x, y, r, '#fff') + C(x, y + 0.5, n1(r * 0.48), o)).join('') + g(gx, gy, H('M0 -7Q5 1 0 4.500Q-5 1 0 -7z', '#4a94c4', 'class="haie-sueur"')))
    + G('haie-soucis', yeux.map(([x, y, r], k) => { const s = yeux.length > 1 && !k ? -1 : 1; return L(`M${n1(x + s * (r + 0.5))} ${n1(y - r - 0.5)}L${n1(x - s * (r - 0.5))} ${n1(y - r - 4)}`, c, 2.2); }).join('') + (bouche ? L(bouche, o, 2) : '')); };
const VOLE = [3, 8];   // le papillon et l'abeille volent sur place, les autres font un petit bond de temps en temps
const place = (i, plante) => couche(`haie-place${plante ? ' plante' : ''}`, 43 + i * 79 - 48, 232, 96, 196, g(43 + i * 79, 392,
  trou() + G('haie-parapluie', parap()) + G('haie-arbuste', G('haie-remue', arbuste(i)))
  + G('haie-trajet', G('haie-bond', G(VOLE.includes(i) ? 'haie-vole' : 'haie-bete', G('haie-tasse', G('haie-tremble', ombre(B[i]) + inquiet(i), `style="animation-delay:${n1(-i * 0.37)}s"`)), `style="animation-delay:${n1(-i * 1.7)}s"`))) + feuilles));

// ——— Le nuage d'orage : il flotte, cligne des yeux, souffle ; la pluie tombe juste dessous ———
const nuage = couche('haie-nuage', -106, 0, 240, 210, g(14, 86, G('haie-flotte',
  N(9).map(k => L(`M${-64 + k * 16} 50l-4 13`, '#5b93b5', 4, `class="haie-goutte" style="animation-delay:${n1(-al(k * 3 + 1) * 1.5)}s;animation-duration:${n1(1.3 + al(k) * 0.5)}s"`)).join('')
  + H('M8 42L-14 78H4L-8 112L28 66H8L22 42z', '#ffd34d', 'class="haie-eclair"')
  + G('haie-gonfle', E(0, 24, 102, 28, '#5d6f80') + C(-50, 2, 37, '#7d90a1') + C(56, 4, 35, '#6c7f90') + C(2, -18, 50, '#8b9eae') + H('M2 -68A50 50 0 0 1 2 32z', '#75899a') + R(-94, 12, 188, 32, '#5d6f80', 'rx="16"')
    + G('haie-yeux', C(-18, 0, 5, o) + C(20, 0, 5, o) + C(-19.5, -1.5, 1.7, '#fff') + C(18.5, -1.5, 1.7, '#fff'))
    + E(-34, 12, 9, 5, '#e8907a') + E(37, 12, 9, 5, '#e8907a') + g(1, 15, G('haie-bouche', E(0, 0, 8, 9, o))))
  + L('M30 17q30 -10 52 0t44 -6', '#fff', 5, 'class="haie-souffle" pathLength="100"') + L('M28 31q34 4 54 -2', '#fff', 5, 'class="haie-souffle deux" pathLength="100"'))));

// ——— Le soleil : ses rayons tournent, il descend derrière la colline quand l'orage approche ———
// Plus il descend, plus il s'inquiète (Anthony, 01/01/2027) : --peur va de 0 à 1 (sourcils, yeux, joues) et data-humeur
// de 0 à 4 choisit la bouche ; une goutte de sueur coule à partir de 3.
const bouches = ['M-10 8Q0 17 10 8', 'M-9 10Q0 14 9 10', 'M-8 12H8', 'M-9 15Q0 8 9 15', 'M-11 15Q-7 9 -3 13T4 13T11 14'].map((d, k) => L(d, o, 3, `class="haie-humeur h${k}"`)).join('');
const sourcils = G('haie-sourcils', G('gauche', L('M-5 0H5', o, 2.6)) + G('droite', L('M-5 0H5', o, 2.6)));
const soleil = couche('haie-soleil', 390, 0, 160, 160, g(470, 80, G('haie-balance', C(0, 0, 52, '#ffd34d', 'opacity=".28"')
  + G('haie-rayons', N(12).map(k => H('M-5 -44L0 -62L5 -44z', k % 2 ? '#ffb84d' : '#ffd34d', `transform="rotate(${k * 30})"`)).join(''))
  + demi(0, 0, 38, '#ffd95e', '#ffc93c') + G('haie-regard', G('haie-yeux', C(-12, -4, 3.5, o) + C(12, -4, 3.5, o))) + bouches + sourcils + G('haie-joues', E(-21, 6, 6, 4, '#ff9d5c') + E(21, 6, 6, 4, '#ff9d5c')) + g(27, -14, H('M0 -8Q6 1 0 5Q-6 1 0 -8z', '#5fa8d3', 'class="haie-sueur"')))));

// ——— Le baromètre ———
const sec=(a,b,c)=>{const p=t=>[n1(Math.cos(t*Math.PI/180)*50),n1(Math.sin(t*Math.PI/180)*50)],[x,y]=p(a),[u,v]=p(b);return H(`M0 0L${x} ${y}A50 50 0 0 1 ${u} ${v}z`,c)};
const barometre = demi(0,0,68,'#b98a4a','#99703a')+C(0,0,55,'#fff')+['#ffd34d','#ffb84d','#e8552f','#8b9eae','#5d6f80'].map((c,k)=>sec(-180+k*36,-180+(k+1)*36,c)).join('')+C(0,0,24,'#fff')+g(-37,-13,N(8).map(k=>L('M0 -7V-10','#b93d1e',2,`transform="rotate(${k*45})"`)).join('')+C(0,0,5,'#b93d1e'),.9)+H('M39 -24L32 -12H38L34 -2L45 -15H39L44 -24z','#ffd34d')+'<g class="haie-aiguille">'+H('M-5 4L0 -47L0 4z','#33413c')+H('M5 4L0 -47L0 4z','#1f2a26')+'</g>'+C(0,0,8,'#99703a')+L('M-20 27H20M-12 37H12','#e3cda4',4);

// ——— Le fond : petits nuages blancs, collines, maison et son jardin ———
const petitNuage = (k, x, y, s) => couche(`haie-blanc k${k}`, x, y, 100, 50, g(x + 50, y + 30, E(0, 8, 42, 11, '#fff') + C(-14, 0, 15, '#fff') + C(10, -5, 19, '#fff') + H('M10 -24A19 19 0 0 1 10 14z', '#eaf6fb'), s));
const volet = (x, y) => R(x - 15, y, 6, 20, '#3f8f8a') + R(x + 9, y, 6, 20, '#357a76');
const fenetre = (x, y) => R(x - 10, y - 1, 20, 22, '#fffaf0') + R(x - 8, y + 1, 16, 18, '#8fd0ea') + H(`M${x - 8} ${y + 19}L${x + 8} ${y + 1}V${y + 19}z`, '#6bb7d6') + R(x - 1, y + 1, 2, 18, '#fffaf0') + volet(x, y)
  + R(x - 12, y + 21, 24, 5, '#b98a4a') + [-8, -3, 3, 8].map((d, k) => C(x + d, y + 20, 3, k % 2 ? '#e8552f' : '#ffb0b8')).join('');
const maison = H('M-72 0V-50L-38 -88L-4 -50V0z', '#fff3dc') + R(-4, -50, 82, 50, '#efdcb6') + R(-72, -6, 68, 6, '#d9c39a') + R(-4, -6, 82, 6, '#c9b085')     // murs et soubassement
  + R(42, -112, 14, 30, '#d9a06a') + R(49, -112, 7, 30, '#b98352') + R(39, -115, 20, 5, '#99703a')                                                       // cheminée
  + H('M-38 -94H56L86 -46H0z', '#d14a28') + H('M-38 -94L0 -46H6L-34 -94z', '#b93d1e') + L('M-20 -82H62M-10 -70H70M0 -58H77', '#b93d1e', 2, 'opacity=".55"')   // toit
  + H('M-38 -98L-82 -48L-76 -43L-38 -86L-1 -43L5 -48z', '#e8552f')
  + C(-38, -62, 8, '#fffaf0') + C(-38, -62, 6, '#8fd0ea') + H('M-38 -68A6 6 0 0 1 -38 -56z', '#6bb7d6')
  + H('M-27 0V-27A10 10 0 0 1 -7 -27V0z', '#3f8f8a') + H('M-17 0V-37A10 10 0 0 1 -7 -27V0z', '#357a76') + C(-11, -15, 1.8, '#ffd34d') + R(-31, -2, 28, 4, '#d9c39a')
  + fenetre(-52, -36) + fenetre(18, -36) + fenetre(54, -36)
  + C(-70, -7, 9, '#7dbb5d') + C(-60, -5, 7, '#6cae55') + C(74, -6, 9, '#6cae55') + C(83, -4, 7, '#5f9f4d');
const fumee = couche('haie-fumee', 600, 120, 60, 70, N(3).map(k => g(634, 180, C(0, 0, 6, '#fff', `class="haie-bouffee" style="animation-delay:${-k * 1.6}s"`))).join(''));
const rond = (x, y, s) => g(x, y, E(2, 1, 20, 4, '#9ccb72') + R(-3, -16, 6, 17, '#8f6535') + demi(0, -32, 21, '#9fd07a', '#86bd62') + demi(-10, -22, 13, '#94c86f', '#86bd62'), s);
const cypres = (x, y, s) => g(x, y, E(2, 1, 12, 3, '#9ccb72') + R(-2, -6, 4, 7, '#8f6535') + H('M0 -74Q-15 -30 -10 -5H10Q15 -30 0 -74z', '#6cae55') + H('M0 -74Q15 -30 10 -5H0z', '#5f9f4d'), s);
const ciel = couche('', 0, 0, 800, 440, '<defs><clipPath id="haie-droite"><rect x="3" y="-60" width="80" height="120"/></clipPath></defs>' + R(0, 0, 800, 440, '#cfeaf6'));
const grisaille = couche('haie-gris', 0, 0, 800, 440, H('M-900 0H204L34 440H-900z', '#aac6d6'));
const collines = couche('', 0, 0, 800, 440, H('M0 262Q110 206 250 250T520 236T800 214V440H0z', '#cde6b4') + cypres(372, 262, 0.55) + cypres(390, 263, 0.72) + cypres(408, 264, 0.5)
  + H('M0 300Q200 226 420 272T800 246V440H0z', '#b7dc8f') + H('M572 276Q600 276 606 276Q600 310 660 354H560Q566 310 590 276z', '#eadcb8')
  + cypres(508, 279, 0.9) + g(606, 276, maison, 0.84) + rond(722, 270, 0.95) + cypres(752, 266, 0.85) + rond(784, 264, 0.8) + rond(462, 284, 0.75)
  + N(5).map(k => R(686 + k * 24, 280 - k * 2, 5, 18, '#fffaf0') + R(686 + k * 24, 284 - k * 2, 24, 3, '#fffaf0')).join('')
  + R(0, 352, 800, 88, '#97c96f') + R(0, 408, 800, 34, '#84b95e') + R(4, 386, 792, 20, '#b98a4a', 'rx="10"') + R(4, 396, 792, 10, '#99703a', 'rx="5"') + g(716, 92, barometre, 1.1));

// De 0 (l'orage est loin) à 1 (il est arrivé), quel que soit le nombre d'erreurs permises du niveau.
export const avance = (orage, max) => Math.max(0, Math.min(1, orage / max));
// Le chemin du nuage, la descente du soleil (en % de la scène) et l'aiguille du baromètre.
const variables = (orage, max) => { const a = avance(orage, max); return { '--orage': n1(a * 500), '--soleil': n1(a * 125), '--peur': Math.round(a * 100) / 100, '--aiguille': `${n1(a * 180 - 90)}deg` }; };
export const styleOrage = (orage, max) => Object.entries(variables(orage, max)).map(([k, v]) => `${k}:${v}`).join(';');
// L'humeur du soleil : 0 il sourit… 4 il a vraiment peur. Haie terminée : il est soulagé, il sourit de nouveau.
export const humeurSoleil = (plantes, orage, max) => (plantes >= PLACES ? 0 : Math.ceil(avance(orage, max) * 4));
export const texteScene = (plantes, orage, max) => `${plantes} petite${plantes > 1 ? 's' : ''} bête${plantes > 1 ? 's' : ''} à l’abri dans la haie sur ${PLACES}, orage ${orage} sur ${max}`;

export function dessinRefuge(plantes, orage, max) {
  return `<div class="scene-haie" role="img" aria-label="${texteScene(plantes, orage, max)}" data-humeur="${humeurSoleil(plantes, orage, max)}" style="${styleOrage(orage, max)}">`
    + ciel + petitNuage(1, 250, 40, 0.9) + petitNuage(2, 560, 24, 0.7) + grisaille + soleil + fumee + collines
    + N(PLACES).map(i => place(i, i < plantes)).join('') + nuage + '</div>';
}
// Après une réponse : la même scène change d'état. Un arbuste de plus pousse, un cran d'orage de plus gronde.
export function majRefuge(scene, plantes, orage, max) {
  if (!scene) return;
  scene.querySelectorAll('.haie-place').forEach((p, i) => { if (i < plantes && !p.classList.contains('plante')) p.classList.add('plante', 'pousse'); });
  const v = variables(orage, max);
  if (scene.style.getPropertyValue('--aiguille') !== v['--aiguille']) { scene.classList.remove('gronde'); void scene.offsetWidth; scene.classList.add('gronde'); }
  for (const [k, x] of Object.entries(v)) scene.style.setProperty(k, x);
  scene.dataset.humeur = humeurSoleil(plantes, orage, max);
  if (plantes >= PLACES) scene.style.setProperty('--peur', 0);
  scene.classList.toggle('fete', plantes >= PLACES);
  scene.setAttribute('aria-label', texteScene(plantes, orage, max));
}
