// Le « Mot juste » de JOUR : une guinguette au bord de l'eau (demande d'Anthony, 01/01/2027), en aplats du site.
// Buvette à limonades et auvent rayé, fanions, tables à nappe à carreaux sous les parasols, rivière et barque. Rien derrière la définition.
import { C, E, G, P, R, arbre, fleur, n1, nuage, svg, vole } from './mot-juste-decor.js';

const VERTS = ['#7db65a', '#5f9f4d', '#a5d382'];
// Une ficelle de fanions entre deux points, avec un creux.
function fanions([x1, y1], [x2, y2], creux, n) {
  const p = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + creux * 4 * t * (1 - t)], tons = ['#e8552f', '#ffd34d', '#fff8ee', '#4f8fc4', '#5f9f4d'];
  let s = `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + creux * 2} ${x2} ${y2}" fill="none" stroke="#7a5a36" stroke-width="2"/>`;
  for (let i = 0; i < n; i++) { const [x, y] = p((i + .5) / n); s += P(`M${n1(x - 7)} ${n1(y)}H${n1(x + 7)}L${n1(x)} ${n1(y + 16)}z`, tons[i % tons.length]); }
  return s;
}
const buvette = (() => {
  let s = E(500, 566, 104, 12, '#4f8f45') + R(428, 452, 144, 112, '#8a5a34') + R(528, 452, 44, 112, '#73492a') + R(438, 462, 124, 50, '#4b3222')
    + [450, 466, 482, 518, 534, 550].map((x, i) => P(`M${x - 6} 490H${x + 6}L${x + 4} 510H${x - 4}z`, ['#ffe27a', '#f79ab0', '#b9dc93'][i % 3]) + P(`M${x + 1} 490H${x + 6}L${x + 4} 510H${x + 1}z`, ['#f0c648', '#e07690', '#93c26a'][i % 3]) + P(`M${x} 492L${x + 4} 478`, 'none', 'stroke="#fff8ee" stroke-width="2"')).join('');
  s += R(420, 510, 160, 10, '#e0bb86') + R(530, 510, 50, 10, '#c99a58') + R(428, 520, 144, 44, '#d9ab68') + R(528, 520, 44, 44, '#b98a4a') + [452, 476, 500, 524, 548].map(x => R(x, 520, 2, 44, '#a5763a')).join('');
  for (let i = 0; i < 8; i++) { const x = 412 + i * 22, c = i % 2 ? ['#fff8ee', '#e3dccb'] : ['#e8552f', '#c23f1d'], haut = a => 432 + (a - 412) * (136 / 176); s += P(`M${n1(haut(x))} 424H${n1(haut(x + 22))}L${x + 22} 462a11 9 0 0 1 -22 0z`, c[i > 4 ? 1 : 0]); }
  return s + '<g class="mj-enseigne">' + R(442, 527, 116, 30, '#3f7a3c', 5) + R(528, 527, 30, 30, '#2f6230', 5) + '<text x="500" y="548" text-anchor="middle" font-size="17" font-weight="700" fill="#fff8ee">Guinguette</text></g>';
})();
const table = (x, y, [a, b]) => { let c = ''; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) c += R(x - 30 + i * 10, y - 30 + j * 7, 10, 7, i > 3 ? '#c23f1d' : '#e8552f');
  return E(x, y + 20, 40, 6, '#4f8f45') + R(x - 2, y - 92, 4, 110, '#b98a4a') + P(`M${x - 50} ${y - 78}Q${x - 40} ${y - 112} ${x} ${y - 114}Q${x + 40} ${y - 112} ${x + 50} ${y - 78}z`, a) + P(`M${x - 17} ${y - 78}Q${x - 14} ${y - 106} ${x} ${y - 114}Q${x + 14} ${y - 106} ${x + 17} ${y - 78}z`, '#fff8ee') + P(`M${x + 17} ${y - 78}Q${x + 14} ${y - 106} ${x} ${y - 114}Q${x + 40} ${y - 112} ${x + 50} ${y - 78}z`, b)
    + R(x - 22, y - 10, 5, 29, '#8a6238') + R(x + 17, y - 10, 5, 29, '#64452a') + R(x - 30, y - 30, 60, 21, '#fff8ee') + c + R(x - 14, y - 41, 8, 11, '#ffd34d', 2) + R(x + 6, y - 41, 8, 11, '#f0805a', 2); };
