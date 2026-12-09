// Vrai ou faux : une phrase, deux boutons. Après la vérification, l'explication du professeur s'affiche.
// « Vrai ou faux justifié » (idée 84, 09/12/2026) : si donnees.justifier, l'élève écrit aussi POURQUOI sous chaque phrase.
// Le point se gagne sur Vrai / Faux ; la justification est gardée dans le compte rendu (le professeur la relit)
// et, après la vérification, l'explication attendue s'affiche sous ce que l'élève a écrit.
import { h, vider } from '../dom.js';
import { boutonQuestion } from './reformuler.js';

export function creer(zone, donnees) {
  const reponses = donnees.affirmations.map(() => null);
  const justifier = !!donnees.justifier;
  let verrouille = false;
  const pourquoi = donnees.affirmations.map((_, n) => (justifier
    ? h('textarea', { class: 'justif-vf', rows: 2, 'aria-label': `Pourquoi ? (phrase ${n + 1})`, placeholder: 'Pourquoi ? Explique avec tes mots…' })
    : null));
  const lignes = donnees.affirmations.map((a, n) => {
    const bouton = (valeur, texte) => h('button', { type: 'button', class: 'choix-vf', 'aria-pressed': 'false', onclick: e => {
      if (verrouille) return;
      reponses[n] = valeur;
      e.currentTarget.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    } }, texte);
    return h('div', { class: ['ex-vf', justifier && 'avec-justif'] }, h('p', { class: 'phrase' }, a.texte),
      h('div', { class: 'boutons-vf' }, bouton(true, 'Vrai'), bouton(false, 'Faux')), pourquoi[n], boutonQuestion(a.texte, 'affirmation', a));
  });
  vider(zone, justifier ? [h('p', { class: 'doux petit consigne-justif' }, '✍️ Choisis Vrai ou Faux, puis explique pourquoi.'), lignes] : lignes);

  return {
    verifier(afficher = true) {
      verrouille = true;
      const details = donnees.affirmations.map((a, n) => {
        const choix = reponses[n] == null ? '' : (reponses[n] ? 'Vrai' : 'Faux');
        const ecrit = pourquoi[n]?.value.trim() ?? '';
        return { question: a.texte, attendu: `${a.vrai ? 'Vrai' : 'Faux'}${justifier && a.explication ? ` — ${a.explication}` : ''}`,
          donne: ecrit ? `${choix || '(pas de choix)'} — ${ecrit}` : choix, juste: reponses[n] === a.vrai, ...(justifier ? { justification: ecrit } : {}) };
      });
      lignes.forEach((l, n) => {
        l.querySelectorAll('button').forEach(b => { b.disabled = true; });
        if (pourquoi[n]) pourquoi[n].readOnly = true;
        if (!afficher) return;
        l.classList.add(details[n].juste ? 'juste' : 'faux');
        const a = donnees.affirmations[n];
        l.append(h('p', { class: 'explication' }, h('strong', {}, a.vrai ? 'Vrai. ' : 'Faux. '),
          justifier && a.explication ? 'Ce qu\'on attendait : ' : '', a.explication ?? ''));
      });
      return { score: details.filter(x => x.juste).length, max: lignes.length, details };
    },
  };
}
