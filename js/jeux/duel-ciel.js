// Le ciel du duel de questions : le soleil traverse le ciel pendant que le temps passe, et le ciel change de couleur de
// l'aube au crépuscule (demande d'Anthony, 01/01/2027). Calculs seulement : rien ici ne touche à la page.
// Un moment de la journée va de 0 (le soleil se lève) à 1 (il est couché).

// [moment, haut du ciel, milieu, bas, soleil, étoiles]
const JOUR = [
  [0,'#e99a9c','#f7b99b','#ffdca6','#ff9a3d',.35],
  [.12,'#f2b9a8','#fbd3ad','#ffebc2','#ffb347',0],
  [.17,'#cfd3f0','#f6dcd6','#fff0c8','#ffc640',0],
  [.25,'#a9dcf3','#c9e9f6','#fdf1d3','#ffd34d',0],
  [.5,'#7cc8ee','#a3daf4','#cfeefb','#ffdb4d',0],
  [.7,'#9ad3ee','#c6e6f0','#fdebc0','#ffd34d',0],
  [.84,'#f3a866','#f9c27c','#ffe0a0','#ff9f3a',0],
  [.94,'#b9688f','#ec8a72','#ffb870','#ff7a33',.3],
  [1,'#5d5590','#a9668f','#f0906b','#f2622e',1],
];

// La place du soleil dans la scène : il monte vite, passe entre la pancarte et les animaux, puis redescend.
export function placeSoleil(t) { return [130 + t * 640, 268 - Math.max(0, Math.sin(t * Math.PI)) ** 0.4 * 204]; }
export const TRAJET = Array.from({ length: 41 }, (_, i) => placeSoleil(i / 40)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

const rvb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mele = (a, b, k) => { const x = rvb(a), y = rvb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(', ')})`; };
export function cielA(moment) {
  const t = Math.min(1, Math.max(0, Number(moment) || 0));
  let i = 1;
  while (i < JOUR.length - 1 && t > JOUR[i][0]) i++;
  const a = JOUR[i - 1], b = JOUR[i], k = (t - a[0]) / (b[0] - a[0]);
  return { haut: mele(a[1], b[1], k), milieu: mele(a[2], b[2], k), bas: mele(a[3], b[3], k), soleil: mele(a[4], b[4], k), etoiles: a[5] + (b[5] - a[5]) * k };
}