const barque = G('translate(715 458)', `<g class="mj-nuage">${P('M-38 -6H38Q30 10 18 10H-20Q-32 10 -38 -6z', '#e8552f') + P('M14 -6H38Q30 10 18 10H10z', '#c23f1d') + R(-38, -8, 76, 4, '#fff8ee', 2) + '<path d="M-6 -14L-26 12M8 -14L30 12" stroke="#b98a4a" stroke-width="3"/>'}</g>`);
const TONS = [['#e8552f', '#bd3d1d'], ['#fff8ee', '#dfd5c6'], ['#ffd34d', '#e6ae2a']];
const papillon = (x, y, a, b) => E(x - 6, y - 3, 6, 5, a, `transform="rotate(30 ${x - 6} ${y - 3})"`) + E(x + 6, y - 3, 6, 5, b, `transform="rotate(-30 ${x + 6} ${y - 3})"`) + R(x - 1, y - 6, 2, 11, '#4a3524', 1);

export const fondJour = svg('0 0 1000 620', R(0, 0, 1000, 620, '#cfeaf6') + '<g class="mj-astre">' + C(860, 165, 88, '#ffeeb0') + C(860, 165, 50, '#ffd34d') + P('M860 115A50 50 0 0 1 860 215Q894 165 860 115z', '#f5bd35') + '</g>'
  + G('translate(130 215)', `<g class="mj-nuage">${nuage('#fff', '#e0eff6')}</g>`) + G('translate(165 330) scale(.5)', `<g class="mj-nuage">${nuage('#fff', '#e0eff6')}</g>`)
  + P('M0 410Q180 345 400 400T1000 370V620H0z', '#b9dc93') + arbre(270, 440, 34, ...VERTS) + arbre(330, 444, 24, ...VERTS) + arbre(690, 442, 24, ...VERTS) + arbre(745, 440, 34, ...VERTS)
  + P('M0 448Q300 430 560 444T1000 438V490H0z', '#7cc0e0') + P('M60 458h60M250 464h46M360 454h30M610 462h40M800 456h50M900 468h40', 'none', 'stroke="#d5eef8" stroke-width="3" stroke-linecap="round"') + barque
  + P('M0 482Q300 462 560 476T1000 470V620H0z', '#97c96f') + P('M0 556Q300 520 1000 566V620H0z', '#83b95e') + P('M470 566H530L566 620H434z', '#ead9b0') + P('M504 566H530L566 620H516z', '#d8c393')
  + arbre(214, 530, 50, ...VERTS) + arbre(792, 530, 54, ...VERTS) + arbre(905, 500, 34, ...VERTS) + arbre(95, 500, 34, ...VERTS)
  + fanions([216, 434], [432, 426], 14, 12) + fanions([568, 426], [790, 430], 14, 12) + buvette + table(376, 572, ['#4f8fc4', '#33699a']) + table(624, 572, ['#ffd34d', '#e6ae2a'])
  + [[300, 560], [322, 574], [682, 574], [704, 562]].map(([x, y], k) => fleur(x, y, ...TONS[k % 3])).join('')
  + [[180, 385, '#f08fa8', '#d56d89'], [800, 350, '#ffb35c', '#e89038'], [905, 330, '#a678d4', '#8455b5'], [150, 262, '#ffb35c', '#e89038']].map(([x, y, a, b], k) => vole(papillon(x, y, a, b), k)).join(''), 'preserveAspectRatio="xMidYMax slice"');
