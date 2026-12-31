// Les 19 arbres au style d'origine du site : aplats, aucun trait noir, trois tons ; la silhouette vient du port réel.
// Même fonction que js/jeu/arbres.js (dessinArbre) ; les arbustes, haies et fleurs gardent le dessin du site.
import { dessinArbre as dessinOrigine } from './arbres-origine.js';
import { ESPECES } from './regles.js';
import { melange, teinte } from './iso.js';
const ECH = [0.46, 0.73, 1];
export const n = v => +v.toFixed(1);
export const alea = g => { let s = g * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
export const P = (d, c) => d ? `<path d="${d}" fill="${c}"/>` : '';
export const L = (d, c, w) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
export const rond = (x, y, r, ry = r) => `M${n(x - r)} ${n(y)}a${r} ${ry} 0 1 0 ${n(2 * r)} 0a${r} ${ry} 0 1 0 ${n(-2 * r)} 0z`;
// contour doux passant par des points (courbe fermée)
const doux = p => { const m = p.length; let d = `M${n(p[0][0])} ${n(p[0][1])}`; for (let k = 0; k < m; k++) { const a = p[(k + m - 1) % m], b = p[k], c = p[(k + 1) % m], e = p[(k + 2) % m]; d += `C${n(b[0] + (c[0] - a[0]) / 5)} ${n(b[1] + (c[1] - a[1]) / 5)} ${n(c[0] - (e[0] - b[0]) / 5)} ${n(c[1] - (e[1] - b[1]) / 5)} ${n(c[0])} ${n(c[1])}`; } return d + 'z'; };
// une masse de feuillage : quelques lobes larges et inégaux, jamais un cercle ; plat = dessous aplati (étages)
export const masse = (x, y, rx, ry, g, plat = 0) => { const r = alea(g), m = Math.max(6, Math.min(9, Math.round((rx + ry) / 3))), p = [], a0 = r(); for (let k = 0; k < m; k++) { const a = (k + a0 + (r() - .5) * .45) / m * 6.283, w = .9 + r() * .1, q = Math.sin(a); p.push([x + Math.cos(a) * rx * w, y + q * ry * w * (q > 0 ? 1 - plat : 1), a]); } let d = `M${n(p[0][0])} ${n(p[0][1])}`; for (let k = 0; k < m; k++) { const b = p[k], c = p[(k + 1) % m], a = (b[2] + (k === m - 1 ? c[2] + 6.283 : c[2])) / 2, q = Math.sin(a), f = 1.34; d += `Q${n(x + Math.cos(a) * rx * f)} ${n(y + q * ry * f * (q > 0 ? 1 - plat : 1))} ${n(c[0])} ${n(c[1])}`; } return d + 'z'; };
export const tronc = (h, a, b, c, x = 0) => P(`M${-a / 2 - 1} 0Q${-a / 2} ${-h * .12} ${n(-a / 2 * .85)} ${-h * .3}L${n(x - b / 2)} ${-h}H${n(x + b / 2)}L${n(a / 2 * .85)} ${-h * .3}Q${a / 2} ${-h * .12} ${a / 2 + 1} 0z`, c) + P(`M${n(a * .08)} 0L${n(x + b * .08)} ${-h}H${n(x + b / 2)}L${n(a / 2 * .85)} ${-h * .3}Q${a / 2} ${-h * .12} ${a / 2 + 1} 0z`, teinte(c, .8));
const branches = (l, c) => l.map(([w, d]) => L(d, c, w)).join('');
// m : masses [x, y, demi-largeur, demi-hauteur, couleur 0/1/2] ; t : tronc [hauteur, bas, haut, dérive] ; b : branches ; fl : fleurs
export const A = {
  pin: { sol: 13, tr: '#b06a42', t: [52, 5, 3, 2], b: [[2.4, 'M1 -32L13 -41M1 -36L-12 -43']], m: [[13, -43, 13, 6.5], [-12, -46, 14, 7], [2, -57, 17, 8.5]], plat: .4 },
  bouleau: { sol: 11, tr: '#f2efe6', t: [56, 4.6, 1.8, -1], b: [[1.4, 'M0 -22L8 -30M0 -26L-8 -33']], m: [[-6, -33, 9, 9], [7, -36, 9, 9], [0, -48, 11, 11], [1, -61, 6.500, 8]], pend: 1 },
  hetre: { sol: 16, tr: '#a39e94', t: [34, 6.5, 3.5], b: [[2, 'M0 -14L-10 -24M0 -15L10 -25']], m: [[-10, -29, 13, 10], [11, -30, 12, 10], [0, -42, 18, 13], [0, -56, 11, 9]] },
  chene: { sol: 20, t: [22, 9, 7.500], b: [[4, 'M-1 -15Q-10 -19 -20 -27M1 -15Q10 -19 20 -28']], m: [[-19, -32, 13, 9], [19, -33, 13, 9], [0, -36, 15, 9], [-7, -46, 17, 11], [9, -47, 15, 10]] },
  erable: { sol: 16, t: [30, 6, 3.5], b: [[2.2, 'M0 -14L-10 -24M0 -15L10 -25']], c: ['#c8572e', '#d9702f'], m: [[-11, -30, 12, 9.500, 0], [12, -31, 12, 9.500, 0], [0, -43, 17, 12, 0], [3, -54, 11, 8.500, 1]] },
  olivier: { sol: 16, tors: 1, t: [18, 11, 8, -2], b: [[3.400, 'M-1 -14Q-8 -18 -14 -24M0 -14Q7 -17 13 -25']], m: [[-14, -28, 12, 8], [13, -29, 12, 8], [-2, -36, 16, 9.500]] },
  pommier: { sol: 15, t: [18, 5.5, 4.5], b: [[2.6, 'M0 -12Q-7 -16 -13 -22M0 -12Q7 -16 13 -23']], m: [[-12, -26, 13, 9], [13, -27, 12, 9], [0, -36, 16, 11]], fl: [2.3, [[-18, -28], [-9, -32], [-12, -22], [-5, -41], [1, -33], [8, -39], [18, -29], [10, -25], [0, -24]]] },
  mimosa: { sol: 14, t: [14, 5, 4], b: [[2.6, 'M0 -10Q-5 -20 -11 -29M0 -10Q5 -20 11 -30']], m: [[-10, -33, 12, 9], [11, -35, 12, 9.500], [0, -45, 14, 11]], gr: [[-15, -34], [-5, -36], [-9, -27], [-7, -47], [2, -52], [3, -42], [15, -38], [9, -31], [10, -47]] },
  cerisier: { sol: 17, tr: '#6b4a40', t: [16, 6, 5], b: [[3, 'M0 -13Q-6 -22 -16 -31M0 -13Q6 -22 16 -32']], m: [[-17, -34, 14, 7.500], [17, -35, 14, 7.500], [0, -42, 20, 9.500]], fl: [1.8, [[-23, -36], [-14, -32], [-9, -43], [-1, -38], [7, -46], [11, -37], [20, -33], [24, -38], [1, -47]]] },
  judee: { sol: 14, tr: '#5e4036', t: 0, b: [[3.4, 'M-1 0Q-5 -12 -11 -25M0 0Q1 -14 -1 -30M1 0Q6 -12 11 -26']], m: [[-11, -30, 12, 8.500], [12, -31, 11, 8.500], [0, -39, 14, 9.500]], fl: [1.7, [[-5, -12], [-7, -19], [5, -12], [7, -20], [0, -17], [-15, -32], [-6, -41], [4, -36], [14, -33], [-5, -30]]] },
  erablejapon: { sol: 14, tr: '#5e4036', t: 0, b: [[3, 'M-1 0Q-3 -9 -12 -16M1 0Q4 -9 12 -18']], c: ['#b8202e', '#8e1a28', '#d8402e'], m: [[-12, -19, 15, 6.500, 1], [13, -21, 14, 6.500, 0], [0, -30, 16, 7.500, 2]], plat: .35 },
  liquidambar: { sol: 13, t: [26, 5.5, 3.5], c: ['#e08a2a', '#b8302a', '#8a3a7a'], m: [[-8, -25, 12, 9, 1], [9, -27, 11, 9, 2], [0, -39, 14, 11, 0], [1, -54, 9.500, 10, 1], [1, -65, 5, 7, 0]] },
  magnolia: { sol: 15, tr: '#8a8074', t: [14, 5, 3.5], m: [[-9, -19, 14, 9], [10, -20, 13, 9], [0, -33, 15, 11], [0, -47, 9.500, 9.500]], gf: [[-13, -20], [9, -18], [-5, -33], [8, -36], [0, -49]] },
  ginkgo: { sol: 11, tr: '#8a745c', t: [40, 5.5, 2.500, 1], b: [[2, 'M0 -18L-9 -28M0 -22L10 -31']], c: ['#f0c43a', '#e0ab28'], m: [[-7, -32, 11, 7.500, 1], [9, -36, 11, 8, 0], [-1, -48, 11, 10, 0], [2, -62, 7, 9, 0]] },
  jacaranda: { sol: 18, t: [20, 5, 4], b: [[3, 'M0 -16Q-6 -27 -16 -35M0 -16Q7 -27 16 -36']], m: [[-17, -39, 15, 8], [17, -40, 15, 8], [0, -47, 21, 10]], plat: .3, fl: [1.8, [[-24, -41], [-13, -40], [-8, -51], [2, -46], [11, -51], [16, -39], [26, -41]]] },
  sequoia: { sol: 15, tr: '#9a4f2e', t: [46, 13, 6], rai: 1, m: [[-6, -36, 11, 7.500], [7, -41, 10, 7.500], [-3, -53, 11, 10], [2, -67, 8.500, 10], [0, -80, 4.500, 8]] },
};
export function feuillage(base, fatigue) { let c = melange(base, '#d9b23c', Math.min(1, fatigue * 1.5)); if (fatigue > .55) c = melange(c, '#9a6b3a', Math.min(1, (fatigue - .55) * 1.8)); return c; }
// lumière dans la couleur de l'arbre : vert tendre pour les verts, simple éclaircie pour les autres
const eclaire = c => { const v = parseInt(c.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255; return g >= r && g >= b ? melange(c, '#a6e052', .3) : teinte(c, 1.16); };
export const tons = c => [teinte(c, .76), c, eclaire(c)];
export const SOLS = { sapin: 13, cypres: 9, saule: 20 }, LIBRES = {};
export const PARTS = {
  // sapin : cinq étages qui retombent, bord en dents larges
  sapin(f) { const [so, , cl] = tons(f); let s = tronc(9, 4.5, 4, '#7a5230'); [[17, 7, 24], [14.500, 18, 23], [11.500, 30, 21], [8, 42, 24]].forEach(([l, b, h]) => { const bas = [[l, -b], [l * .6, -b + 2.500], [l * .5, -b - .5], [0, -b + 3.500], [-l * .5, -b - .5], [-l * .6, -b + 2.500], [-l, -b]].map(p => p.map(n).join(' ')); s += P(`M0 ${-b - h}Q${n(l * .52)} ${-b - 7} ${bas.join('L')}Q${n(-l * .52)} ${-b - 7} 0 ${-b - h}z`, f) + P(`M0 ${-b - h}Q${n(l * .52)} ${-b - 7} ${bas.slice(0, 4).join('L')}z`, so) + P(`M0 ${-b - h}Q${n(-l * .52)} ${-b - 7} ${-l} ${-b}L${n(-l * .62)} ${n(-b - 2)}z`, cl); }); return s; },
  // cyprès : une flamme serrée, avec quelques mèches
  cypres(f) { const [so, , cl] = tons(f); return tronc(7, 3.6, 3, '#7a5230') + P('M0 -66C5 -52 9 -34 8.500 -20C8 -10 4 -5 0 -4C-4 -5 -8 -10 -8.500 -20C-9 -34 -5 -52 0 -66z', f) + P('M0 -66C5 -52 9 -34 8.500 -20C8 -10 4 -5 0 -4C4 -16 -1 -26 2 -38C3 -48 1 -56 0 -66z', so) + L('M-5 -14Q-6.500 -24 -4 -34M-2 -30Q-3 -40 -1 -50', cl, 1.500); },
  // saule : tronc visible au centre, longs rameaux en mèches jusqu'au sol
  saule(f) { const [so, , cl] = tons(f), m = ([x, bas, w, z]) => `M${x - w} -46Q${n(x - w + z * 7)} -26 ${n(x + z * 3)} ${bas}Q${n(x + w + z * 6)} -26 ${x + w} -46z`; return P([[-12, -8, 5, -1], [-5, -15, 4, -1], [5, -14, 4, 1], [12, -8, 5, 1]].map(m).join(''), teinte(f, .66)) + tronc(36, 7, 5, '#7a5f45') + P([[-14, -5, 5, -1], [-8, -12, 4, -1], [14, -6, 5, 1], [8, -13, 4, 1]].map(m).join(''), so) + P([[-18, -3, 5, -1], [-11, -9, 3.500, -1], [18, -4, 5, 1], [11, -10, 3.500, 1]].map(m).join(''), f) + P(masse(0, -46, 21, 12, 5, .05), f) + P(masse(-4, -51, 14, 5.500, 9, .2), cl); },
};
export function dessinArbre(cle, stade = 2, fatigue = 0, graine = 0) {
  const v = A[cle], part = PARTS[cle]; if (LIBRES[cle]) return LIBRES[cle](stade, fatigue); if (!v && !part) return dessinOrigine(cle, stade, fatigue, graine);
  const e = ESPECES[cle], f = feuillage(e.couleur, fatigue), sol = v?.sol ?? SOLS[cle];
  let s = `<ellipse cx="0" cy="0" rx="${sol}" ry="${n(sol * .42)}" fill="rgba(0,0,0,.18)"/>`;
  const fleurit = fatigue < .5 && stade > 0;
  if (part) s += part(f, fleurit); else {
    const tr = v.tr ?? e.tronc ?? '#7a5230', som = teinte(tr, .88);
    if (v.b) s += branches(v.b, som);
    if (v.t) s += tronc(v.t[0], v.t[1], v.t[2], tr, v.t[3] ?? 0);
    if (cle === 'bouleau') s += L('M-1.500 -7h2.500M0 -14h2M-1.500 -21h2M0 -28h1.500M-1.200 -41h1.500', '#3a3a3a', 1.200);
    if (v.rai) s += L('M-3 -3L-1.500 -30M1 -3L.5 -32', teinte(tr, .78), 1);
    if (v.tors) s += L('M-2 -2Q1 -8 -2 -14', teinte(tr, .78), 1.200);
    if (v.ecorce) s += v.ecorce;
    const cs = (v.c ?? [e.couleur]).map(c => feuillage(c, fatigue)), k = v.plat ?? 0;
    const m = fatigue > .6 && !v.plein ? v.m.filter((_, i) => i % 2 === 0) : v.m;
    // trois passes, donc trois aplats : l'ombre (silhouette entière), le ton moyen, la lumière en haut à gauche
    const passe = fn => { const par = new Map(); m.forEach((q, i) => { const c = cs[q[4] ?? 0], [col, d] = fn(q, i, tons(c)); if (d) par.set(col, (par.get(col) ?? '') + d); }); return [...par].map(([c, d]) => P(d, c)).join(''); };
    const g = cle.length * 17;
    s += passe((q, i, t) => [t[0], masse(q[0], q[1], q[2], q[3], g + i, k)]);
    if (v.pend) s += L(m.slice(0, 3).map(q => `M${q[0] - 4} ${q[1] + 4}v9M${q[0] + 3} ${q[1] + 5}v8`).join(''), f, 1.800);
    s += passe((q, i, t) => [t[1], masse(q[0] - q[2] * .07, q[1] - q[3] * .16, q[2] * .87, q[3] * .8, g + i, k)]);
    s += passe((q, i, t) => [t[2], masse(q[0] - q[2] * .2, q[1] - q[3] * .38, q[2] * .6, q[3] * .46, g + i + 40, k)]);
    if (v.dessus && fleurit) s += v.dessus;
    if (fleurit) {
      if (v.fl) s += P(v.fl[1].map(([x, y]) => rond(x, y, v.fl[0])).join(''), e.fleurs);
      if (v.gr) s += P(v.gr.map(([x, y]) => rond(x, y - 1.700, 1.500) + rond(x - 1.600, y + .8, 1.500) + rond(x + 1.600, y + .8, 1.500)).join(''), e.fleurs);
      if (v.gf) s += P(v.gf.map(([x, y]) => `M${x} ${y + 3}Q${x - 6} ${y + 1} ${x - 4.500} ${y - 3}L${x - 1.800} ${y - 1}L${x} ${y - 5}L${x + 1.800} ${y - 1}L${x + 4.500} ${y - 3}Q${x + 6} ${y + 1} ${x} ${y + 3}z`).join(''), e.fleurs) + P(v.gf.map(([x, y]) => rond(x, y + .3, 1.100)).join(''), '#e3a5bd');
    }
  }
  s = `<g transform="scale(${ECH[stade] ?? 1})">${s}</g>`;
  for (let i = 0, t = Math.round(fatigue * 6); i < t; i++) { const a = (graine * 7 + i * 2.3) % 6.28, r = 8 + ((i * 5 + graine) % 9); s += `<ellipse cx="${n(Math.cos(a) * r)}" cy="${n(Math.sin(a) * r * .45)}" rx="2.600" ry="1.400" fill="#d9a72c"/>`; }
  if (fatigue > .3 && stade > 0) for (let i = 0; i < 2; i++) s += `<ellipse class="feuille-tombe" style="animation-delay:${((graine + i) % 5) * .9}s" cx="${i ? 8 : -9}" cy="${e.categorie === 'fleurs' ? -14 : -30}" rx="2.600" ry="1.500" fill="#d9a72c"/>`;
  return s;
}
