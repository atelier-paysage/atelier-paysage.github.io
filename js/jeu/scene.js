// La scène du village : une grande île de pelouse en isométrique, la forêt au centre (terre qui verdit autour des
// arbres, qui s'agrandit quand elle se remplit), les bâtiments des modules aux quatre coins, le secrétariat et le
// terrain de pétanque, reliés par des chemins. Dans la forêt : végétaux, décor, allées et animaux.
import { point, ecran, poly, chemin, etiquette, echapper } from './iso.js';
import { dessinerBatiment } from './batiments.js';
import { dessinArbre } from './arbres.js';
import { dessinObjet } from './objets.js';
import { dessinerAllee } from './allees.js';
import { dessinerFaune } from './faune.js';
import { dessinerSol } from './sol.js';
import { dessinerCanards } from './canards.js';
import { bordIle } from './bord-ile.js';
import { arbresDuContour } from './contour.js';
import { zone as calculerZone, estVegetal, MATIERES, nomDe, casesDe, casesCote } from './regles.js';

// Le terrain fait 22 × 22 cases tant que la forêt ne dépasse pas 14 × 14 ; au-delà, l'île grandit avec elle
// (2 cases de plus par rangée achetée) et les bâtiments s'écartent : tout est recalculé par reglerTerrain().
const N_BASE = 22, ANNEAUX_BASE = 4;
export let N = N_BASE;                // taille du terrain (cases)
export let ORIGINE = 6;               // la position de forêt (0, 0) est cette case du terrain
let M = N / 2;
// La zone dessinée (en unités du dessin) : sert au cadrage et au zoom de la vue.
export let CADRE = {};
let PLACES = {};
function reglerTerrain(anneaux) {
  const e = Math.max(0, anneaux - ANNEAUX_BASE);
  N = N_BASE + 2 * e; ORIGINE = 6 + e; M = N / 2;
  CADRE = { x: -N * 32 - 20, y: -190, largeur: N * 64 + 40, hauteur: N * 32 + 240 };
  PLACES = placesBatiments();
}

// Où se trouve chaque bâtiment (coin haut du carré 3 × 3) et d'où part son chemin vers la forêt (côté de la forêt).
const placesBatiments = () => ({
  MP1:   { x: 0.8,      y: 0.8,      depart: [2.3, 2.3],         vers: (a, b) => [a - 0.4, a - 0.4] },
  MP2:   { x: N - 3.8,  y: 0.8,      depart: [N - 2.3, 2.3],     vers: (a, b) => [b + 0.4, a - 0.4] },
  MP3:   { x: N - 3.8,  y: N - 3.8,  depart: [N - 2.3, N - 2.3], vers: (a, b) => [b + 0.4, b + 0.4] },
  MP4:   { x: 0.8,      y: N - 3.8,  depart: [2.3, N - 2.3],     vers: (a, b) => [a - 0.4, b + 0.4] },
  VEG:   { x: M - 1.5,  y: N - 3.4,  depart: [M, N - 1.9],       vers: (a, b) => [M, b + 0.4] },   // la serre des végétaux (26/11)
  admin: { x: M - 1.5,  y: 0.4,      depart: [M, 1.9],           vers: (a) => [M, a - 0.4] },
  jeux:  { x: 0.4,      y: M - 1.5,  depart: [1.9, M],           vers: (a) => [a - 0.4, M] },
});
reglerTerrain(0);

const DECOR = [
  ['fleurs', 5.2, 1.6], ['fleurs', 14.6, 2.8], ['caillou', 15.2, 1.3], ['fleurs', 20.6, 7.4], ['fleurs', 1.6, 6.0],
  ['caillou', 3.4, 14.8], ['fleurs', 8.2, 20.4], ['fleurs', 13.9, 19.9], ['caillou', 11.2, 21.1], ['fleurs', 20.2, 15.0],
  ['fleurs', 9.8, 4.4], ['fleurs', 17.4, 9.4], ['caillou', 18.2, 18.6],      // les arbres : voir contour.js
];

function etang(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; pts.push(point(cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 0.8)); }
  return poly(pts, '#5fa8c9', 'stroke="#d9eef6" stroke-width="3"') + `<ellipse cx="${ecran(cx - 0.3, cy - 0.2)[0]}" cy="${ecran(cx - 0.3, cy - 0.2)[1]}" rx="10" ry="3" fill="#bfe3f0"/>`;
}

