// Les calculs de progression d'un élève sur un cours (utilisés par « Ma progression » et l'espace professeur).
import * as D from '../donnees.js';
import { statutCapacite } from '../exercices/moteur.js';

export async function bilanCours(code, c) {
  const exercices = await Promise.all((c.exercices ?? []).map(D.exercice));
  const meilleurs = D.meilleursResultats(code);
  const faits = exercices.filter(e => meilleurs.has(e.id));
  const lues = D.partiesLues(code, c.id);
  const evaluation = c.evaluation ? D.evaluationRendue(code, c.evaluation) : null;

  const capacites = (c.capacites ?? []).map(cap => {
    let pct = null, source = '';
    const enEval = evaluation?.capacites?.find(x => x.code === cap.code);
    if (enEval) { pct = enEval.pct; source = 'évaluation'; }
    else {
      const notes = exercices.filter(e => e.capacite === cap.code && meilleurs.has(e.id)).map(e => meilleurs.get(e.id).pct);
      if (notes.length) { pct = Math.round(notes.reduce((a, b) => a + b, 0) / notes.length); source = 'exercices'; }
    }
    return { ...cap, pct, source, statut: statutCapacite(pct) };
  });

  const parties = c.parties.length, totalEx = exercices.length;
  const avancement = Math.round(((lues.size + faits.length + (evaluation ? 1 : 0)) / Math.max(1, parties + totalEx + (c.evaluation ? 1 : 0))) * 100);
  return {
    lues: lues.size, parties, faits: faits.length, totalEx, avancement, evaluation, capacites, exercices, meilleurs,
    moyenne: faits.length ? Math.round(faits.reduce((s, e) => s + meilleurs.get(e.id).pct, 0) / faits.length) : null,
  };
}
