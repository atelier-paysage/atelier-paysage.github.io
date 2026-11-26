// Le décor de la forêt : fontaines, bassin, statues inspirées de l'art grec, banc, lanterne, amphore.
// Chaque dessin est posé au point (0, 0) (le centre de sa case) et reste à l'échelle des arbres :
// une statue sur son socle est un peu plus petite qu'un arbre adulte.
// Les positions (x, y) passées à boite() sont en fractions de case autour du centre.
import { boite, ecran } from './iso.js';
import { OEUVRES } from './oeuvres.js';
import { programme, hasard } from './faune.js';

const MARBRE = '#efece4', MARBRE_OMBRE = '#cfc9bd', PIERRE = '#bdb4a3', EAU = '#6fb6d6', EAU_CLAIRE = '#bfe3f0';
const ombre = (rx = 16, ry = 7) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="rgba(0,0,0,.16)"/>`;
const pt = (x, y, z = 0) => ecran(x, y, z).map(v => v.toFixed(1)).join(',');

// Un ovale « posé au sol » en isométrique (rayon en fractions de case), à la hauteur z.
const ovale = (r, z, couleur, attributs = '') => `<ellipse cx="0" cy="${-z}" rx="${r * 45}" ry="${r * 22.5}" fill="${couleur}" ${attributs}/>`;

function socle(cote = 0.3, haut = 9) { return boite(-cote / 2, -cote / 2, cote, cote, haut, '#e3ded4'); }

const DESSINS = {
  banc: () => ombre(18, 6)
    + boite(-0.33, -0.02, 0.05, 0.05, 8, '#5a3c22') + boite(0.28, -0.02, 0.05, 0.05, 8, '#5a3c22')
    + boite(-0.36, -0.1, 0.72, 0.22, 2.5, '#a8743f', { z: 8 })
    + boite(-0.36, -0.13, 0.72, 0.04, 9, '#94632f', { z: 10.5 }),

  lanterne: () => ombre(7, 3)
    + `<rect x="-1.4" y="-34" width="2.8" height="34" fill="#3d3d3d"/><rect x="-4" y="-40" width="8" height="8" rx="1.5" fill="#f6d77a" stroke="#3d3d3d" stroke-width="1.4"/>`
    + `<path d="M -5 -40 L 0 -45 L 5 -40 Z" fill="#3d3d3d"/><circle class="lueur" cx="0" cy="-36" r="9" fill="#f6d77a" opacity=".28"/>`,

  amphore: () => ombre(8, 3.5)
    + `<path d="M -3 0 L 3 0 L 4 -3 C 9 -9 9 -18 4 -22 L 3 -26 L -3 -26 L -4 -22 C -9 -18 -9 -9 -4 -3 Z" fill="#c26a3a"/>`
    + `<path d="M -7.4 -12 L 7.4 -12 L 7 -16 L -7 -16 Z" fill="#2b2b2b"/><path d="M -3 -25 C -9 -25 -9 -19 -6 -18 M 3 -25 C 9 -25 9 -19 6 -18" stroke="#a5582f" stroke-width="1.6" fill="none"/>`
    + `<path d="M 4 -3 C 9 -9 9 -18 4 -22 L 3 -26 L 1 -26 L 1 -2 Z" fill="#000" opacity=".12"/>`,

  colonne: () => {
    let s = ombre(12, 5) + boite(-0.2, -0.2, 0.4, 0.4, 4, MARBRE_OMBRE);
    s += `<rect x="-6" y="-38" width="12" height="34" fill="${MARBRE}"/>`;
    for (const x of [-3.5, -1, 1.5, 4]) s += `<line x1="${x}" y1="-37" x2="${x}" y2="-5" stroke="${MARBRE_OMBRE}" stroke-width="1"/>`;
    s += `<rect x="1" y="-38" width="5" height="34" fill="#000" opacity=".07"/>`;
    return s + boite(-0.17, -0.17, 0.34, 0.34, 4, MARBRE, { z: 38 }) + `<path d="M -9 -42 L 9 -42 L 7 -39 L -7 -39 Z" fill="${MARBRE_OMBRE}"/>`;
  },

  buste: () => ombre(10, 4) + socle(0.28, 20)
    + `<path d="M -9 -21 C -9 -28 -5 -30 0 -30 C 5 -30 9 -28 9 -21 Z" fill="${MARBRE}"/>`
    + `<rect x="-2.2" y="-33" width="4.4" height="4" fill="${MARBRE_OMBRE}"/><ellipse cx="0" cy="-38" rx="4.6" ry="5.4" fill="${MARBRE}"/>`
    + `<path d="M -4.8 -39 C -5 -45 5 -45 4.8 -39 C 3 -42 -3 -42 -4.8 -39 Z" fill="${MARBRE_OMBRE}"/><path d="M 0 -30 C 5 -30 9 -28 9 -21 L 2 -21 Z" fill="#000" opacity=".08"/>`,

  fontaine: anime => ombre(26, 12)
    + ovale(0.55, 0, PIERRE) + ovale(0.55, 6, '#d2cabb') + ovale(0.46, 6, EAU) + `<ellipse cx="-6" cy="-8" rx="8" ry="2.5" fill="${EAU_CLAIRE}"/>`
    + `<rect x="-2.5" y="-24" width="5" height="18" fill="${MARBRE_OMBRE}"/>` + ovale(0.2, 24, MARBRE) + ovale(0.15, 24, EAU)
    + jet(-26, anime),

  vasque: anime => {
    let s = ombre(30, 14) + ovale(0.66, 0, PIERRE) + ovale(0.66, 7, '#d2cabb') + ovale(0.57, 7, EAU) + `<ellipse cx="-9" cy="-9" rx="10" ry="3" fill="${EAU_CLAIRE}"/>`;
    s += `<rect x="-2.5" y="-46" width="5" height="40" fill="${MARBRE_OMBRE}"/>`;
    for (const [r, z] of [[0.32, 22], [0.2, 36], [0.1, 47]]) {
      s += ovale(r, z, MARBRE) + ovale(r * 0.8, z, EAU);
      if (anime) s += `<path class="cascade" d="M ${-r * 45} ${-z + 1} q -2 6 -1 ${z > 30 ? 12 : 14} M ${r * 45} ${-z + 1} q 2 6 1 ${z > 30 ? 12 : 14}" stroke="${EAU_CLAIRE}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    }
    return s + jet(-48, anime);
  },

  // Le bassin : bordure de pierre, eau, nénuphars ; les poissons tournent dedans.
  // voisins = { xm, xp, ym, yp } : un autre bassin touche ce côté. La bordure y disparaît et l'eau va jusqu'au bord :
  // plusieurs bassins côte à côte forment un seul grand bassin.
  bassin: (anime, voisins = {}) => {
    const coin = (x, y) => pt(x, y, 0);
    const b = (v, ext) => (v ? ext : ext * 0.96), e = (v, ext) => (v ? ext : ext * 0.76);
    const [x0, x1, y0, y1] = [b(voisins.xm, -0.5), b(voisins.xp, 0.5), b(voisins.ym, -0.5), b(voisins.yp, 0.5)];
    const [ex0, ex1, ey0, ey1] = [e(voisins.xm, -0.5), e(voisins.xp, 0.5), e(voisins.ym, -0.5), e(voisins.yp, 0.5)];
    let s = `<polygon points="${[coin(x0, y0), coin(x1, y0), coin(x1, y1), coin(x0, y1)].join(' ')}" fill="${PIERRE}"/>`;
    s += `<polygon points="${[coin(ex0, ey0), coin(ex1, ey0), coin(ex1, ey1), coin(ex0, ey1)].join(' ')}" fill="${EAU}"/>`;
    s += `<ellipse cx="-8" cy="-3" rx="9" ry="2.6" fill="${EAU_CLAIRE}" opacity=".8"/>`;
    s += `<ellipse cx="9" cy="3" rx="4.5" ry="2.3" fill="#4f8a3c"/><circle cx="10" cy="2" r="1.6" fill="#f2a9c4"/><ellipse cx="-4" cy="7" rx="3.5" ry="1.8" fill="#5d9c47"/>`;
    // Les poissons : chacun suit son propre trajet au hasard dans l'eau, à sa vitesse, avec de petits arrêts.
    const alea = hasard(voisins.graine ?? 1);
    for (let i = 0; i < 2; i++) {
      let poisson = `<g><ellipse cx="0" cy="0" rx="3.2" ry="1.4" fill="${i ? '#f08a3c' : '#f2c14e'}"/><path d="M 3 0 L 5.5 -1.8 L 5.5 1.8 Z" fill="${i ? '#d9702a' : '#d9a52e'}"/>`;
      if (anime) {
        const etapes = Array.from({ length: 5 + Math.floor(alea() * 4) }, () => {
          const a = alea() * Math.PI * 2, r = 0.3 + alea() * 0.65;
          return { x: Math.cos(a) * 12 * r, y: Math.sin(a) * 5 * r, pause: alea() < 0.35 ? 0.5 + alea() * 2 : 0 };
        });
        etapes.push({ x: etapes[0].x, y: etapes[0].y });
        const pr = programme(etapes, 5 + alea() * 5);
        poisson += `<animateMotion dur="${pr.duree.toFixed(1)}s" begin="-${(alea() * pr.duree).toFixed(1)}s" repeatCount="indefinite" rotate="auto-reverse" calcMode="linear" keyPoints="${pr.keyPoints}" keyTimes="${pr.keyTimes}" path="${pr.chemin}"/>`;
      }
      s += `${poisson}</g>`;
    }
    return s;
  },

  // Statue drapée, dans l'esprit des déesses grecques en marbre.
  venus: () => ombre(11, 5) + socle(0.3, 10)
    + `<path d="M -4.5 -38 C -7 -30 -8 -20 -9 -10 L 9 -10 C 8 -20 7 -30 4.5 -38 Z" fill="${MARBRE}"/>`
    + `<path d="M -6 -28 C -2 -24 3 -22 7 -26 M -7.5 -19 C -3 -15 3 -15 8 -18 M -3 -36 C -1 -28 -2 -18 -4 -10 M 2 -35 C 3 -26 3 -18 4 -10" stroke="${MARBRE_OMBRE}" stroke-width="1.1" fill="none"/>`
    + `<path d="M 4.5 -38 C 7 -30 8 -20 9 -10 L 3 -10 C 4 -22 4 -30 2 -38 Z" fill="#000" opacity=".07"/>`
    + `<path d="M -4.5 -37 C -8 -34 -9 -30 -8 -27" stroke="${MARBRE}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    + `<rect x="-1.6" y="-41.5" width="3.2" height="4" fill="${MARBRE_OMBRE}"/><ellipse cx="0" cy="-45" rx="3.6" ry="4.3" fill="${MARBRE}"/><path d="M -3.6 -46 C -3 -50 3 -50 3.6 -46 L 2.5 -44 C 1 -47 -1 -47 -2.5 -44 Z" fill="${MARBRE_OMBRE}"/>`,

  // Le lanceur de disque, dans l'esprit du Discobole : corps penché, bras en arrière, disque à la main.
  discobole: () => {
    const m = `stroke="${MARBRE}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
    return ombre(12, 5) + socle(0.34, 10)
      + `<path d="M -1 -24 L -6 -17 L -4 -10 M -1 -24 L 4 -18 L 7 -10" ${m} stroke-width="3.6"/>`        // jambes fléchies
      + `<path d="M -1 -24 C 0 -30 2 -33 5 -36" ${m} stroke-width="5"/>`                                // buste penché
      + `<path d="M 4 -35 C 0 -37 -5 -38 -10 -36" ${m} stroke-width="2.8"/>`                           // bras tendu en arrière
      + `<path d="M 5 -35 C 8 -31 9 -27 7 -24" ${m} stroke-width="2.6"/>`                              // bras vers le genou
      + `<ellipse cx="-12" cy="-35.5" rx="3.6" ry="3.6" fill="${MARBRE_OMBRE}" stroke="${MARBRE}" stroke-width="1"/>` // le disque
      + `<ellipse cx="7" cy="-39" rx="3.3" ry="3.8" fill="${MARBRE}"/><path d="M 4.5 -40 C 5 -43.5 9.5 -43.5 10 -40 C 8.5 -42 5.5 -42 4.5 -40 Z" fill="${MARBRE_OMBRE}"/>`;
  },
};

function jet(hauteur, anime) {
  return anime
    ? `<path class="jet" d="M 0 ${hauteur} q -1 -10 0 -14 q 1 4 0 14" stroke="${EAU_CLAIRE}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle class="goutte" cx="0" cy="${hauteur - 14}" r="1.6" fill="${EAU_CLAIRE}"/>`
    : `<path d="M 0 ${hauteur} l 0 -10" stroke="${EAU_CLAIRE}" stroke-width="2" stroke-linecap="round"/>`;
}

export function dessinObjet(cle, anime = true, voisins = {}) {
  if (OEUVRES[cle]) return OEUVRES[cle].dessin(anime);
  return (DESSINS[cle] ?? DESSINS.amphore)(anime, voisins);
}
