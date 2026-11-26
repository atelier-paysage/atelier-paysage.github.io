// Les allées de la forêt : une case = une matière (sable, gravier, béton, pavés, dalles, pierres, autobloquants, opus incertum).
// Chaque matière a sa couleur et sa petite texture, dessinée dans le losange de la case.
import { point, poly, teinte } from './iso.js';
import { MATIERES } from './regles.js';

const hasard = (i, j, k = 0) => { const s = Math.sin(i * 91.7 + j * 47.3 + k * 13.1) * 43758.5453; return s - Math.floor(s); };
const ligne = (a, b, couleur, largeur = 1) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${couleur}" stroke-width="${largeur}"/>`;
const p = (x, y) => point(x, y).split(',').map(Number);

// x, y : coin haut de la case sur le terrain.
export function dessinerAllee(matiere, x, y) {
  const m = MATIERES[matiere] ?? MATIERES.sable;
  const c = m.couleur, fonce = teinte(c, 0.78), clair = teinte(c, 1.18);
  let s = poly([point(x + 0.02, y + 0.02), point(x + 0.98, y + 0.02), point(x + 0.98, y + 0.98), point(x + 0.02, y + 0.98)], c, `stroke="${fonce}" stroke-width=".8"`);
  if (matiere === 'sable' || matiere === 'gravier') {
    const n = matiere === 'sable' ? 7 : 16;
    for (let k = 0; k < n; k++) {
      const [px, py] = p(x + 0.1 + hasard(x, y, k) * 0.8, y + 0.1 + hasard(y, x, k + 5) * 0.8);
      s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${matiere === 'sable' ? 0.9 : 1.3}" fill="${k % 3 ? fonce : clair}"/>`;
    }
  } else if (matiere === 'beton') {
    s += ligne(p(x + 0.5, y + 0.02), p(x + 0.5, y + 0.98), fonce, 0.8);
  } else if (matiere === 'pave') {
    for (const t of [1 / 3, 2 / 3]) s += ligne(p(x + t, y + 0.02), p(x + t, y + 0.98), fonce) + ligne(p(x + 0.02, y + t), p(x + 0.98, y + t), fonce);
  } else if (matiere === 'dalle') {
    s += ligne(p(x + 0.5, y + 0.02), p(x + 0.5, y + 0.98), fonce, 1.2) + ligne(p(x + 0.02, y + 0.5), p(x + 0.98, y + 0.5), fonce, 1.2);
    s += poly([point(x + 0.06, y + 0.06), point(x + 0.46, y + 0.06), point(x + 0.46, y + 0.2), point(x + 0.06, y + 0.2)], clair, 'opacity=".6"');
  } else if (matiere === 'pierre') {                 // pierres irrégulières (opus incertum) séparées par des joints
    const pierres = [[[0.08, 0.08], [0.5, 0.06], [0.45, 0.42], [0.1, 0.48]], [[0.55, 0.08], [0.92, 0.1], [0.9, 0.5], [0.52, 0.45]],
      [[0.08, 0.55], [0.48, 0.5], [0.42, 0.92], [0.1, 0.9]], [[0.55, 0.52], [0.9, 0.56], [0.92, 0.92], [0.48, 0.94]]];
    pierres.forEach((pp, k) => { s += poly(pp.map(([a, b]) => point(x + a, y + b)), k % 2 ? clair : teinte(c, 1.06), `stroke="${fonce}" stroke-width=".7"`); });
  } else if (matiere === 'autobloquant') {           // pavés autobloquants : rangées décalées, teintes un peu mêlées
    const rangs = 4, parRang = 2;
    for (let r = 0; r < rangs; r++) {
      const decale = r % 2 ? 0.25 : 0;
      for (let k = -1; k < parRang; k++) {
        const a = Math.max(0.03, decale + k * 0.5 + 0.03), b = Math.min(0.97, decale + (k + 1) * 0.5 - 0.03);
        if (b - a < 0.08) continue;
        const v0 = r / rangs + 0.03, v1 = (r + 1) / rangs - 0.03;
        const teinteBloc = teinte(c, 0.9 + hasard(x + a, y + r, 3) * 0.22);
        s += poly([point(x + a, y + v0), point(x + b, y + v0), point(x + b, y + v1), point(x + a, y + v1)], teinteBloc, `stroke="${fonce}" stroke-width=".6"`);
      }
    }
  } else if (matiere === 'opus') {                   // opus incertum : dalles de pierre aux formes irrégulières
    const n = 3, g = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const bordI = i === 0 || i === n, bordJ = j === 0 || j === n;
      const ji = bordI ? 0 : (hasard(x + i, y + j, 1) - 0.5) * 0.18, jj = bordJ ? 0 : (hasard(x + j, y + i, 2) - 0.5) * 0.18;
      g[i * (n + 1) + j] = [Math.min(0.98, Math.max(0.02, i / n + ji)), Math.min(0.98, Math.max(0.02, j / n + jj))];
    }
    const couleurs = ['#d9c9a3', '#c9b48a', '#bfb5a3', '#e2d6bb', '#b8a07a'];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const coins = [g[i * (n + 1) + j], g[(i + 1) * (n + 1) + j], g[(i + 1) * (n + 1) + j + 1], g[i * (n + 1) + j + 1]];
      const cx = coins.reduce((t, q) => t + q[0], 0) / 4, cy = coins.reduce((t, q) => t + q[1], 0) / 4;
      const retrait = coins.map(([a, b]) => [a + (cx - a) * 0.12, b + (cy - b) * 0.12]);   // le joint entre les pierres
      s += poly(retrait.map(([a, b]) => point(x + a, y + b)), couleurs[Math.floor(hasard(x + i, y + j, 7) * couleurs.length)], `stroke="${teinte(c, 0.7)}" stroke-width=".5"`);
    }
  }
  return s;
}
