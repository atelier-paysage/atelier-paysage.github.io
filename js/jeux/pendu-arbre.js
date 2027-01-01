// L'arbre des quatre saisons du pendu (idée 337, choisi par Anthony le 01/01/2027) : un tronc qui s'évase, des branches qui
// s'affinent, des rameaux dans toute la couronne. Les feuilles sont partagées en 8 vagues, chacune répartie PARTOUT dans
// l'arbre : à chaque erreur il s'éclaircit de façon uniforme (Anthony ne veut pas de « gros paquets »).
// Aucun hasard : le même arbre à chaque fois. Repères : base du tronc en 200,385 ; cadre de 400 × 410.
// Ici, seulement les formes : les couleurs et les fondus sont dans pendu-feuillage.js.
// Chaque vague est elle-même partagée en 4 brins, qui ne planent pas tous pareil quand ils tombent (idée 341).
export const VAGUES = 8, BRINS = 4;
const FEUILLES_PAR_VAGUE = 205, LONGUEUR = 15, LARGEUR = 5.2, SOL = 385;
const BOIS = ['#7d5636', '#5f3f27', '#9c7350'], TONS = [0.34, 0.32, 0.22, 0.12];
const alea = k => { const x = Math.sin((k + 17) * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const f = v => +v.toFixed(1);

// Un point et la direction d'une courbe à quatre points, à l'instant t.
const surCourbe = ([a, b, c, d], t) => { const u = 1 - t; return [0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); };
const direction = ([a, b, c, d], t) => { const u = 1 - t; return [0, 1].map(k => 3 * u * u * (b[k] - a[k]) + 6 * u * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k])); };
// Une branche : elle va de la largeur w0 à w1. ombre : seulement sa moitié droite.
function branche({ pts, w0, w1 }, ombre = false) {
  const gauche = [], droite = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, [x, y] = surCourbe(pts, t), [dx, dy] = direction(pts, t), m = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t ** 0.8) / 2;
    const nx = -dy / m, ny = dx / m, s = nx > 0 || (Math.abs(nx) < 0.15 && ny > 0) ? 1 : -1, g = ombre ? -0.25 : 1;
    gauche.push([x - nx * s * w * g, y - ny * s * w * g]); droite.push([x + nx * s * w, y + ny * s * w]);
  }
  return `M${[...gauche, ...droite.reverse()].map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}z`;
}

// Les huit bouts de branche, et le point du tronc d'où part chacun.
const BOUTS = [[268, 90], [86, 158], [200, 58], [130, 98], [318, 154], [204, 122], [146, 172], [256, 166]];
const DEPARTS = [[262, 192], [140, 196], [201, 150], [146, 206], [258, 200], [204, 178], [166, 234], [226, 238]];
function charpente() {
  const B = [], ajouter = (a, b, c, d, w0, w1) => B.push({ pts: [a, b, c, d], w0, w1 });
  ajouter([199, 372], [190, 330], [206, 300], [200, 250], 33, 21);
  ajouter([197, 290], [186, 248], [160, 236], [140, 196], 17, 8);
  ajouter([203, 284], [214, 244], [244, 232], [262, 192], 16, 8);
  ajouter([200, 256], [194, 214], [210, 170], [200, 124], 16, 6);
  BOUTS.forEach(([x, y], i) => { const [a, b] = DEPARTS[i]; ajouter([a, b], [a + (x - a) * 0.15, b + (y - b) * 0.45], [a + (x - a) * 0.6, b + (y - b) * 0.7], [x, y], 7.5, 3); });
  // Les ramilles : chacune se divise deux fois.
  const ramille = (x, y, a, L, w, n) => {
    const c = (alea(x * 3 + y) - 0.5) * 0.7, x2 = x + Math.cos(a + c * 0.5) * L, y2 = y + Math.sin(a + c * 0.5) * L;
    ajouter([x, y], [x + Math.cos(a - c) * L * 0.35, y + Math.sin(a - c) * L * 0.35], [x + Math.cos(a) * L * 0.7, y + Math.sin(a) * L * 0.7], [x2, y2], w, w * 0.5);
    if (n) { ramille(x2, y2, a - 0.42 - alea(x2) * 0.25, L * 0.74, w * 0.62, n - 1); ramille(x2, y2, a + 0.38 + alea(y2) * 0.3, L * 0.7, w * 0.6, n - 1); }
  };
  BOUTS.forEach(([x, y], i) => {
    const a = Math.atan2(y - 225, x - 200), [u, v] = DEPARTS[i], mx = u + (x - u) * 0.55, my = v + (y - v) * 0.62;
    ramille(x, y, a, 17, 3.2, 2); ramille(x, y, a - 0.9, 15, 2.6, 2); ramille(x, y, a + 0.9, 15, 2.6, 2);
    ramille(mx, my, a - 0.85, 18, 3.2, 2); ramille(mx, my, a + 0.85, 18, 3.2, 2);
  });
  return B;
}

