// Les calculs de progression d'un élève sur un cours (utilisés par « Ma progression » et l'espace professeur).
import * as D from '../donnees.js';
import { statutCapacite } from '../exercices/moteur.js';
import { decouper } from '../cours/blocs.js';

// TOUS les exercices d'un cours (correction du 15/12/2026, « je n'ai pas d'avancée des élèves ») : ceux de sa liste,
// les contrôles de fin de partie écrits dans l'Atelier (blocs « controle ») et, pour une partie sans contrôle écrit,
// celui proposé automatiquement par le site (« <cours>-auto-pN », page-cours.js). Avant, seule la liste comptait :
// les cours venus de l'Atelier affichaient « 0 / 0 » alors que les élèves avaient travaillé.
export function idsExercicesDuCours(c) {
  const ids = new Set(c.exercices ?? []);
  let parties = [];
  try { parties = decouper(c.blocs ?? []).parties; } catch { parties = []; }
  parties.forEach((p, n) => ids.add(p.controle ?? `${c.id}-auto-p${n + 1}`));
  return [...ids];
}

export async function bilanCours(code, c) {
  const exercices = await Promise.all((c.exercices ?? []).map(D.exercice));
  const meilleurs = D.meilleursResultats(code);
  // Les exercices faits : ceux du cours, plus tout exercice fait dont l'identifiant commence par celui du cours
  // (un contrôle automatique qui n'aurait pas pu être prévu ici).
  const attendus = idsExercicesDuCours(c);
  const faitsIds = new Set([...attendus.filter(id => meilleurs.has(id)), ...[...meilleurs.keys()].filter(id => String(id).startsWith(`${c.id}-`))]);
  const faits = [...faitsIds].map(id => ({ id }));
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

  // Les parties : celles du cours, sinon les grandes parties de ses blocs (cours venus de l'Atelier, idée 223).
  let nParties = (c.parties ?? []).length;
  if (!nParties) { try { nParties = decouper(c.blocs ?? []).parties.length; } catch { nParties = 0; } }
  const parties = nParties, totalEx = new Set([...attendus, ...faitsIds]).size;
  const avancement = Math.round(((lues.size + faits.length + (evaluation ? 1 : 0)) / Math.max(1, parties + totalEx + (c.evaluation ? 1 : 0))) * 100);
  return {
    lues: lues.size, parties, faits: faits.length, totalEx, avancement, evaluation, capacites, exercices, meilleurs,
    moyenne: faits.length ? Math.round(faits.reduce((s, e) => s + meilleurs.get(e.id).pct, 0) / faits.length) : null,
  };
}