function decor([type, x, y]) {
  [x, y] = [x * N / N_BASE, y * N / N_BASE];        // le petit décor s'écarte quand l'île grandit
  const [sx, sy] = ecran(x, y);
  if (type === 'fleurs') return `<g transform="translate(${sx},${sy})"><circle cx="-6" cy="0" r="3" fill="#f3d34a"/><circle cx="3" cy="-3" r="3" fill="#ffffff"/><circle cx="7" cy="2" r="3" fill="#e58fb0"/><circle cx="-1" cy="3" r="2.5" fill="#c8572e"/></g>`;
  return `<g transform="translate(${sx},${sy})"><ellipse cx="0" cy="0" rx="9" ry="5" fill="#a9a59b"/><ellipse cx="-2" cy="-2" rx="5" ry="2.5" fill="#c9c5bb"/></g>`;
}


// Le même végétal, planté cent fois, n'est dessiné qu'une fois : les autres le recopient (les haies ont beaucoup de feuilles).
let serie = 0;
function partage() {
  const connus = new Map(), nom = `v${++serie}`;
  return { poser: d => { if (!connus.has(d)) connus.set(d, `${nom}-${connus.size}`); return `<use href="#${connus.get(d)}"/>`; }, defs: () => `<defs>${[...connus].map(([d, id]) => `<g id="${id}">${d}</g>`).join('')}</defs>` };
}

export const lienBatiment = b => b.lien ?? `#/batiment/${b.id}`;

