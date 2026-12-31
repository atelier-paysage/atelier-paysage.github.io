// Le bilan de la semaine, côté village (03/12/2026, demande d'Anthony) : une notification sur l'accueil tant que le
// bilan de la semaine n'est pas fait, et une récompense de feuilles quand il est fait (une fois par semaine).
// Le CONTENU du bilan reste dans le navigateur (clé site.bilans). Le journal note seulement « bilan fait » et la semaine,
// pour compter les feuilles et le retrouver sur un autre ordinateur.
// Idée 327 (31/12/2026, demande d'Anthony) : il note aussi, s'il y a lieu, que l'humeur ou la motivation était difficile
// (difficile: ['humeur']), jamais laquelle, ni l'énergie, ni les forces, ni l'objectif. L'Atelier prévient le professeur
// quand cela revient souvent ; l'élève en est averti sur la page du bilan.
import * as D from './donnees.js';
import { FEUILLES_BILAN } from './jeu/regles.js';
import { choixDe } from './icones-bilan.js';

export { FEUILLES_BILAN };

// Le lundi de la semaine, en date locale : « 2026-11-30 ».
export const semaineDe = d => {
  const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

const bilansNotes = (code, semaine) => D.actionsDe(code).filter(a => a.type === 'bilan-semaine' && a.semaine === semaine);
export const bilanFait = (code, semaine = semaineDe(new Date())) => bilansNotes(code, semaine).length > 0;

// Ce qui était difficile dans un bilan : 'humeur', 'motivation' (pas l'énergie : Anthony a demandé ces deux-là).
export const pointsDifficiles = bilan => ['humeur', 'motivation'].filter(e => choixDe(e, bilan?.[e])?.ton === -1);

// À appeler quand l'élève enregistre son bilan : true si c'est le premier de la semaine (feuilles gagnées).
// S'il le modifie ensuite, on ne note une nouvelle ligne que si les points difficiles ont changé (la dernière compte).
export function noterBilanFait(code, semaine = semaineDe(new Date()), difficile = []) {
  const avant = bilansNotes(code, semaine);
  if (avant.length && (avant.at(-1).difficile ?? []).join() === difficile.join()) return false;
  D.noterAction({ type: 'bilan-semaine', semaine, ...(difficile.length || avant.length ? { difficile } : {}) });
  return !avant.length;
}
