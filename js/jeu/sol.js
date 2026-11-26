// Le sol de la forêt : au départ, de la terre nue (mottes, petits cailloux).
// Chaque arbre planté fait verdir la terre autour de lui :
//   - jeune pousse          : sa case et 1 case autour ;
//   - jeune arbre / adulte  : sa case, 1 case autour en herbe bien verte, et 2 cases autour en herbe naissante.
// Plus l'élève révise et plante, plus la forêt passe du brun au vert. La fatigue (retards) jaunit l'herbe.
import { point, melange } from './iso.js';

const TERRE = ['#8b6440', '#937049', '#86603d', '#8f6a45'];
const HERBE = '#6fae55', HERBE_DENSE = '#5d9c47', JAUNI = '#c9b65a';

// Graine pseudo-aléatoire stable : la même case a toujours le même dessin.
const hasard = (i, j, k = 0) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

// Verdure d'une case : 0 = terre nue, 0.5 = herbe naissante, 1 = herbe verte, 1.2 = sous un arbre.
export function verdures(taille, arbres) {
  const v = Array.from({ length: taille }, () => new Array(taille).fill(0));
  for (const a of arbres) {
    const rayon = a.stade >= 1 ? 2 : 1;
    for (let di = -rayon; di <= rayon; di++) for (let dj = -rayon; dj <= rayon; dj++) {
      const i = a.x + di, j = a.y + dj;
      if (i < 0 || j < 0 || i >= taille || j >= taille) continue;
      const d = Math.max(Math.abs(di), Math.abs(dj));
      const val = d === 0 ? 1.2 : d === 1 ? 1 : 0.5;
      v[i][j] = Math.max(v[i][j], val);
    }
  }
  return v;
}

// Dessine les cases de la forêt à partir de la case (x0, y0) du terrain.
export function dessinerSol(x0, y0, taille, arbres, fatigue = 0) {
  const v = verdures(taille, arbres);
  const herbe = melange(HERBE, JAUNI, fatigue * 0.7), dense = melange(HERBE_DENSE, JAUNI, fatigue * 0.6);
  let svg = '';
  for (let i = 0; i < taille; i++) for (let j = 0; j < taille; j++) {
    const x = x0 + i, y = y0 + j, g = v[i][j];
    const terre = TERRE[Math.floor(hasard(i, j) * TERRE.length)];
    const couleur = g >= 1.2 ? dense : g >= 1 ? herbe : g > 0 ? melange(terre, herbe, 0.55) : terre;
    svg += `<polygon class="case-sol" points="${[point(x, y), point(x + 1, y), point(x + 1, y + 1), point(x, y + 1)].join(' ')}" fill="${couleur}" stroke="rgba(50,35,20,.14)"/>`;
    svg += g >= 1 ? touffes(x, y, i, j, dense, 4) : g > 0 ? touffes(x, y, i, j, herbe, 2) + mottes(x, y, i, j, 2) : mottes(x, y, i, j, 4);
  }
  return svg;
}

// Petites mottes de terre et cailloux : la texture de la terre nue.
function mottes(x, y, i, j, n) {
  let s = '';
  for (let k = 0; k < n; k++) {
    const [px, py] = point(x + 0.15 + hasard(i, j, k) * 0.7, y + 0.15 + hasard(j, i, k + 9) * 0.7).split(',').map(Number);
    const caillou = hasard(i, j, k + 30) > 0.75;
    s += caillou
      ? `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="2.4" ry="1.4" fill="#b9ad98"/>`
      : `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="3.4" ry="1.7" fill="#6e4c2e" opacity=".55"/>`;
  }
  return s;
}

// Touffes d'herbe : trois brins en éventail.
function touffes(x, y, i, j, couleur, n) {
  let s = '';
  for (let k = 0; k < n; k++) {
    const [px, py] = point(x + 0.15 + hasard(i, j, k + 50) * 0.7, y + 0.15 + hasard(j, i, k + 70) * 0.7).split(',').map(Number);
    const X = px.toFixed(1), Y = py.toFixed(1);
    s += `<path d="M ${X} ${Y} l -3 -5 M ${X} ${Y} l 0 -6 M ${X} ${Y} l 3 -5" stroke="${melange(couleur, '#2f5a22', 0.35)}" stroke-width="1.3" stroke-linecap="round" fill="none"/>`;
  }
  return s;
}
