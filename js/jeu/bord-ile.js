// L'herbe de l'île du village (idée d'Anthony, 23/11/2026, retouchée) : des touffes dispersées par petits groupes
// dans les zones d'herbe (pas en rang le long du bord), qui ondulent au vent chacune à son rythme, quelques fleurs
// des champs, et un bord irrégulier où l'herbe déborde par endroits sur la terre.
// La forêt (de F0 à F1) n'en reçoit pas : elle a son propre sol.
import { ecran } from './iso.js';

const f1 = v => v.toFixed(1);
function hasard(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function touffe(sx, sy, g) {
  const h = 6 + g * 8, d = (1.6 + g * 1.8).toFixed(2), r = (-g * 2).toFixed(2);
  const vert = g < 0.33 ? '#5f9a40' : g < 0.66 ? '#6fae4a' : '#7cbb55';
  return `<g transform="translate(${f1(sx)},${f1(sy)})"><g class="touffe-bord" style="animation-duration:${d}s;animation-delay:${r}s">`
    + `<path d="M -3 0 Q -4 ${f1(-h * 0.6)} -6 ${f1(-h)} M 0 0 Q 0 ${f1(-h * 0.7)} 1 ${f1(-h * 1.15)} M 3 0 Q 4 ${f1(-h * 0.6)} 6 ${f1(-h * 0.9)}" stroke="${vert}" stroke-width="1.7" fill="none" stroke-linecap="round"/></g></g>`;
}

export function bordIle(N, F0 = -99, F1 = -99) {
  const alea = hasard(Math.round(N * 1000 + F0 * 10));
  const dansForet = (x, y) => x > F0 - 0.9 && x < F1 + 0.9 && y > F0 - 0.9 && y < F1 + 0.9;
  let bord = '', herbes = '', fleurs = '';

  // Le bord : l'herbe ne déborde que par endroits (des morceaux de longueur et d'épaisseur variables).
  [t => [t, N], t => [N, t]].forEach(pos => {
    let t = alea() * 1.5;
    while (t < N - 0.3) {
      const longueur = 0.6 + alea() * 1.8;
      for (let u = t; u < Math.min(N - 0.2, t + longueur); u += 0.28 + alea() * 0.2) {
        const [sx, sy] = ecran(...pos(u));
        bord += `<ellipse cx="${f1(sx)}" cy="${f1(sy + 2 + alea() * 2)}" rx="${f1(5 + alea() * 5)}" ry="${f1(3 + alea() * 2.5)}" fill="${alea() < 0.5 ? '#7fbb5c' : '#8cc46a'}"/>`;
      }
      t += longueur + 1 + alea() * 3;                       // un trou sans herbe qui déborde
    }
  });

  // Les touffes : des petits groupes dispersés sur toute l'île, hors de la forêt.
  const groupes = Math.round(N * 2.2);
  for (let k = 0; k < groupes; k++) {
    const cx = 0.6 + alea() * (N - 1.2), cy = 0.6 + alea() * (N - 1.2);
    if (dansForet(cx, cy)) continue;
    const nb = 2 + Math.floor(alea() * 4);
    for (let i = 0; i < nb; i++) {
      const x = cx + (alea() - 0.5) * 0.9, y = cy + (alea() - 0.5) * 0.9;
      if (x < 0.2 || y < 0.2 || x > N - 0.2 || y > N - 0.2 || dansForet(x, y)) continue;
      const [sx, sy] = ecran(x, y);
      herbes += touffe(sx, sy, alea());
    }
    // Parfois une fleur des champs au milieu du groupe.
    if (alea() < 0.3) {
      const [sx, sy] = ecran(cx, cy);
      const coul = ['#f6d04a', '#ffffff', '#e58fb0', '#b48ad8'][Math.floor(alea() * 4)];
      fleurs += `<g transform="translate(${f1(sx)},${f1(sy)})"><path d="M 0 0 L 0 -6" stroke="#5f9a40" stroke-width="1.2"/><circle cx="0" cy="-7" r="2.2" fill="${coul}"/><circle cx="0" cy="-7" r="0.8" fill="#e8a33a"/></g>`;
    }
  }
  return `<g class="bord-ile" aria-hidden="true">${bord}${herbes}${fleurs}</g>`;
}
