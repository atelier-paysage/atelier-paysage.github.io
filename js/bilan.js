// Le bilan de la semaine, côté village (03/12/2026, demande d'Anthony) : une notification sur l'accueil tant que le
// bilan de la semaine n'est pas fait, et une récompense de feuilles quand il est fait (une fois par semaine).
// Le CONTENU du bilan reste privé (dans le navigateur, clé site.bilans) : le journal note seulement « bilan fait »
// et la semaine, pour compter les feuilles et le retrouver sur un autre ordinateur.
import * as D from './donnees.js';
import { FEUILLES_BILAN } from './jeu/regles.js';

export { FEUILLES_BILAN };

// Le lundi de la semaine, en date locale : « 2026-11-30 ».
export const semaineDe = d => {
  const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export const bilanFait = (code, semaine = semaineDe(new Date())) =>
  D.actionsDe(code).some(a => a.type === 'bilan-semaine' && a.semaine === semaine);

// À appeler quand l'élève enregistre son bilan : true si c'est le premier de la semaine (feuilles gagnées).
export function noterBilanFait(code, semaine = semaineDe(new Date())) {
  if (bilanFait(code, semaine)) return false;
  D.noterAction({ type: 'bilan-semaine', semaine });
  return true;
}