// La couronne : un dôme au bord un peu irrégulier, et des points semés régulièrement dedans.
const bord = a => 1 + 0.055 * Math.sin(3 * a + 1) + 0.06 * Math.sin(5 * a + 2.2) + 0.045 * Math.sin(8 * a + 0.6) + 0.03 * Math.sin(13 * a);
const dansLaCouronne = (x, y) => { const u = (x - 201) / 163, v = (y - 122) / (y > 122 ? 88 : 98); return Math.hypot(u, v) <= bord(Math.atan2(v, u)); };
function semer(nombre, decalage) {
  const points = [];
  for (let i = 1; points.length < nombre; i++) {
    const x = 36 + ((i * 0.7548777 + decalage) % 1) * 332, y = 10 + ((i * 0.5698403 + decalage * 1.7) % 1) * 214;
    if (dansLaCouronne(x, y)) points.push([x + (alea(i + decalage * 99) - 0.5) * 6, y + (alea(i * 3 + decalage * 99) - 0.5) * 6]);
  }
  return points;
}
// Les rameaux poussent depuis les branches vers ces points, pas à pas, pour remplir toute la couronne.
function pousserRameaux(B) {
  const noeuds = [];
  B.slice(1).forEach((b, i) => { for (const k of i < 11 ? [9, 14] : [7, 14]) { const [x, y] = surCourbe(b.pts, k / 14); noeuds.push({ x, y, parent: -1, poids: 0 }); } });
  const cibles = semer(430, 0.37).map(([x, y]) => ({ x, y, d: 1e9, proche: 0 }));
  for (let pas = 0, vus = 0; pas < 90 && noeuds.length < 2600; pas++) {
    const fin = noeuds.length, elans = new Map();
    for (const c of cibles) {
      if (c.d < 0) continue;
      for (let i = vus; i < fin; i++) { const d = Math.hypot(noeuds[i].x - c.x, noeuds[i].y - c.y); if (d < c.d) { c.d = d; c.proche = i; } }
      if (c.d < 7) { c.d = -1; continue; }
      const n = noeuds[c.proche], e = elans.get(c.proche) ?? [0, 0];
      elans.set(c.proche, [e[0] + (c.x - n.x) / c.d, e[1] + (c.y - n.y) / c.d]);
    }
    vus = fin;
    if (!elans.size) break;
    for (const [i, [ex, ey]] of elans) {
      const n = noeuds[i], r = Math.hypot(ex, ey) || 1, ox = n.x - 200, oy = n.y - 240, o = Math.hypot(ox, oy) || 1;
      const vx = ex / r + 0.55 * ox / o, vy = ey / r + 0.55 * oy / o, l = Math.hypot(vx, vy) || 1, g = alea(noeuds.length * 3) * 0.5 - 0.25;
      noeuds.push({ x: n.x + (vx - vy * g) / l * 5, y: n.y + (vy + vx * g) / l * 5, parent: i, poids: 1 });
    }
  }
  for (let i = noeuds.length - 1; i >= 0; i--) if (noeuds[i].parent >= 0) noeuds[noeuds[i].parent].poids += noeuds[i].poids;
  return noeuds;
}

function feuille(x, y, a, L, l) {
  const c = Math.cos(a), s = Math.sin(a), p = (u, v) => `${f(x + c * u - s * v)} ${f(y + s * u + c * v)}`;
  return `M${p(0, 0)}C${p(L * 0.25, -l * 1.25)} ${p(L * 0.68, -l)} ${p(L, 0)}C${p(L * 0.68, l)} ${p(L * 0.25, l * 1.25)} ${p(0, 0)}z`;
}
const PIED = '<path d="M211 318C213 360 232 380 260 391Q240 388 228 393Q214 387 200 394Q188 387 174 393Q164 388 140 391C170 380 186 358 184 318z" fill="COULEUR"/>';
const PIED_OMBRE = '<path d="M200 322L211 322C213 360 232 380 260 391Q240 388 228 393Q216 387 206 393C204 370 198 350 200 322z" fill="COULEUR"/>';
const ECORCE = '<path d="M193 372Q186 345 194 312M198 352Q196 330 199 300M207 376Q203 350 207 322M196 300Q194 284 197 268M186 382Q190 370 191 360" fill="none" stroke="COULEUR" stroke-width="1.9" stroke-linecap="round"/>';

