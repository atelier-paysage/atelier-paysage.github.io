// Le CLASSEMENT CACHÉ du Memory seul (Anthony, 13/12/2026) : on dit à l'élève SA place dans la classe (« tu es le 4e
// plus rapide »), jamais le classement entier. On compare son nombre de coups de cette partie au MEILLEUR résultat de
// chaque camarade, à conditions égales (même module, même nombre de paires). Ex æquo : même place.
import { lireParties, rangerResultatSeul } from '../en-commun.js';

export function rangDansClasse(resultats, { code, coups, categorie, paires, codes }) {
  const meilleurs = new Map();
  for (const r of resultats ?? []) {
    if (r?.type !== 'memory-seul' || r.code === code || !codes.includes(r.code) || r.categorie !== categorie || r.paires !== paires || !Number.isFinite(r.coups)) continue;
    meilleurs.set(r.code, Math.min(meilleurs.get(r.code) ?? Infinity, r.coups));
  }
  const autres = [...meilleurs.values()];
  return { rang: autres.filter(c => c < coups).length + 1, exAequo: autres.some(c => c === coups), nbAutres: autres.length };
}

export function texteRang({ rang, exAequo, nbAutres }, quoi) {
  if (!nbAutres) return `⚡ Tu es le 1er de la classe à finir ${quoi} : à tes camarades de te rattraper !`;
  return `⚡ Tu es le ${rang === 1 ? '1er' : `${rang}e`} plus rapide de la classe${exAequo ? ' (ex æquo)' : ''} ${quoi}.`;
}

// Range la partie puis calcule la place (null si le dossier commun n'est pas joignable).
export async function rangApresPartie({ code, coups, categorie, paires, codes, partager = true }) {
  const lus = await lireParties().catch(() => null);
  if (!lus) return null;
  if (partager) rangerResultatSeul({ code, coups, categorie, paires }).catch(() => null);
  return rangDansClasse(lus, { code, coups, categorie, paires, codes });
}
