// Les RECORDS du Memory en partie seule (Anthony, 13/12/2026) : le plus petit nombre de coups pour retrouver toutes
// les paires. Deux records, calculés à partir des entraînements déjà notés dans le journal de l'élève (type
// 'entrainement', jeu 'memory') :
//   - le record ABSOLU du module : toutes les parties du module confondues (tous chapitres, tous niveaux) ;
//   - le record du CHAPITRE : les parties jouées sur le(s) même(s) chapitre(s).
const memoire = (a, categorie) => a.type === 'entrainement' && a.jeu === 'memory' && Number.isFinite(a.coups) && a.categorie === categorie;
export const cleChapitres = chapitres => [...(chapitres ?? [])].map(String).sort().join('|');
const plusPetit = coups => (coups.length ? Math.min(...coups) : null);

// Le record du module (chapitres absent) ou de ces chapitres ; null s'il n'y en a pas encore.
export function recordMemory(actions, { categorie, chapitres = null }) {
  const cle = chapitres ? cleChapitres(chapitres) : null;
  return plusPetit((actions ?? []).filter(a => memoire(a, categorie) && (cle == null || (a.chapitres && cleChapitres(a.chapitres) === cle))).map(a => a.coups));
}

// Ce qu'on dit à la fin pour un record (quoi : « du module MP1 », « du chapitre … »).
export function bilanRecord(coups, ancien, quoi = '') {
  const de = quoi ? ` ${quoi}` : '';
  if (ancien == null) return { nouveau: true, texte: `Premier record${de} : ${coups} coups !` };
  if (coups < ancien) return { nouveau: true, texte: `Nouveau record${de} : ${coups} coups ! (l'ancien : ${ancien})` };
  if (coups === ancien) return { nouveau: false, texte: `Record${de} égalé : ${coups} coups !` };
  return { nouveau: false, texte: `Record${de} : ${ancien} coups (toi : ${coups}, encore ${coups - ancien} de moins pour l'égaler)` };
}
