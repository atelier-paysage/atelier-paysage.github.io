// Question ouverte (analyse de situation) : l'élève écrit quelques phrases.
// Correction indicative : on cherche des « mots-clés » attendus (une idée = une liste de mots équivalents).
// Le professeur relit toujours la réponse : la note proposée n'est qu'une aide.
import { h, vider } from '../dom.js';
import { normaliser } from './outils.js';
import { boutonQuestion } from './reformuler.js';

export function creer(zone, donnees) {
  const champ = h('textarea', { class: 'ex-ouverte', rows: donnees.lignes ?? 4, 'aria-label': donnees.question });
  vider(zone, h('p', { class: 'question-ouverte' }, donnees.question), boutonQuestion(donnees.question, 'question', donnees), champ);
  const idees = donnees.motsCles ?? [];
  return {
    verifier(afficher = true) {
      const texte = normaliser(champ.value);
      champ.disabled = true;
      const details = idees.map((mots, n) => {
        const trouve = mots.some(m => texte.includes(normaliser(m)));
        return { question: `Idée ${n + 1}`, attendu: mots.join(' / '), donne: trouve ? '✓ présente' : '—', juste: trouve };
      });
      if (afficher) zone.append(h('p', { class: 'doux petit' }, idees.length ? `Idées attendues : ${idees.map(m => m[0]).join(', ')}. Ton professeur relira ta réponse.` : 'Réponse à rédiger : ton professeur la relira.'));
      const nb = donnees.nbAttendu ? Math.min(donnees.nbAttendu, idees.length) : idees.length;      // « Citez 2… » : 2 idées suffisent
      return { score: Math.min(details.filter(d => d.juste).length, Math.max(1, nb)), max: Math.max(1, nb), details: [{ question: donnees.question, attendu: '(relu par le professeur)', donne: champ.value, juste: null }, ...details], aRelire: true };
    },
  };
}
