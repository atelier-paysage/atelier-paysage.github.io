// Les végétaux de la forêt, en formes simples (cercles, triangles, courbes), plus ou moins grands selon leur stade.
// La fatigue (0 = en forme, 1 = très fatiguée) jaunit le feuillage, le rend plus clairsemé et fait tomber des feuilles.
// Formes (champ « forme » de regles.js) : conifere, sapin, bouleau, rond, colonne, pleureur (arbres) ;
// buisson, ovale, eventail (arbustes) ; touffe, tiges (fleurs et vivaces).
import { ESPECES } from './regles.js';
import { melange, teinte } from './iso.js';

const TAILLES = [0.6, 0.95, 1.3];
const TRONC_COMMUN = '#7a5230';

function couleurFeuillage(base, fatigue) {
  let c = melange(base, '#d9b23c', Math.min(1, fatigue * 1.5));
  if (fatigue > 0.55) c = melange(c, '#9a6b3a', Math.min(1, (fatigue - 0.55) * 1.8));
  return c;
}

// Des points de fleurs bien répartis dans une ellipse (toujours les mêmes pour une espèce : pas de clignotement).
function semis(n, cx, cy, rx, ry) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n);
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return pts;
}

// Rend le dessin d'un végétal, posé au point (0, 0) : à placer avec un transform.
export function dessinArbre(especeCle, stade = 2, fatigue = 0, graine = 0) {
  const e = ESPECES[especeCle] ?? ESPECES.chene;
  // Les fleurs et vivaces restent petites ; le séquoia est le plus grand.
  const s = (TAILLES[stade] ?? 1) * (e.categorie === 'fleurs' ? 0.65 : especeCle === 'sequoia' ? 1.25 : 1);
  const TRONC = e.tronc ?? TRONC_COMMUN;
  const enFleurs = e.fleurs && fatigue < 0.5 && stade > 0;
  const rond = (pts, r, couleur = e.fleurs) => pts.map(([a, b]) => `<circle cx="${(a * s).toFixed(1)}" cy="${(b * s).toFixed(1)}" r="${(r * s).toFixed(1)}" fill="${couleur}"/>`).join('');
  const fleurs = (points, r = 2.2) => (enFleurs ? rond(points, e.grosses ? r * 1.6 : r) : '');
  const f = couleurFeuillage(e.couleur, fatigue), clair = teinte(f, 1.25), sombre = teinte(f, 0.82);
  const [c1, c2] = (e.couleurs ?? [sombre, sombre]).map(c => couleurFeuillage(c, fatigue));
  const clairseme = fatigue > 0.6;
  let svg = `<ellipse cx="0" cy="0" rx="${15 * s}" ry="${6.5 * s}" fill="rgba(0,0,0,.18)"/>`;

  if (e.forme === 'conifere') {
    svg += `<rect x="${-2.5 * s}" y="${-10 * s}" width="${5 * s}" height="${10 * s}" fill="${TRONC}"/>`;
    const etages = clairseme ? [[18, 8, 22]] : [[18, 8, 22], [14, 20, 20], [10, 31, 17]];
    for (const [l, base, haut] of etages) svg += `<path d="M ${-l * s} ${-base * s} L 0 ${-(base + haut) * s} L ${l * s} ${-base * s} Z" fill="${f}"/><path d="M 0 ${-(base + haut) * s} L ${l * s} ${-base * s} L 0 ${-base * s} Z" fill="${sombre}"/>`;
  } else if (e.forme === 'sapin') {                                    // sapin : étroit, 4 étages, pointe fine
    svg += `<rect x="${-2 * s}" y="${-7 * s}" width="${4 * s}" height="${7 * s}" fill="${TRONC}"/>`;
    const etages = clairseme ? [[12, 6, 18], [8, 18, 16]] : [[13, 6, 16], [11, 15, 15], [9, 24, 14], [6.5, 33, 15]];
    for (const [l, base, haut] of etages) {
      svg += `<path d="M ${-l * s} ${-base * s} Q ${-l * 0.4 * s} ${-(base + 2) * s} 0 ${-(base + haut) * s} Q ${l * 0.4 * s} ${-(base + 2) * s} ${l * s} ${-base * s} Q 0 ${-(base - 2.5) * s} ${-l * s} ${-base * s} Z" fill="${f}"/>`
        + `<path d="M 0 ${-(base + haut) * s} Q ${l * 0.4 * s} ${-(base + 2) * s} ${l * s} ${-base * s} Q ${l * 0.5 * s} ${-(base - 1.5) * s} 0 ${-(base - 1) * s} Z" fill="${sombre}"/>`;
    }
  } else if (e.forme === 'bouleau') {
    svg += `<rect x="${-2 * s}" y="${-26 * s}" width="${4 * s}" height="${26 * s}" fill="#f2efe6" stroke="#bdb6a6" stroke-width=".6"/>`
      + `<rect x="${-2 * s}" y="${-12 * s}" width="${2.5 * s}" height="${1.6 * s}" fill="#3a3a3a"/><rect x="${-0.5 * s}" y="${-19 * s}" width="${2.5 * s}" height="${1.4 * s}" fill="#3a3a3a"/>`;
    svg += `<ellipse cx="0" cy="${-38 * s}" rx="${11 * s}" ry="${17 * s}" fill="${f}"/>`;
    if (!clairseme) svg += `<ellipse cx="${-7 * s}" cy="${-28 * s}" rx="${7 * s}" ry="${10 * s}" fill="${sombre}"/><ellipse cx="${4 * s}" cy="${-44 * s}" rx="${4 * s}" ry="${6 * s}" fill="${clair}"/>`;
  } else if (e.forme === 'buisson') {
    svg += `<circle cx="${-7 * s}" cy="${-7 * s}" r="${8 * s}" fill="${sombre}"/><circle cx="${7 * s}" cy="${-7 * s}" r="${8 * s}" fill="${sombre}"/>`
      + `<circle cx="0" cy="${-11 * s}" r="${10 * s}" fill="${f}"/>` + (clairseme ? '' : `<circle cx="${-3 * s}" cy="${-15 * s}" r="${4 * s}" fill="${clair}"/>`);
    svg += fleurs([[-8, -9], [6, -14], [9, -6], [-2, -18], [-5, -5], [2, -9]], 2.2);
  } else if (e.forme === 'ovale') {                                    // arbuste dressé (troène, lilas, camélia)
    svg += `<rect x="${-1.5 * s}" y="${-5 * s}" width="${3 * s}" height="${5 * s}" fill="${TRONC}"/>`;
    svg += `<ellipse cx="${-3 * s}" cy="${-17 * s}" rx="${9 * s}" ry="${13 * s}" fill="${sombre}"/><ellipse cx="${2 * s}" cy="${-19 * s}" rx="${9 * s}" ry="${14 * s}" fill="${f}"/>`;
    if (!clairseme) svg += `<ellipse cx="${-1 * s}" cy="${-26 * s}" rx="${4 * s}" ry="${5 * s}" fill="${clair}"/>`;
    if (enFleurs && e.grappes) for (const [a, b] of [[-6, -22], [4, -29], [7, -16], [-2, -12], [-7, -30], [1, -20]]) svg += `<ellipse cx="${a * s}" cy="${b * s}" rx="${1.9 * s}" ry="${3.8 * s}" fill="${e.fleurs}"/><ellipse cx="${a * s}" cy="${(b - 1.5) * s}" rx="${1 * s}" ry="${2 * s}" fill="${teinte(e.fleurs, 1.2)}"/>`;
    else svg += fleurs([[-6, -22], [4, -29], [7, -16], [-2, -12], [-7, -30], [1, -20], [6, -24]], 2.2);
  } else if (e.forme === 'eventail') {                                 // forsythia, weigela : branches qui retombent en arc
    svg += `<ellipse cx="0" cy="${-3 * s}" rx="${7 * s}" ry="${4 * s}" fill="${sombre}"/>`;
    const brins = clairseme ? [-4, 0, 4] : [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
    for (const k of brins) {
      const bx = k * 4.2, by = -10 + Math.abs(k) * 1.6, hy = -30 + Math.abs(k) * 2.4;
      svg += `<path d="M 0 ${-2 * s} Q ${k * 1.6 * s} ${hy * s} ${bx * s} ${by * s}" stroke="${k % 2 ? f : sombre}" stroke-width="${1.7 * s}" fill="none" stroke-linecap="round"/>`;
      if (enFleurs) for (const t of [0.45, 0.65, 0.85]) {                  // fleurs le long de la branche (courbe de Bézier)
        const x = 2 * (1 - t) * t * k * 1.6 + t * t * bx, y = (1 - t) ** 2 * -2 + 2 * (1 - t) * t * hy + t * t * by;
        svg += `<circle cx="${(x * s).toFixed(1)}" cy="${(y * s).toFixed(1)}" r="${1.8 * s}" fill="${e.fleurs}"/>`;
      }
    }
  } else if (e.forme === 'haie') {                                    // haie taillée : un bloc qui couvre toute la case
    // Les tronçons voisins se touchent : posés côte à côte, ils forment une haie continue.
    const H = (e.hauteur === 'haute' ? 34 : 15) * [0.45, 0.75, 1][stade ?? 2], k = 0.97;
    const g = [-32 * k, 0], d = [32 * k, 0], b = [0, 16 * k], hh = [0, -16 * k];
    const P = pts => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const haut = ([x, y]) => [x, y - H];
    svg = `<polygon points="${P([g, b, d, hh])}" fill="rgba(0,0,0,.16)"/>`;
    svg += `<polygon points="${P([g, b, haut(b), haut(g)])}" fill="${sombre}"/>`;          // face gauche
    svg += `<polygon points="${P([b, d, haut(d), haut(b)])}" fill="${f}"/>`;               // face droite
    svg += `<polygon points="${P([haut(g), haut(b), haut(d), haut(hh)])}" fill="${clair}"/>`; // dessus
    if (e.feuillage === 'conifere') {                                    // conifère : fines stries verticales
      for (let i = 1; i < 6; i++) {
        const t = i / 6, xl = g[0] + (b[0] - g[0]) * t, yl = g[1] + (b[1] - g[1]) * t, xr = b[0] + (d[0] - b[0]) * t, yr = b[1] + (d[1] - b[1]) * t;
        svg += `<line x1="${xl.toFixed(1)}" y1="${(yl - 2).toFixed(1)}" x2="${xl.toFixed(1)}" y2="${(yl - H + 3).toFixed(1)}" stroke="${teinte(sombre, 0.85)}" stroke-width="1"/>`
          + `<line x1="${xr.toFixed(1)}" y1="${(yr - 2).toFixed(1)}" x2="${xr.toFixed(1)}" y2="${(yr - H + 3).toFixed(1)}" stroke="${teinte(f, 0.88)}" stroke-width="1"/>`;
      }
    } else if (!clairseme) {                                             // feuillu : petites touffes sur les faces
      for (const [x, y] of [[-18, 0], [-9, -4], [0, 0], [9, -4], [18, 0], [0, -9]]) svg += `<ellipse cx="${x * k}" cy="${(y - H).toFixed(1)}" rx="5" ry="2.4" fill="${teinte(clair, 1.06)}" opacity=".8"/>`;
    }
  } else if (e.forme === 'touffe') {                                   // graminée : brins fins en éventail
    for (let k = -4; k <= 4; k++) svg += `<path d="M 0 0 Q ${k * 2 * s} ${-10 * s} ${k * 4.5 * s} ${-(20 - Math.abs(k) * 1.5) * s}" stroke="${k % 2 ? f : sombre}" stroke-width="${1.6 * s}" fill="none" stroke-linecap="round"/>`;
    if (stade > 0 && !clairseme) for (const k of [-3, 0, 3]) svg += `<ellipse cx="${k * 4.5 * s}" cy="${-(21 - Math.abs(k) * 1.5) * s}" rx="${1.6 * s}" ry="${3.5 * s}" fill="${teinte(f, 1.35)}"/>`;
  } else if (e.forme === 'tiges') {                                    // tulipes, iris, dahlias… : feuilles et tiges fleuries
    for (const [a, b] of [[-7, -12], [6, -14], [-2, -16]]) svg += `<path d="M 0 0 Q ${a * 0.4 * s} ${b * 0.6 * s} ${a * s} ${b * s} Q ${a * 0.7 * s} ${b * 0.4 * s} ${1.5 * s} 0 Z" fill="${a > 0 ? sombre : f}"/>`;
    const tiges = clairseme ? [[-4, -18], [4, -16]] : [[-8, -20], [-3, -26], [3, -23], [8, -19], [0, -17]];
    for (const [a, b] of tiges) {
      svg += `<path d="M 0 0 Q ${a * 0.3 * s} ${b * 0.5 * s} ${a * s} ${b * s}" stroke="${sombre}" stroke-width="${1.2 * s}" fill="none"/>`;
      if (!enFleurs) continue;
      if (especeCle === 'tulipe') svg += `<path d="M ${(a - 3) * s} ${(b - 1) * s} L ${(a - 3) * s} ${(b - 5) * s} L ${(a - 1.5) * s} ${(b - 3.5) * s} L ${a * s} ${(b - 6) * s} L ${(a + 1.5) * s} ${(b - 3.5) * s} L ${(a + 3) * s} ${(b - 5) * s} L ${(a + 3) * s} ${(b - 1) * s} Q ${a * s} ${(b + 2) * s} ${(a - 3) * s} ${(b - 1) * s} Z" fill="${e.fleurs}"/>`;
      else if (especeCle === 'agapanthe') svg += rond(semis(7, a, b - 2, 3.4, 3.4), 1.3);
      else svg += `<circle cx="${a * s}" cy="${(b - 2) * s}" r="${3.4 * s}" fill="${e.fleurs}"/>` + (e.coeur ? `<circle cx="${a * s}" cy="${(b - 2) * s}" r="${1.4 * s}" fill="${e.coeur}"/>` : `<circle cx="${(a - 1) * s}" cy="${(b - 3) * s}" r="${1.2 * s}" fill="${teinte(e.fleurs, 1.3)}"/>`);
    }
  } else if (e.forme === 'colonne') {                                  // cyprès : une flamme étroite
    svg += `<rect x="${-1.8 * s}" y="${-6 * s}" width="${3.6 * s}" height="${6 * s}" fill="${TRONC}"/>`;
    svg += `<path d="M 0 ${-52 * s} C ${9 * s} ${-36 * s} ${9 * s} ${-14 * s} 0 ${-5 * s} C ${-9 * s} ${-14 * s} ${-9 * s} ${-36 * s} 0 ${-52 * s} Z" fill="${f}"/>`;
    if (!clairseme) svg += `<path d="M 0 ${-52 * s} C ${9 * s} ${-36 * s} ${9 * s} ${-14 * s} 0 ${-5 * s} Z" fill="${sombre}"/>`;
  } else if (e.forme === 'pleureur') {                                 // saule : un dôme d'où tombe un rideau de branches
    const fond = teinte(f, 0.7), voile = melange(f, '#e8f0b0', 0.25);
    // Le rideau du fond, plus sombre, puis le tronc qui se devine au milieu.
    svg += `<path d="M ${-17 * s} ${-36 * s} C ${-24 * s} ${-22 * s} ${-21 * s} ${-8 * s} ${-18 * s} ${-3 * s} L ${18 * s} ${-3 * s} C ${21 * s} ${-8 * s} ${24 * s} ${-22 * s} ${17 * s} ${-36 * s} Z" fill="${fond}"/>`;
    svg += `<path d="M ${-2.5 * s} 0 C ${-2 * s} ${-12 * s} ${-3 * s} ${-22 * s} ${-6 * s} ${-30 * s} L ${-3 * s} ${-31 * s} C ${-1 * s} ${-25 * s} 0 ${-24 * s} ${1 * s} ${-28 * s} L ${4 * s} ${-31 * s} C ${3 * s} ${-22 * s} ${2.5 * s} ${-12 * s} ${3 * s} 0 Z" fill="${TRONC}"/>`;
    // Les deux pans du rideau de devant, à bord festonné (les pointes des branches), avec une ouverture au centre.
    const pan = sens => {
      const x0 = sens * 3, x1 = sens * 20;
      let d = `M ${sens * 6 * s} ${-38 * s} C ${sens * 21 * s} ${-38 * s} ${sens * 24 * s} ${-20 * s} ${x1 * s} ${-4 * s}`;
      const n = 5;
      for (let i = 1; i <= n; i++) {
        const xa = x1 + (x0 - x1) * (i - 0.5) / n, xb = x1 + (x0 - x1) * i / n;
        d += ` Q ${xa * s} ${(-1 + (i % 2) * 2) * s} ${xb * s} ${(-6 - (i === n ? 4 : 0)) * s}`;
      }
      return `<path d="${d} C ${sens * 5 * s} ${-20 * s} ${sens * 5 * s} ${-30 * s} ${sens * 6 * s} ${-38 * s} Z" fill="${f}"/>`;
    };
    svg += pan(-1) + pan(1);
    // Les branches fines qui pendent, en plus clair.
    const brins = clairseme ? [-13, 13] : [-16, -12, -8, 8, 12, 16];
    for (const x of brins) svg += `<path d="M ${x * 0.7 * s} ${-36 * s} Q ${x * 1.05 * s} ${-22 * s} ${x * 1.02 * s} ${-7 * s}" stroke="${voile}" stroke-width="${1.1 * s}" fill="none" stroke-linecap="round"/>`;
    // Le dôme du haut.
    svg += `<ellipse cx="0" cy="${-38 * s}" rx="${15 * s}" ry="${8 * s}" fill="${f}"/>`;
    if (!clairseme) svg += `<ellipse cx="${-4 * s}" cy="${-41 * s}" rx="${8 * s}" ry="${4 * s}" fill="${clair}"/>`;
  } else {                                                             // rond : la plupart des feuillus
    svg += `<rect x="${-3 * s}" y="${-20 * s}" width="${6 * s}" height="${20 * s}" fill="${TRONC}"/>`;
    svg += `<circle cx="${-10 * s}" cy="${-25 * s}" r="${11 * s}" fill="${c1}"/><circle cx="${10 * s}" cy="${-25 * s}" r="${11 * s}" fill="${c2}"/>`;
    svg += `<circle cx="0" cy="${-33 * s}" r="${16 * s}" fill="${f}"/>`;
    if (!clairseme) svg += `<circle cx="${-5 * s}" cy="${-38 * s}" r="${6 * s}" fill="${clair}"/>`;
    if (e.dense && enFleurs) svg += rond(semis(16, 0, -30, 19, 13), 2.4) + rond(semis(6, -3, -36, 10, 6), 1.4, teinte(e.fleurs, 1.15));
    else svg += fleurs([[-8, -30], [6, -40], [9, -27], [-2, -22], [-12, -36], [3, -31]], 3);
  }

  // Feuilles tombées au pied, puis feuilles qui tombent (animées) quand la forêt est fatiguée.
  const tombees = Math.round(fatigue * 6);
  for (let i = 0; i < tombees; i++) {
    const a = (graine * 7 + i * 2.3) % 6.28, r = 8 + ((i * 5 + graine) % 9);
    svg += `<ellipse cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r * 0.45).toFixed(1)}" rx="2.6" ry="1.4" fill="#d9a72c"/>`;
  }
  if (fatigue > 0.3 && stade > 0) for (let i = 0; i < 2; i++) svg += `<ellipse class="feuille-tombe" style="animation-delay:${((graine + i) % 5) * 0.9}s" cx="${(i ? 8 : -9) * s}" cy="${-30 * s}" rx="2.6" ry="1.5" fill="#d9a72c"/>`;
  return svg;
}
