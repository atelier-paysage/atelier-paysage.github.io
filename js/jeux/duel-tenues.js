// Ce que l'élève a acheté et ce que portent ses trois animaux du duel (demande d'Anthony du 01/01/2027).
// Au départ : aucun accessoire. Trois couleurs par animal sont gratuites ; le reste se paie en feuilles, une seule fois,
// pour toujours (non remboursé, comme les bâtiments). Un habit acheté va aux trois animaux.
// Deux actions dans le journal de l'élève :
//   duel-achat { cle, cout }                 → l'article est à lui
//   duel-tenue { animal, lieu, cle }         → l'animal porte cet article à cet endroit (cle null : il l'enlève)
import * as D from '../donnees.js';
import { ANIMAUX_DUEL, ARTICLES, LIEUX, TEINTES } from './duel-catalogue.js';

// → { achats: Map(cle → feuilles payées), tenues: { ecureuil: { couleur, tete… }, … } }
// Un article acheté deux fois (deux appareils pas encore à jour) n'est payé qu'une fois.
export function etatTenues(code) {
  const achats = new Map(), tenues = Object.fromEntries(Object.keys(ANIMAUX_DUEL).map(a => [a, {}]));
  for (const a of D.actionsDe(code)) {
    if (a.type === 'duel-achat' && ARTICLES.has(a.cle)) { if (!achats.has(a.cle)) achats.set(a.cle, a.cout ?? 0); }
    else if (a.type === 'duel-tenue' && tenues[a.animal]) {
      if (!a.cle) delete tenues[a.animal][a.lieu];
      else if (convient(a.animal, a.lieu, a.cle) && (ARTICLES.get(a.cle).prix === 0 || achats.has(a.cle))) tenues[a.animal][a.lieu] = a.cle;
    }
  }
  return { achats, tenues };
}
export function convient(animal, lieu, cle) {
  const a = ARTICLES.get(cle);
  return !!a && a.lieu === lieu && (!a.animal || a.animal === animal);
}
export const feuillesDuel = code => [...etatTenues(code).achats.values()].reduce((s, n) => s + n, 0);

// Une tenue reçue d'un camarade (partie en ligne) : on ne garde que ce qui existe au catalogue.
export const tenueValable = (animal, t) => Object.fromEntries(['couleur', ...LIEUX].filter(l => convient(animal, l, t?.[l])).map(l => [l, t[l]]));
// Deux animaux face à face : celui qui n'a pas choisi sa couleur en prend une gratuite, différente de celle de l'autre.
export function couleursDistinctes(animal, [a = {}, b = {}]) {
  const libre = (place, autre) => [TEINTES[animal][place], ...TEINTES[animal].slice(0, 3)].find(t => t.cle !== autre).cle;
  const ca = a.couleur ?? libre(0, b.couleur), cb = b.couleur ?? libre(1, ca);
  return [{ ...a, couleur: ca }, { ...b, couleur: cb }];
}
