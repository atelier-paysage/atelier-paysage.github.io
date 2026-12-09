// Les objectifs des jeux « Ensemble » en 3 NIVEAUX (idée 190, 09/12/2026, demande d'Anthony) : avant la partie,
// l'équipe choisit Facile, Moyen ou Difficile. Les élèves en difficulté réussissent ; les plus forts sont défiés.
// Moyen = les objectifs d'avant (liste-jeux.js).
export const NIVEAUX_COOP = [
  { cle: 'facile', nom: 'Facile', icone: '🌱' },
  { cle: 'moyen', nom: 'Moyen', icone: '🌿' },
  { cle: 'difficile', nom: 'Difficile', icone: '🌳' },
];
const niv = n => (['facile', 'moyen', 'difficile'].includes(n) ? n : 'moyen');
const pc = x => `${Math.round(x * 100)} %`;

// Par jeu : la valeur de chaque niveau, le texte de l'objectif, et le test de réussite.
const OBJECTIFS = {
  memory: { v: { facile: 3.5, moyen: 2.5, difficile: 1.8 },
    texte: v => `trouvez toutes les paires en peu de coups (${String(v).replace('.', ',')} fois le nombre de paires au plus)`,
    reussi: (v, { infos, ctx }) => infos.coups <= Math.ceil(ctx.paires * v) },
  duel: { v: { facile: 0.5, moyen: 0.7, difficile: 0.9 },
    texte: v => `l’équipe doit réussir au moins ${Math.round(v * 10)} questions sur 10`,
    reussi: (v, { total, ctx }) => total >= v * ctx.questions },
  pendu: { v: { facile: 1 / 3, moyen: 2 / 3, difficile: 1 },
    texte: v => (v >= 1 ? 'trouvez les 3 mots' : `trouvez au moins ${Math.round(v * 3)} mot${v * 3 >= 1.5 ? 's' : ''} sur 3`),
    reussi: (v, { infos }) => infos.trouves >= Math.ceil((infos.total ?? 1) * v - 1e-9) },
  motjuste: { v: { facile: 0.4, moyen: 0.6, difficile: 0.8 },
    texte: v => `gagnez au moins ${pc(v)} des points possibles`,
    reussi: (v, { total, infos }) => total >= v * (infos.max ?? 1) },
  course: { v: { facile: 15, moyen: 20, difficile: 25 },
    texte: v => `en moyenne, vos pions doivent dépasser la case ${v} à la fin des 10 tours`,
    reussi: (v, { total, scores }) => total / scores.length >= v },
  // Ces deux jeux décident seuls (infos.gagne) : on leur donne la valeur du niveau (option du jeu).
  haie: { v: { facile: 7, moyen: 5, difficile: 3 }, option: 'orage',
    texte: v => `10 arbustes dans la haie avant ${v} erreurs` },
  trivial: { v: { facile: 55, moyen: 40, difficile: 30 }, option: 'questionsCoop',
    texte: v => `remplissez le camembert de l’équipe (3 bonnes réponses par chapitre) en ${v} questions au plus` },
};

export const aDesNiveaux = jeu => jeu in OBJECTIFS;
export const valeurObjectif = (jeu, niveau) => OBJECTIFS[jeu]?.v[niv(niveau)];
// « Ensemble : … » — la phrase de l'objectif pour ce niveau.
export function texteObjectif(jeu, niveau) {
  const o = OBJECTIFS[jeu];
  return o ? `Ensemble : ${o.texte(o.v[niv(niveau)])}.` : '';
}
// L'option à donner au jeu (haie : nombre d'erreurs permises ; trivial : nombre de questions).
export function optionsDuNiveau(jeu, niveau) {
  const o = OBJECTIFS[jeu];
  return o?.option ? { [o.option]: o.v[niv(niveau)] } : {};
}
export function objectifAtteint(jeu, niveau, scores, infos, ctx) {
  if (typeof infos.gagne === 'boolean') return infos.gagne;
  const o = OBJECTIFS[jeu];
  if (!o?.reussi) return false;
  return o.reussi(o.v[niv(niveau)], { scores, infos, ctx, total: scores.reduce((a, b) => a + b, 0) });
}
