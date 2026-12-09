// QCM (choix multiple) : une ou plusieurs bonnes réponses par question. Une question est juste si le choix est exact.
import { h, vider } from '../dom.js';
import { melanger } from './outils.js';
import { boutonQuestion } from './reformuler.js';

let compteur = 0;

export function creer(zone, donnees) {
  const questions = donnees.questions.map(q => ({ ...q, ordre: melanger(q.choix.map((c, i) => i)), plusieurs: q.bonnes.length > 1, nom: `q${++compteur}` }));
  const blocs = questions.map((q, n) => h('fieldset', { class: 'ex-qcm' },
    h('legend', {}, h('span', { class: 'numero' }, n + 1), q.question, q.plusieurs ? h('span', { class: 'indice' }, ' (plusieurs réponses)') : null),
    q.ordre.map(i => h('label', { class: 'choix', 'data-i': i },
      h('input', { type: q.plusieurs ? 'checkbox' : 'radio', name: q.nom, value: i }), h('span', {}, q.choix[i]))),
    boutonQuestion(q.question, q.question.includes('_____') ? 'trou' : 'question', q)));
  vider(zone, blocs);

  return {
    verifier(afficher = true) {
      const details = questions.map((q, n) => {
        const coches = [...blocs[n].querySelectorAll('input:checked')].map(x => Number(x.value)).sort();
        const juste = coches.length === q.bonnes.length && [...q.bonnes].sort().every((b, k) => b === coches[k]);
        blocs[n].querySelectorAll('input').forEach(x => { x.disabled = true; });
        if (afficher) blocs[n].querySelectorAll('.choix').forEach(l => {
          const i = Number(l.dataset.i), coche = coches.includes(i), bon = q.bonnes.includes(i);
          if (bon) l.classList.add('juste'); else if (coche) l.classList.add('faux');
        });
        return { question: q.question, attendu: q.bonnes.map(i => q.choix[i]).join(' + '), donne: coches.map(i => q.choix[i]).join(' + '), juste };
      });
      return { score: details.filter(x => x.juste).length, max: questions.length, details };
    },
  };
}
