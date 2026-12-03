// La « table de jeu » commune à tous les jeux du terrain de pétanque (27/11/2026).
// Un jeu ne change pas l'état directement : il JOUE UN COUP (table.coup({ … })) et applique les coups qu'il reçoit
// (table.surCoup(f)). Ainsi le même jeu marche :
//   - sur le même ordinateur : le coup est appliqué tout de suite ;
//   - chacun sur son ordinateur : le coup part dans le salon en ligne (Firebase) et chaque ordinateur l'applique,
//     dans le même ordre. Seul le joueur dont c'est le tour peut jouer (peutJouer).
// Le hasard est le même partout (graine du salon) : mêmes questions, même ordre des réponses.
import { modifierSalon, suivreSalon } from '../en-commun.js';

// Un petit générateur de hasard « à graine » (mulberry32) : la même graine donne la même suite partout.
export function hasardAvecGraine(graine) {
  let a = Number(graine) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function melangerAvec(liste, hasard = Math.random) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

// salon : null (même ordinateur) ou { code, moi } (en ligne). graine : la même pour tous les joueurs.
export function creerTable({ joueurs, salon = null, graine = Date.now() }) {
  const ecouteurs = [];
  let appliques = 0, arreter = null;
  const enLigne = !!salon;
  const moi = salon?.moi ?? null;
  const hasard = hasardAvecGraine(graine);

  function recevoir(liste) {
    while (appliques < liste.length) { const c = liste[appliques++]; for (const f of ecouteurs) f(c); }
  }
  const table = {
    joueurs, enLigne, moi, hasard, graine,
    melanger: liste => melangerAvec(liste, hasard),
    // Le joueur n° i peut-il jouer sur CET ordinateur ?
    peutJouer: i => !enLigne || joueurs[i] === moi,
    indexMoi: () => (enLigne ? joueurs.indexOf(moi) : -1),
    surCoup(f) { ecouteurs.push(f); },
    async coup(c) {
      const coup = { ...c, par: moi, n: appliques };   // « n » est réservé à la table : un jeu ne s'en sert pas
      // Le coup est toujours ajouté à la suite : un coup arrivé trop tard (déjà joué par un autre) est ignoré par le jeu.
      const s = await modifierSalon(salon.code, x => { x.coups = x.coups ?? []; x.coups.push(coup); return x; });
      recevoir(s.coups ?? []);
    },
    demarrer() {
      if (enLigne) arreter = suivreSalon(salon.code, s => { if (s) recevoir(s.coups ?? []); });
    },
    fermer() { arreter?.(); },
  };
  // Même ordinateur : recevoir() ne regarde que les coups après « appliques ».
  if (!enLigne) {
    table.coup = async c => { const coup = { ...c, par: null, n: appliques }; appliques++; for (const f of ecouteurs) f(coup); };
  }
  return table;
}