// options :
//   batiments, arbres (végétaux et décors présents, positions de forêt), allees, fatigue (0–1), nouveau (id),
//   mode : null | 'vegetal' | 'objet' | 'allee' | 'deplacement' (les cases possibles deviennent cliquables),
//   cible : l'élément déplacé (mode 'deplacement'), tempete : true si un document important est demandé.
export function dessinerVillage({ batiments, arbres, allees = [], fatigue = 0, mode = null, cible = null, nouveau = null, tempete: orage = false, plantation = false, agrandissements = 0, choix = null, notifications = {}, fuite = null, apparences = {} }) {
  if (plantation && !mode) mode = 'vegetal';
  const anime = !matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.calme !== 'oui';   // mode calme : rien ne bouge
  const z = calculerZone(arbres, allees, agrandissements);
  reglerTerrain(z.anneaux);
  const F0 = ORIGINE + z.min, F1 = ORIGINE + z.max;
  const herbe = '#8cc46a';
  let fond = '';
  // L'île : dessus en herbe, côtés en terre.
  fond += poly([point(0, N), point(N, N), point(N, N, -26), point(0, N, -26)], '#8a5a3b') + poly([point(N, 0), point(N, N), point(N, N, -26), point(N, 0, -26)], '#6f4529');
  fond += poly([point(0, N, -26), point(N, N, -26), point(N, N, -34), point(0, N, -34)], '#5c3a22');
  fond += poly([point(0, 0), point(N, 0), point(N, N), point(0, N)], herbe, 'stroke="#79ad5a" stroke-width="2"');
  fond += bordIle(N, F0, F1);                           // herbes dispersées par touffes, fleurs, bord irrégulier
  // La mare : à sa place habituelle, ou poussée vers le bord quand la forêt grandit (elle ne passe jamais dessous).
  const MARE_R = 1.3, mareX = Math.max(N - 2.6, F1 + 0.55 + MARE_R * 1.2), mareY = M + 1.2;
  fond += etang(mareX, mareY, MARE_R);
  // Chemins et allée autour de la forêt (ils suivent la forêt quand elle s'agrandit).
  for (const b of batiments) { const p = PLACES[b.id]; if (p) fond += chemin(...p.depart, ...p.vers(F0, F1), 0.9, '#d8c49a'); }
  fond += poly([point(F0 - 0.45, F0 - 0.45), point(F1 + 0.45, F0 - 0.45), point(F1 + 0.45, F1 + 0.45), point(F0 - 0.45, F1 + 0.45)], '#d8c49a');
  // Le sol de la forêt : terre nue qui verdit autour des végétaux.
  const vegetaux = arbres.filter(a => !a.objet);
  fond += dessinerSol(F0, F0, z.taille, vegetaux.map(a => ({ ...a, x: a.x - z.min, y: a.y - z.min })), fatigue);
  // Les allées (cliquables hors des modes de construction).
  for (const a of allees) {
    const svg = dessinerAllee(a.matiere, ORIGINE + a.x, ORIGINE + a.y);
    fond += mode ? svg : `<g class="case-allee" data-x="${a.x}" data-y="${a.y}" role="button" tabindex="0" aria-label="${echapper(`Allée en ${MATIERES[a.matiere]?.nom.toLowerCase() ?? a.matiere}`)}">${svg}</g>`;
  }
  // Petite clôture en bois autour de la forêt.
  const coins = [[F0 - 0.1, F0 - 0.1], [F1 + 0.1, F0 - 0.1], [F1 + 0.1, F1 + 0.1], [F0 - 0.1, F1 + 0.1]];
  let cloture = '';
  coins.forEach((c, k) => {
    const s = coins[(k + 1) % 4];
    cloture += `<polyline points="${point(c[0], c[1], 7)} ${point(s[0], s[1], 7)}" fill="none" stroke="#a0784f" stroke-width="2.5"/>`;
  });

  // Les cases possibles, cliquables pendant une construction.
  let cases = '';
  if (mode) {
    const occupe = new Map(arbres.filter(a => a.id !== cible?.id).flatMap(a => casesDe(a).map(([x, y]) => [`${x},${y}`, a])));
    const pave = new Set(allees.map(a => `${a.x},${a.y}`));
    const vegetal = mode === 'vegetal' || (mode === 'deplacement' && cible && !cible.objet);
    // La grande fontaine (2 × 2) : on touche la case du haut ; les 4 cases doivent être libres.
    const t = mode === 'objet' ? casesCote(choix) : mode === 'deplacement' && cible ? casesCote(cible.espece) : 1;
    const libre = (i, j) => { const cle = `${i},${j}`, el = occupe.get(cle); return !(mode === 'allee' ? (el && !el.objet) : (el || (vegetal && pave.has(cle)))); };
    for (let i = z.min; i <= z.max - t; i++) for (let j = z.min; j <= z.max - t; j++) {
      let ok = true;
      for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) if (!libre(i + a, j + b)) ok = false;
      if (!ok) continue;
      const x = ORIGINE + i, y = ORIGINE + j;
      cases += `<polygon class="case-libre" data-x="${i}" data-y="${j}" points="${[point(x + 0.02, y + 0.02), point(x + 0.98, y + 0.02), point(x + 0.98, y + 0.98), point(x + 0.02, y + 0.98)].join(' ')}" role="button" tabindex="0" aria-label="Choisir cette case"/>`;
    }
  }

  // Objets triés de l'arrière vers l'avant (le plus proche est dessiné en dernier).
  const objets = [], vegetal = partage();
  for (const b of batiments) {
    const p = PLACES[b.id]; if (!p) continue;
    const ap = apparences[b.style], [ax, ay] = ecran(p.x, p.y);       // une apparence achetée remplace le dessin de base
    const d = ap ? { svg: `<g transform="translate(${ax.toFixed(1)},${ay.toFixed(1)})">${ap.svg}</g>`, hauteur: ap.hauteur } : dessinerBatiment(b.style, p.x, p.y);
    const [ex, ey] = ecran(p.x + 1.5, p.y + 1.5, d.hauteur + 10);
    const [cx, cy] = ecran(p.x + 1.5, p.y + 1.5, d.hauteur / 2);
    const lien = lienBatiment(b);
    // « ! » au-dessus du bâtiment : rouge pour un document demandé (tempête), orange pour un cours à travailler.
    const aTravailler = notifications[b.id] ?? 0;
    // Le « ! » reste posé au-dessus du bâtiment (groupe extérieur) ; seul le groupe intérieur bouge, doucement, de haut en bas.
    const pastille = (couleur, classe) => `<g transform="translate(${ex.toFixed(0)},${(ey - 52).toFixed(0)})"><g class="alerte-batiment ${classe}"><circle r="13" fill="${couleur}" stroke="#fff" stroke-width="3"/><text y="5.5" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">!</text></g></g>`;
    const alerte = orage && b.id === 'admin' ? pastille('#d0343c', 'document') : aTravailler ? pastille('#e8742c', 'cours-a-faire') : '';
    const precision = orage && b.id === 'admin' ? ' — un document t\'attend' : aTravailler ? ` — ${aTravailler} cours à travailler` : '';
    objets.push({ profondeur: p.x + p.y + 3, svg: `<a href="${lien}" class="batiment" data-cx="${cx.toFixed(0)}" data-cy="${cy.toFixed(0)}" aria-label="${echapper(`${b.code} · ${b.lieu}${precision}`)}"><g class="corps">${d.svg}</g></a>`,
      etiquette: `<a href="${lien}" class="lien-etiquette" data-cx="${cx.toFixed(0)}" data-cy="${cy.toFixed(0)}" tabindex="-1" aria-hidden="true">${etiquette(ex, ey, b.code, b.lieu, b.id === 'admin' ? '#3a6f9a' : b.id === 'jeux' ? '#9a5a1e' : '#2f5228')}${alerte}</a>` });
  }
  const dansForet = (x, y) => x > F0 - 0.8 && x < F1 + 0.8 && y > F0 - 0.8 && y < F1 + 0.8;
  for (const d of DECOR) { const k = N / N_BASE; if (!dansForet(d[1] * k, d[2] * k)) objets.push({ profondeur: (d[1] + d[2]) * k, svg: decor(d) }); }
  // Les arbres du contour : ils se décalent quand la forêt grandit, et ne gênent jamais le doigt.
  const chemins = batiments.flatMap(b => { const p = PLACES[b.id]; return p ? [[...p.depart, ...p.vers(F0, F1)]] : []; });
  for (const t of arbresDuContour({ N, F0, F1, places: batiments.flatMap(b => PLACES[b.id] ?? []), chemins, mare: { x: mareX, y: mareY, r: MARE_R }, degager: PLACES[batiments.find(b => b.style === 'petanque')?.id] })) {
    const [sx, sy] = ecran(t.x, t.y);
    objets.push({ profondeur: t.x + t.y, svg: `<g class="arbre-decor" pointer-events="none" transform="translate(${sx.toFixed(1)},${sy.toFixed(1)})"><g class="pousse">${vegetal.poser(dessinArbre(t.espece, t.stade, 0, 0))}</g></g>` });
  }
  const places = [];
  for (const a of arbres) {
    const cote = casesCote(a.espece);
    const tx = ORIGINE + a.x + cote / 2, ty = ORIGINE + a.y + cote / 2;
    places.push({ ...a, tx, ty });
    const [sx, sy] = ecran(tx, ty);
    const voisinDe = (dx, dy) => arbres.some(o => o.espece === a.espece && o.x === a.x + dx && o.y === a.y + dy && o.id !== cible?.id);
    const voisins = a.espece === 'bassin' && a.id !== cible?.id ? { xm: voisinDe(-1, 0), xp: voisinDe(1, 0), ym: voisinDe(0, -1), yp: voisinDe(0, 1) } : {};
    voisins.graine = a.x * 31 + a.y * 17 + 5;              // le même bassin garde les mêmes trajets de poissons d’un affichage à l’autre
    const dessin = a.objet ? (cote > 1 ? `<g transform="scale(${cote * 0.85})">${dessinObjet(a.espece, anime, voisins)}</g>` : dessinObjet(a.espece, anime, voisins)) : vegetal.poser(dessinArbre(a.espece, a.stade, fatigue, fatigue ? (a.x * 7 + a.y) % 6 : 0));
    const enDeplacement = cible && a.id === cible.id;
    objets.push({ profondeur: tx + ty, svg: `<g class="element${a.objet ? ' objet' : ' arbre'}${a.id === nouveau ? ' nouveau' : ''}${enDeplacement ? ' deplace' : ''}" data-id="${a.id}" transform="translate(${sx.toFixed(1)},${sy.toFixed(1)})" role="button" tabindex="${mode ? -1 : 0}" aria-label="${echapper(nomDe(a.espece))}"><g class="pousse">${dessin}</g></g>` });
  }
  objets.sort((a, b) => a.profondeur - b.profondeur);
  // Les canards de la mare : ils nagent, se promènent dans l'herbe, et vont jusqu'au bassin de la forêt s'il y en a un
  // (le plus proche de la mare). Dessinés avec les animaux, par-dessus le reste.
  const bassins = places.filter(p => p.espece === 'bassin').sort((a, b) => Math.hypot(a.tx - mareX, a.ty - mareY) - Math.hypot(b.tx - mareX, b.ty - mareY));
  const faune = dessinerFaune({ elements: places, taille: z.taille, centre: (F0 + F1) / 2, anime, fuite })
    + dessinerCanards(mareX, mareY, MARE_R, anime, bassins[0] ? { x: bassins[0].tx, y: bassins[0].ty } : null);

  const [fx, fy] = ecran((F0 + F1) / 2, (F0 + F1) / 2);
  return `<svg class="village${mode ? ' en-plantation' : ''}${orage ? ' tempete' : ''}" data-foret-x="${fx}" data-foret-y="${fy}" data-taille-foret="${z.taille}" viewBox="${CADRE.x} ${CADRE.y} ${CADRE.largeur} ${CADRE.hauteur}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Le village et ta forêt">
    <g class="nuages" aria-hidden="true"><ellipse class="nuage" cx="-520" cy="-130" rx="70" ry="18"/><ellipse class="nuage n2" cx="380" cy="-160" rx="90" ry="20"/><ellipse class="nuage" cx="60" cy="-175" rx="50" ry="12"/></g>
    ${vegetal.defs()}${fond}${cloture}${cases}${objets.map(o => o.svg).join('')}<g class="faune" aria-hidden="true">${faune}</g>${objets.filter(o => o.etiquette).map(o => o.etiquette).join('')}
  </svg>`;
}
