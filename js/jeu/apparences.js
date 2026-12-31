// Les apparences des bâtiments (idée 323, 31/12/2026) : l'élève achète avec ses feuilles un nouveau dessin pour un
// bâtiment du village. Le bâtiment de base est gratuit et reste toujours disponible ; un achat est gardé pour toujours
// (non remboursé), et on change d'apparence gratuitement parmi celles qu'on a.
// Deux actions dans le journal de l'élève :
//   batiment-achat { cle, cout }       → l'apparence est à lui, et elle est posée tout de suite
//   batiment-choix { batiment, cle }   → il pose une apparence déjà achetée (cle null : le bâtiment de base)
import * as D from '../donnees.js';
import { surCetOrdinateur } from '../en-attente.js';
import { APPARENCES } from './apparences-liste.js';

export { APPARENCES };
const PAR_CLE = new Map(Object.entries(APPARENCES).flatMap(([batiment, liste]) => liste.map(a => [a.cle, { ...a, batiment }])));
export const apparence = cle => PAR_CLE.get(cle) ?? null;

// Ouvert à tous les élèves le 31/12/2026 (accord d'Anthony). false : seulement son ordinateur et ses comptes de test.
const OUVERTE_AUX_ELEVES = true;
export const apparencesActives = code => OUVERTE_AUX_ELEVES || D.estCompteTest(code) || surCetOrdinateur();

// → { possedees: Map(cle → feuilles payées), posees: { batiment: cle } }
// La même apparence achetée deux fois (deux appareils pas encore à jour) n'est payée qu'une fois.
export function etatApparences(code) {
  const possedees = new Map(), posees = {};
  for (const a of D.actionsDe(code)) {
    if (a.type === 'batiment-achat' && PAR_CLE.has(a.cle)) {
      if (!possedees.has(a.cle)) possedees.set(a.cle, a.cout ?? 0);
      posees[PAR_CLE.get(a.cle).batiment] = a.cle;
    } else if (a.type === 'batiment-choix') {
      if (!a.cle) delete posees[a.batiment];
      else if (possedees.has(a.cle)) posees[PAR_CLE.get(a.cle).batiment] = a.cle;
    }
  }
  return { possedees, posees };
}
export const feuillesApparences = code => [...etatApparences(code).possedees.values()].reduce((s, n) => s + n, 0);

export const imageApparence = cle => `images/batiments/${cle}.svg`;

// Les dessins posés, lus une seule fois. Sans réseau (ou trop lent), le bâtiment de base s'affiche à la place.
const dessins = new Map();
async function lireDessin(cle) {
  if (dessins.has(cle)) return dessins.get(cle);
  try {
    const r = await fetch(imageApparence(cle), { signal: AbortSignal.timeout?.(4000) });
    if (!r.ok) return null;
    const svg = (await r.text()).replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
    dessins.set(cle, svg);
    return svg;
  } catch { return null; }
}
// → { batiment: { svg, hauteur } } pour dessinerVillage.
export async function dessinsPoses(code) {
  if (!apparencesActives(code)) return {};
  const res = {};
  await Promise.all(Object.entries(etatApparences(code).posees).map(async ([batiment, cle]) => {
    const svg = await lireDessin(cle);
    if (svg) res[batiment] = { svg, hauteur: PAR_CLE.get(cle).hauteur };
  }));
  return res;
}
