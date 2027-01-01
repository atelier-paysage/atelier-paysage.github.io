// Le feuillage et le tapis de feuilles du pendu (idée 341). Environ 1 600 feuilles : les redessiner à chaque image ferait
// ramer un ordinateur modeste. Chaque état (saison, feuilles restantes) est donc dessiné UNE fois sur une toile, et on passe
// de l'un à l'autre par un simple fondu : la nouvelle toile apparaît sur l'ancienne, qui est ensuite retirée.
import { h } from '../dom.js';
import { dessinArbre, VAGUES, BRINS } from './pendu-arbre.js';
import { sansMouvement, tomber } from './pendu-animations.js';

// Les 4 tons des feuilles, du plus foncé au plus clair.
export const TONS_SAISON = {
  ete: ['#2f7038', '#4b9544', '#74b853', '#abdc78'], automne: ['#a9501f', '#cf7426', '#eb9f35', '#fbcf62'], fin: ['#6b321d', '#874226', '#a9562c', '#cf8248'],
  hiver: ['#6b5040', '#7d5f4c', '#9c7a62', '#c8b3a2'], printemps: ['#c9698c', '#e088a8', '#f3a9c2', '#fde0ea'],
};
const TAPIS = [1, 3, 0], FONDU = 1800;
let chemins = null;
const lesChemins = () => (chemins ??= { feuilles: dessinArbre().feuilles.map(t => t.map(d => new Path2D(d))), tapis: dessinArbre().tapis.map(t => t.map(d => new Path2D(d))) });
const vaguesDepuis = v => Array.from({ length: VAGUES - v }, (_, k) => v + k);

// willReadFrequently : dessin par le processeur ; la carte graphique est très lente avec autant de petites formes (mesuré).
function toile(lieu, peindre) {
  const r = Math.min(2, globalThis.devicePixelRatio || 1), L = Math.round(lieu.clientWidth * r), H = Math.round(lieu.clientHeight * r);
  const c = h('canvas', { class: 'pd-toile', width: Math.max(1, L), height: Math.max(1, H) }), x = c.getContext('2d', { willReadFrequently: true }), e = Math.min(L / 400, H / 412);
  x.setTransform(e, 0, 0, e, (L - 400 * e) / 2, H - 412 * e);        // le même cadre que le tronc : 400 × 412, calé en bas au milieu
  peindre(x);
  return c;
}
const peindreFeuilles = (x, saison, vagues, brin = null) => lesChemins().feuilles.forEach((tons, t) => { x.fillStyle = TONS_SAISON[saison][t];
  for (const v of vagues) for (let b = 0; b < BRINS; b++) if (brin == null || b === brin) x.fill(tons[v * BRINS + b]); });
const peindreTapis = (x, saison, nombre) => { for (let v = 0; v < nombre; v++) lesChemins().tapis[v].forEach((d, t) => { x.fillStyle = TONS_SAISON[saison][TAPIS[t]]; x.fill(d); }); };

// scene → montrer(saison, tombees) : met l'arbre et le tapis dans cet état, en douceur quand c'est possible.
export function feuillage(scene) {
  const arbre = scene.querySelector('.pd-feuillage'), sol = scene.querySelector('.pd-tapis'), vol = scene.querySelector('.pd-vol');
  let etat = null;
  const poser = (lieu, toiles, { delai = 0, pas = 0, duree = FONDU, avant = null } = {}) => {
    const vieilles = [...lieu.children];
    if (avant) lieu.append(avant);
    lieu.append(...toiles);
    if (sansMouvement() || !etat) { vieilles.forEach(v => v.remove()); avant?.remove(); return; }
    if (avant) vieilles.forEach(v => v.remove());                     // l'ancienne image, refaite sans les feuilles qui partent
    const fondus = toiles.map((t, k) => t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duree, delay: delai + k * pas, easing: 'ease-in-out', fill: 'backwards' }).finished);
    Promise.all(fondus).then(() => { avant?.remove(); vieilles.forEach(v => v.remove()); }).catch(() => {});
  };
  const tout = (saison, tombees) => { poser(arbre, [toile(arbre, x => peindreFeuilles(x, saison, vaguesDepuis(tombees)))]); poser(sol, [toile(sol, x => peindreTapis(x, saison, tombees))]); };
  globalThis.ResizeObserver && new ResizeObserver(() => { if (etat && arbre.firstChild && arbre.lastChild.width !== Math.round(arbre.clientWidth * Math.min(2, devicePixelRatio || 1))) { const e = etat; etat = null; tout(e.saison, e.tombees); etat = e; } }).observe(arbre);
  return (saison, tombees) => {
    const avant = etat;
    if (avant && avant.saison === saison && avant.tombees === tombees) return;
    if (!avant || sansMouvement()) { etat = null; tout(saison, tombees); } else if (tombees === avant.tombees + 1) {
      // Une vague se détache : elle plane (avec sa couleur d'avant), et ce qui reste change doucement de couleur.
      tomber(vol, avant.tombees, Array.from({ length: BRINS }, (_, b) => toile(vol, x => peindreFeuilles(x, avant.saison, [avant.tombees], b))), TONS_SAISON[avant.saison]);
      const reste = vaguesDepuis(tombees), image = s => toile(arbre, x => peindreFeuilles(x, s, reste));
      if (saison === avant.saison) { const i = image(saison); arbre.replaceChildren(i); } else poser(arbre, [image(saison)], { avant: image(avant.saison) });
      poser(sol, [toile(sol, x => peindreTapis(x, saison, tombees))], { delai: 1050, duree: 700 });
    } else {
      // L'arbre refleurit ou repousse : deux vagues, puis deux autres… partout dans la couronne.
      poser(arbre, [0, 1, 2, 3].map(k => toile(arbre, x => peindreFeuilles(x, saison, [7 - k * 2, 6 - k * 2].filter(v => v >= tombees)))), { pas: 260, duree: 650 });
      [...sol.children].forEach(t => t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => t.remove()).catch(() => {}));
      if (tombees) poser(sol, [toile(sol, x => peindreTapis(x, saison, tombees))]);
    }
    etat = { saison, tombees };
  };
}
