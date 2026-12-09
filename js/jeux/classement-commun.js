// Les parties qui comptent pour le classement du terrain de pétanque (idée 177, 09/12/2026) :
// celles de cet ordinateur + celles de toute la classe (dossier commun en ligne, voir en-commun.js, partie 4).
// Les parties de cet ordinateur que la classe ne connaît pas encore y sont envoyées au passage : le classement
// commun retrouve ainsi aussi les parties jouées AVANT ce changement.
import * as D from '../donnees.js';
import { lireParties, rangerPartie } from '../en-commun.js';

// Une partie valable : au moins 2 joueurs de la classe, un score par joueur (les comptes de test n'y entrent pas).
export const valable = (p, codes) => !!p?.id && p.type === 'partie' && typeof p.categorie === 'string'
  && Array.isArray(p.joueurs) && Array.isArray(p.scores) && p.joueurs.length >= 2 && p.joueurs.length === p.scores.length
  && p.joueurs.every(c => codes.includes(c)) && p.scores.every(s => typeof s === 'number' && Number.isFinite(s));

// → { parties, commun } ; commun = true si le classement de toute la classe a pu être lu.
export async function partiesDeLaClasse(codes) {
  const locales = D.toutesLesParties().filter(p => valable(p, codes));
  const communes = await lireParties().catch(() => null);
  if (!communes) return { parties: locales, commun: false };
  const connues = new Set(communes.map(p => p?.id));
  if (!D.lectureSeule()) for (const p of locales) if (!connues.has(p.id)) rangerPartie(p).catch(() => null);
  const toutes = new Map();
  for (const p of [...communes.filter(p => valable(p, codes)), ...locales]) toutes.set(p.id, p);
  return { parties: [...toutes.values()], commun: true };
}

// Après une partie « les uns contre les autres » : rangée tout de suite dans le classement commun.
export const partagerPartie = (p, codes) => (valable(p, codes) ? rangerPartie(p).catch(() => false) : Promise.resolve(false));