function dessinerTronc(B, noeuds) {
  const parLargeur = {};
  for (const n of noeuds) if (n.parent >= 0) {
    const q = noeuds[n.parent], w = Math.min(8, Math.round(Math.sqrt(n.poids)));
    (parLargeur[w] ??= []).push(`M${f(q.x)} ${f(q.y)}L${f(n.x)} ${f(n.y)}`);
  }
  return Object.entries(parLargeur).map(([w, d]) => `<path d="${d.join('')}" fill="none" stroke="${BOIS[0]}" stroke-width="${f(0.65 + w * 0.42)}" stroke-linecap="round"/>`).join('')
    + `<path d="${B.map(b => branche(b)).join('')}" fill="${BOIS[0]}"/>${PIED.replace('COULEUR', BOIS[0])}`
    + `<path d="${B.slice(0, 12).map(b => branche(b, true)).join('')}" fill="${BOIS[1]}"/>${PIED_OMBRE.replace('COULEUR', BOIS[1])}${ECORCE.replace('COULEUR', BOIS[2])}`;
}
// Les feuilles, accrochées au rameau le plus proche : claires vers la lumière (en haut à gauche), foncées à l'ombre.
function dessinerFeuilles(noeuds) {
  const F = semer(FEUILLES_PAR_VAGUE * VAGUES, 0.11).map(([x, y], i) => {
    let rameau = null, mieux = 1e9;
    for (const n of noeuds) { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < mieux) { mieux = d; rameau = n; } }
    const lumiere = -0.34 * (x - 201) / 163 - 0.5 * (y - 118) / 100 + 0.3 * Math.sin(x * 0.05 + 1) * Math.sin(y * 0.07 + 0.5) + (alea(i * 5 + 3) - 0.5) * 1.9;
    return { x, y, i, rameau, lumiere, carre: Math.floor(x / 34) * 100 + Math.floor(y / 34), ton: 0, vague: 0 };
  });
  [...F].sort((a, b) => a.lumiere - b.lumiere).forEach((q, r) => { let s = 0; q.ton = TONS.findIndex(part => r / F.length < (s += part)); if (q.ton < 0) q.ton = TONS.length - 1; });
  // Dans chaque petit carré de la couronne, les 8 vagues se partagent les feuilles à tour de rôle.
  [...F].sort((a, b) => a.carre - b.carre || a.ton - b.ton || alea(a.i) - alea(b.i)).forEach((q, r) => { q.vague = r % VAGUES; });
  const d = TONS.map(() => Array(VAGUES * BRINS).fill(''));
  for (const q of F) {
    const L = LONGUEUR * (0.8 + alea(q.i + 7) * 0.4), a = Math.atan2((q.y - 215) * 0.8, q.x - 200) + (alea(q.i + 9) - 0.5) * 1.9;
    const { x: bx, y: by } = q.rameau, e = Math.hypot(q.x - bx, q.y - by), g = Math.min(1, 6 / (e || 1));
    d[q.ton][q.vague * BRINS + Math.floor(alea(q.i * 11 + 1) * BRINS)] += e > 13 ? feuille(q.x - Math.cos(a) * L / 2, q.y - Math.sin(a) * L / 2, a, L, LARGEUR) : feuille(bx + (q.x - bx) * g, by + (q.y - by) * g, a, L, LARGEUR);
  }
  return d;
}
// Le tapis de feuilles au pied de l'arbre, une couche par vague.
function dessinerTapis() {
  const n = Math.round(FEUILLES_PAR_VAGUE * 0.2);
  return Array.from({ length: VAGUES }, (_, v) => {
    const d = [0, 1, 2].map(() => '');
    for (let j = 0; j < n; j++) {
      const g = v * 77 + j * 5 + 900, u = (j + alea(g)) / n * 2 - 1, y = SOL + 6 + (alea(g + 1) * 2 - 1) * 10 * Math.sqrt(1 - u * u * 0.8);
      d[j % d.length] += feuille(200 + u * 158, y, (alea(g + 2) - 0.5) * 1.1 + (alea(g + 3) > 0.5 ? Math.PI : 0), LONGUEUR * 0.92, LARGEUR * 0.72);
    }
    return d;
  });
}
// Rend { tronc (svg), feuilles[ton][vague × 4 + brin], tapis[vague][couleur] }, les deux derniers en chemins de dessin.
let dessin = null;      // calculé une seule fois par visite (environ un dixième de seconde)
export function dessinArbre() {
  if (!dessin) { const B = charpente(), noeuds = pousserRameaux(B); dessin = { tronc: dessinerTronc(B, noeuds), feuilles: dessinerFeuilles(noeuds), tapis: dessinerTapis() }; }
  return dessin;
}
