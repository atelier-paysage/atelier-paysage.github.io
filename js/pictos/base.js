// COPIE de l'Atelier (app/shared/pictos/base.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 — LA BASE DE PICTOGRAMMES « MAISON » réunie : un seul point d'entrée pour l'Atelier, le site et les tests.
//   pictoPourMot('arrosage')  → 'arrosoir' (ou null)        : le mot-clé « arros* » couvre « arroser », « arrosage »…
//   pictoPourTexte(phrase)    → le premier picto reconnu (mots composés d'abord : « taille-haie » avant « taille »)
//   svgPicto('arrosoir')      → le texte SVG (tuile de la couleur de la famille, titre accessible)
//   PICTOS, FAMILLES, LOGO_RUBRIQUE, listePictos()
// (index.js, à côté, garde les pictogrammes du modèle Word d'Anthony pour les encadrés : on n'y touche pas.)
import { FAMILLES } from './commun.js';
import { VEGETAL } from './vegetal.js';
import { SOL_EAU } from './sol-eau.js';
import { OUTILS, MACHINES } from './outils.js';
import { SECURITE } from './securite.js';
import { GESTES } from './gestes.js';
import { CHANTIER, DECHETS, REPERES } from './chantier.js';
import { RUBRIQUES, LOGO_RUBRIQUE } from './rubriques.js';
import { DETAILS } from './details.js';

export { FAMILLES, LOGO_RUBRIQUE };
export const PICTOS = { ...VEGETAL, ...SOL_EAU, ...OUTILS, ...MACHINES, ...SECURITE, ...GESTES, ...CHANTIER, ...DECHETS, ...REPERES, ...DETAILS, ...RUBRIQUES };

export const sansAccent = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();

// Le dictionnaire : chaque clé « mot » ou « debut* », rangée de la plus longue à la plus courte (le plus précis gagne).
const CLES = [];
for (const [id, e] of Object.entries(PICTOS)) {
  for (const brut of String(e.mots || '').split('|')) {
    const k = sansAccent(brut);
    if (!k) continue;
    const etoile = k.endsWith('*');
    CLES.push({ id, cle: etoile ? k.slice(0, -1) : k, debut: etoile });
  }
}
CLES.sort((a, b) => b.cle.length - a.cle.length);

const echapper = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const motifs = CLES.map(c => ({ ...c, re: new RegExp(`(^|[^a-z0-9])${echapper(c.cle)}${c.debut ? '' : '(?![a-z0-9])'}`) }));

export function pictoPourMot(mot) {
  const m = sansAccent(mot);
  if (!m) return null;
  for (const c of CLES) if (c.debut ? m.startsWith(c.cle) : m === c.cle) return c.id;
  return null;
}

// Tous les pictos d'un texte, dans l'ordre où ils apparaissent (sans doublon). Les rubriques n'en font pas partie.
export function pictosDuTexte(texte) {
  const t = ` ${sansAccent(texte)} `;
  const trouves = [];
  const pris = [];                                      // morceaux déjà couverts par un mot plus long
  for (const c of motifs) {
    const r = c.re.exec(t);
    if (!r) continue;
    const debut = r.index + r[1].length, fin = debut + c.cle.length;
    if (pris.some(([a, b]) => debut < b && fin > a)) continue;
    pris.push([debut, fin]);
    if (!trouves.some(x => x.id === c.id)) trouves.push({ id: c.id, pos: debut, mot: c.cle });
  }
  return trouves.sort((a, b) => a.pos - b.pos);
}
// Un objet concret du métier passe avant un simple repère (« important », « loi »…).
export const pictoPourTexte = (texte) => { const l = pictosDuTexte(texte); return (l.find(x => PICTOS[x.id].famille !== 'repere') || l[0])?.id || null; };

const echapperXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export function svgPicto(id, { tuile = true, taille = null, titre = true } = {}) {
  const e = PICTOS[id];
  if (!e) return '';
  const [fond] = FAMILLES[e.famille] || ['#eeeeee'];
  const dim = taille ? ` width="${taille}" height="${taille}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"${dim} role="img" aria-label="${echapperXml(e.nom)}">${titre ? `<title>${echapperXml(e.nom)}</title>` : ''}${tuile ? `<rect x="3" y="3" width="90" height="90" rx="22" fill="${fond}"/>` : ''}${e.corps}</svg>`;
}

export const listePictos = (famille = null) => Object.entries(PICTOS).filter(([, e]) => !famille || e.famille === famille).map(([id, e]) => ({ id, ...e }));
export const nomPicto = (id) => PICTOS[id]?.nom || '';
export const estPicto = (id) => Object.prototype.hasOwnProperty.call(PICTOS, id);
