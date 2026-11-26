// Les animaux de la forêt, stylisés comme le reste du dessin. Ils arrivent quand la forêt est assez riche :
//   - oiseaux      : à partir de 3 arbres ; chacun vole à sa façon, au hasard, et se pose un moment dans les arbres ;
//   - hérissons    : à partir de 3 arbustes ou fleurs, dans une forêt d'au moins 8 × 8 cases ; ils trottinent et s'arrêtent ;
//   - libellules   : au-dessus d'un bassin entouré de plantes ; vol saccadé, chacune à son rythme ;
//   - poissons     : dans chaque bassin (dessinés avec le bassin, voir objets.js).
// Quand la forêt est en mauvaise santé (fuite = true), la biodiversité s'en va : les oiseaux s'envolent hors de l'écran,
// les hérissons se cachent, les libellules partent.
// Le hasard est « graine » : le même village donne les mêmes trajets (pas de saut à chaque nouvel affichage).
import { ecran } from './iso.js';
import { ESPECES } from './regles.js';

const f1 = v => v.toFixed(1);
// Petit générateur de hasard reproductible (mulberry32).
export function hasard(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Une animation le long d'étapes [{ x, y, pause (s), etat }] parcourues à vitesse constante, avec des arrêts.
// Renvoie le chemin, keyPoints / keyTimes (animateMotion, calcMode linear), la durée, et les changements d'état.
export function programme(etapes, vitesse) {
  const longueurs = etapes.map((e, i) => (i ? Math.hypot(e.x - etapes[i - 1].x, e.y - etapes[i - 1].y) : 0));
  const total = longueurs.reduce((a, b) => a + b, 0) || 1;
  let t = 0, d = 0;
  const kp = [], kt = [], etats = [];
  etapes.forEach((e, i) => {
    t += longueurs[i] / vitesse; d += longueurs[i];
    kp.push(d / total); kt.push(t); etats.push([t, e.etat ?? 'vol']);
    if (e.pause) { t += e.pause; kp.push(d / total); kt.push(t); etats.push([t, 'vol']); }
  });
  const duree = t || 1;
  return { chemin: `M ${etapes.map(e => `${f1(e.x)} ${f1(e.y)}`).join(' L ')}`, keyPoints: kp.map(v => v.toFixed(4)).join(';'),
    keyTimes: kt.map(v => Math.min(1, v / duree).toFixed(4)).join(';'), duree, etats };
}

// ——— Oiseaux : petits oiseaux ronds vus de face (mésange bleue, rouge-gorge, chardonneret, verdier) ———
const PLUMAGES = [
  { corps: '#5b97dc', ventre: '#f4d23c', tete: '#2f5fae', aile: '#3f78c4' },
  { corps: '#a88560', ventre: '#ec7a3c', tete: '#93714f', aile: '#8a6a48' },
  { corps: '#c9a26a', ventre: '#f6eedd', tete: '#d8342e', aile: '#2b2b2b' },
  { corps: '#86b44e', ventre: '#dbe86e', tete: '#5f8a34', aile: '#5f8a34' },
];
function corpsOiseau(p, i, battre) {
  const battement = sens => (battre ? `<animateTransform attributeName="transform" type="rotate" values="${sens * -35} 0 0;${sens * 30} 0 0;${sens * -35} 0 0" dur="${0.34 + (i % 3) * 0.07}s" repeatCount="indefinite"/>` : '');
  const aile = sens => `<g transform="translate(${sens * 3},0)"><g transform="rotate(${sens * -20})">${battement(sens)}<ellipse cx="${sens * 4}" cy="-0.5" rx="4.4" ry="2" fill="${p.aile}"/><ellipse cx="${sens * 5.5}" cy="-0.8" rx="2" ry="1" fill="${p.corps}" opacity=".7"/></g></g>`;
  return {
    ailesVol: `${aile(-1)}${aile(1)}`,
    ailesRepliees: `<ellipse cx="-3.6" cy="0.5" rx="1.6" ry="3.2" fill="${p.aile}"/><ellipse cx="3.6" cy="0.5" rx="1.6" ry="3.2" fill="${p.aile}"/>`,
    corps: `<ellipse cx="0" cy="0" rx="4.3" ry="4.7" fill="${p.corps}"/><ellipse cx="0" cy="1.5" rx="2.9" ry="2.9" fill="${p.ventre}"/>`
      + `<path d="M -3.9 -1.6 Q 0 -6.4 3.9 -1.6 Q 0 -3.4 -3.9 -1.6 Z" fill="${p.tete}"/>`
      + `<circle cx="-1.5" cy="-1.4" r=".8" fill="#1f1f1f"/><circle cx="1.5" cy="-1.4" r=".8" fill="#1f1f1f"/>`
      + `<circle cx="-1.3" cy="-1.7" r=".28" fill="#fff"/><circle cx="1.7" cy="-1.7" r=".28" fill="#fff"/>`
      + `<path d="M -0.9 -0.3 L 0.9 -0.3 L 0 1.1 Z" fill="#f0a030"/>`,
  };
}

// Un oiseau : des points de passage au hasard au-dessus de la forêt, entrecoupés de pauses au sommet d'un arbre.
function oiseau(i, alea, zone, perchoirs, anime, fuite) {
  const c = corpsOiseau(PLUMAGES[i % PLUMAGES.length], i, anime);
  const enVol = () => { const [x, y] = ecran(zone.min + alea() * zone.taille, zone.min + alea() * zone.taille, 60 + alea() * 70); return { x, y }; };
  const perchoir = () => perchoirs[Math.floor(alea() * perchoirs.length)];
  if (!anime) { const pose = perchoirs.length ? perchoir() : enVol(); return `<g class="oiseau" transform="translate(${f1(pose.x)},${f1(pose.y)})">${c.ailesRepliees}${c.corps}</g>`; }
  if (fuite) {
    // La forêt va mal : l'oiseau quitte son arbre et s'envole hors de l'écran, sans revenir.
    const depart = perchoirs.length ? perchoir() : enVol();
    const sortie = { x: depart.x + (alea() < 0.5 ? -1 : 1) * (500 + alea() * 300), y: depart.y - 380 - alea() * 200 };
    return `<g class="oiseau fuite" transform="translate(${f1(depart.x)},${f1(depart.y)})">${c.ailesVol}${c.corps}`
      + `<animateTransform attributeName="transform" type="translate" from="${f1(depart.x)} ${f1(depart.y)}" to="${f1(sortie.x)} ${f1(sortie.y)}" dur="${(3.5 + alea() * 2).toFixed(1)}s" begin="${(0.6 + i * 0.4).toFixed(2)}s" fill="freeze"/></g>`;
  }
  const etapes = [];
  const nb = 6 + Math.floor(alea() * 4);
  for (let k = 0; k < nb; k++) {
    if (perchoirs.length && alea() < 0.4) { const pr = perchoir(); etapes.push({ x: pr.x + (alea() - 0.5) * 6, y: pr.y, pause: 2 + alea() * 5, etat: 'pose' }); }
    else etapes.push(enVol());
  }
  etapes.push({ x: etapes[0].x, y: etapes[0].y });            // retour au point de départ : la boucle reste fluide
  const pr = programme(etapes, 38 + alea() * 22);
  const begin = `-${(alea() * pr.duree).toFixed(1)}s`;
  // Ailes ouvertes en vol, repliées quand il est posé (on montre l'un ou l'autre groupe).
  const temps = pr.etats.map(([t]) => Math.min(1, t / pr.duree).toFixed(4)).join(';');
  const bascule = etat => `<animate attributeName="opacity" calcMode="discrete" values="${pr.etats.map(([, e]) => (e === etat ? 1 : 0)).join(';')}" keyTimes="${temps}" dur="${pr.duree.toFixed(1)}s" begin="${begin}" repeatCount="indefinite"/>`;
  return `<g class="oiseau"><g>${bascule('vol')}${c.ailesVol}</g><g opacity="0">${bascule('pose')}${c.ailesRepliees}</g>${c.corps}`
    + `<animateMotion dur="${pr.duree.toFixed(1)}s" begin="${begin}" repeatCount="indefinite" calcMode="linear" keyPoints="${pr.keyPoints}" keyTimes="${pr.keyTimes}" path="${pr.chemin}"/></g>`;
}

// ——— Hérissons : ils trottinent d'un arbuste à l'autre, s'arrêtent, repartent ———
function herisson(points, alea, anime, fuite) {
  const corps = `<ellipse cx="0" cy="-3.5" rx="6" ry="3.6" fill="#8a6440"/>`
    + `<path d="M -6 -3 L -5 -7 L -3 -5 L -1.5 -8.4 L 0 -5.5 L 1.6 -8.2 L 3 -5.2 L 4.6 -6.8 L 5 -3.6 Z" fill="#5a3f27"/>`
    + `<ellipse cx="6" cy="-2.6" rx="2.6" ry="1.8" fill="#c9a27a"/><circle cx="8.4" cy="-2.6" r=".9" fill="#2b2b2b"/><circle cx="6.4" cy="-3.4" r=".6" fill="#2b2b2b"/>`;
  const [x0, y0] = points[0];
  if (!anime || points.length < 2) return `<g class="herisson" transform="translate(${f1(x0)},${f1(y0)})">${corps}</g>`;
  if (fuite) // la forêt va mal : il se roule en boule et disparaît sous l'arbuste
    return `<g class="herisson fuite" transform="translate(${f1(x0)},${f1(y0)})"><g>${corps}<animateTransform attributeName="transform" type="scale" values="1;0.6;0" dur="1.6s" begin="${(0.5 + alea()).toFixed(1)}s" fill="freeze"/></g></g>`;
  const etapes = points.map(([x, y]) => ({ x, y, pause: 1 + alea() * 4 }));
  etapes.push({ x: x0, y: y0 });
  const pr = programme(etapes, 9 + alea() * 5);
  return `<g class="herisson">${corps}<animateMotion dur="${pr.duree.toFixed(1)}s" begin="-${(alea() * pr.duree).toFixed(1)}s" repeatCount="indefinite" calcMode="linear" keyPoints="${pr.keyPoints}" keyTimes="${pr.keyTimes}" path="${pr.chemin}"/></g>`;
}

// ——— Libellules : vol saccadé autour du bassin, arrêts sur place, chacune à son rythme ———
function libellule(cx, cy, alea, anime, fuite) {
  const aile = 'rgba(210,235,250,.75)';
  const corps = `<line x1="-5" y1="0" x2="5" y2="0" stroke="#2f7fb8" stroke-width="1.6" stroke-linecap="round"/>`
    + `<ellipse cx="-1" cy="-2.4" rx="1.4" ry="3.2" fill="${aile}"/><ellipse cx="1.6" cy="-2.4" rx="1.4" ry="3.2" fill="${aile}"/>`
    + `<ellipse cx="-1" cy="2.4" rx="1.2" ry="2.6" fill="${aile}"/><ellipse cx="1.6" cy="2.4" rx="1.2" ry="2.6" fill="${aile}"/>`;
  if (!anime) return `<g class="libellule" transform="translate(${f1(cx)},${f1(cy)})">${corps}</g>`;
  if (fuite) return `<g class="libellule fuite" transform="translate(${f1(cx)},${f1(cy)})">${corps}<animateTransform attributeName="transform" type="translate" from="${f1(cx)} ${f1(cy)}" to="${f1(cx + 220 + alea() * 200)} ${f1(cy - 240 - alea() * 120)}" dur="2.5s" begin="${(0.3 + alea()).toFixed(1)}s" fill="freeze"/></g>`;
  const etapes = Array.from({ length: 6 + Math.floor(alea() * 4) }, () => ({ x: cx + (alea() - 0.5) * 34, y: cy + (alea() - 0.5) * 18, pause: alea() < 0.5 ? 0.4 + alea() * 1.4 : 0 }));
  etapes.push({ x: etapes[0].x, y: etapes[0].y });
  const pr = programme(etapes, 30 + alea() * 30);
  return `<g class="libellule">${corps}<animateMotion dur="${pr.duree.toFixed(1)}s" begin="-${(alea() * pr.duree).toFixed(1)}s" repeatCount="indefinite" calcMode="linear" keyPoints="${pr.keyPoints}" keyTimes="${pr.keyTimes}" path="${pr.chemin}"/></g>`;
}

// elements : végétaux et décors avec leur position sur le terrain (tx, ty = centre de la case).
// fuite : null (forêt en forme), 'depart' (les animaux s'en vont sous nos yeux) ou 'partie' (ils sont déjà partis).
export function dessinerFaune({ elements, taille, centre, anime = true, fuite = null }) {
  if (fuite === 'partie') return '';
  const vegetaux = elements.filter(e => !e.objet);
  const arbres = vegetaux.filter(e => ESPECES[e.espece]?.categorie === 'arbres' && e.stade >= 1);
  const petits = vegetaux.filter(e => ESPECES[e.espece]?.categorie !== 'arbres');
  const graine = elements.reduce((s, e) => s + e.x * 31 + e.y * 17, 7);
  let svg = '';

  // Hérissons
  if (petits.length >= 3 && taille >= 8) {
    const groupes = [petits.slice(0, 4), petits.slice(4, 8)].filter(g => g.length >= 2).slice(0, 2);
    groupes.forEach((g, k) => { svg += herisson(g.map(e => ecran(e.tx + 0.35, e.ty + 0.35)), hasard(graine + 100 + k), anime, fuite); });
  }

  // Libellules : 1 ou 2 au-dessus d'un bassin s'il y a une plante juste à côté.
  elements.filter(e => e.espece === 'bassin').forEach((b, k) => {
    if (!vegetaux.some(v => Math.max(Math.abs(v.x - b.x), Math.abs(v.y - b.y)) <= 1)) return;
    const alea = hasard(graine + 200 + k);
    const [x, y] = ecran(b.tx, b.ty, 22 + alea() * 10);
    for (let n = 0, nb = alea() < 0.5 ? 2 : 1; n < nb; n++) svg += libellule(x, y, alea, anime, fuite);
  });

  // Oiseaux : vols au hasard au-dessus de la forêt, pauses au sommet des arbres.
  if (arbres.length >= 3) {
    const n = Math.min(5, 1 + Math.floor((arbres.length - 3) / 3) + (taille >= 10 ? 1 : 0));
    const perchoirs = arbres.map(a => { const [x, y] = ecran(a.tx, a.ty, a.stade >= 2 ? 52 : 34); return { x, y }; });
    const zone = { min: centre - taille / 2, taille };
    for (let i = 0; i < n; i++) svg += oiseau(i, hasard(graine + i * 13), zone, perchoirs, anime, fuite);
  }
  return svg;
}
