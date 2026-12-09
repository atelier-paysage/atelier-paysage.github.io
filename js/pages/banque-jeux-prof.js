// « 🎲 Questions des jeux de ce cours » (page « Vérifier un cours et ses exercices », idée 84, 09/12/2026) :
// les questions et les paires que les jeux du terrain de pétanque tirent pour CE cours (Duel, Trivial, Horti'Jardi Poursuit,
// le Mot juste, Memory…). Le professeur les refuse, les modifie, en ajoute et les remet dans l'ordre.
// Chaque changement est gardé dans ce navigateur et envoyé à l'Atelier (signé), qui le renverra avec le cours.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { banqueBrute } from '../jeux/paquet.js';
import { etatDuCours, objetDesChoix } from '../jeux/banque-jeux.js';

const LETTRES = ['A', 'B', 'C', 'D'];

export async function panneauQuestionsJeux(c) {
  const etat = etatDuCours(await banqueBrute(), c);
  const message = h('p', { class: 'message-proposition', role: 'status' });
  const corps = h('div', {});
  const enregistrer = texte => {
    D.validerExercice(c.id, objetDesChoix(c, etat));
    etat.dejaChoisi = true;
    message.textContent = texte;
    rendre();
  };
  const nouvelId = () => `${c.id}-prof-q${Date.now().toString(36)}`;

  // ——— Une question : lecture, ou formulaire (modifier / ajouter) ———
  const carteQuestion = (q, i) => h('li', { class: 'question-jeu' },
    h('div', { class: 'entete-question-jeu' },
      h('span', { class: 'rang-exercice doux petit' }, `n° ${i + 1}`),
      h('strong', {}, q.question)),
    h('ol', { class: 'choix-question-jeu', type: 'A' }, q.choix.map((x, k) => h('li', { class: q.bonnes.includes(k) ? 'bonne-reponse' : '' }, x, q.bonnes.includes(k) ? ' ✓' : ''))),
    q.explication ? h('p', { class: 'doux petit' }, `💡 ${q.explication}`) : null,
    h('div', { class: 'actions-valide' },
      h('button', { type: 'button', class: 'bouton secondaire petit bouton-ordre', disabled: i === 0, 'aria-label': 'Monter cette question', title: 'Monter',
        onclick: () => { [etat.questions[i - 1], etat.questions[i]] = [etat.questions[i], etat.questions[i - 1]]; enregistrer(`↑ Question n° ${i + 1} montée.`); } }, '↑'),
      h('button', { type: 'button', class: 'bouton secondaire petit bouton-ordre', disabled: i === etat.questions.length - 1, 'aria-label': 'Descendre cette question', title: 'Descendre',
        onclick: () => { [etat.questions[i + 1], etat.questions[i]] = [etat.questions[i], etat.questions[i + 1]]; enregistrer(`↓ Question n° ${i + 1} descendue.`); } }, '↓'),
      h('button', { type: 'button', class: 'bouton secondaire petit', onclick: e => e.currentTarget.closest('li').replaceWith(formulaireQuestion(q, i)) }, '✎ Modifier'),
      h('button', { type: 'button', class: 'bouton secondaire petit bouton-refuser', onclick: () => {
        etat.questions.splice(i, 1); etat.refusees.push(q);
        enregistrer(`✕ Question refusée : les jeux ne la poseront plus (vous pouvez la remettre plus bas).`);
      } }, '✕ Refuser')));

  function formulaireQuestion(q, i) {
    const nouveau = i == null;
    const question = h('input', { type: 'text', value: q?.question ?? '', 'aria-label': 'La question', placeholder: 'La question' });
    const choix = LETTRES.map((_, k) => h('input', { type: 'text', value: q?.choix[k] ?? '', 'aria-label': `Réponse ${LETTRES[k]}`, placeholder: k < 2 ? `Réponse ${LETTRES[k]}` : `Réponse ${LETTRES[k]} (facultative)` }));
    const nom = `bonne-${Math.random().toString(36).slice(2)}`;
    const bonnes = LETTRES.map((_, k) => h('input', { type: 'radio', name: nom, value: String(k), checked: (q?.bonnes?.[0] ?? 0) === k, 'aria-label': `La bonne réponse est ${LETTRES[k]}` }));
    const explication = h('input', { type: 'text', value: q?.explication ?? '', 'aria-label': 'Explication', placeholder: 'Explication montrée après la réponse (facultative)' });
    const erreur = h('p', { class: 'erreurs', role: 'alert' });
    const valider = () => {
      const lignes = choix.map(x => x.value.trim());
      const k = bonnes.findIndex(b => b.checked);
      if (!question.value.trim()) { erreur.textContent = 'Écrivez la question.'; return; }
      if (lignes.filter(Boolean).length < 2) { erreur.textContent = 'Il faut au moins 2 réponses.'; return; }
      if (!lignes[k]) { erreur.textContent = 'La bonne réponse cochée est vide.'; return; }
      // Les réponses vides sont retirées ; la bonne réponse garde sa place.
      const gardees = lignes.map((t, n) => ({ t, n })).filter(x => x.t);
      const finale = { ...(q ?? {}), id: q?.id ?? nouvelId(), question: question.value.trim(), choix: gardees.map(x => x.t),
        bonnes: [gardees.findIndex(x => x.n === k)], ...(q?.source ? {} : { source: 'professeur' }) };
      if (explication.value.trim()) finale.explication = explication.value.trim(); else delete finale.explication;
      if (nouveau) etat.questions.push(finale); else etat.questions[i] = finale;
      enregistrer(nouveau ? '✓ Question ajoutée aux jeux de ce cours.' : `✓ Question n° ${i + 1} modifiée.`);
    };
    return h('li', { class: 'question-jeu formulaire-question-jeu' },
      h('label', {}, nouveau ? 'Nouvelle question' : `Modifier la question n° ${i + 1}`), question,
      h('p', { class: 'doux petit' }, 'Les réponses — cochez la bonne :'),
      LETTRES.map((l, k) => h('div', { class: 'ligne-choix-jeu' }, h('label', {}, bonnes[k], ` ${l}`), choix[k])),
      explication, erreur,
      h('div', { class: 'actions-valide' },
        h('button', { type: 'button', class: 'bouton principal petit', onclick: valider }, '✓ Enregistrer'),
        h('button', { type: 'button', class: 'bouton secondaire petit', onclick: rendre }, 'Annuler')));
  }

  // ——— Une paire (Memory, Duel des paires…) ———
  const cartePaire = (p, i) => h('li', { class: 'paire-jeu' },
    h('span', { class: 'rang-exercice doux petit' }, `n° ${i + 1}`), h('strong', {}, p[0]), h('span', { 'aria-hidden': 'true' }, ' ⇄ '), h('span', {}, p[1]),
    h('div', { class: 'actions-valide' },
      h('button', { type: 'button', class: 'bouton secondaire petit', onclick: e => e.currentTarget.closest('li').replaceWith(formulairePaire(p, i)) }, '✎ Modifier'),
      h('button', { type: 'button', class: 'bouton secondaire petit bouton-refuser', onclick: () => {
        etat.paires.splice(i, 1); etat.pairesRefusees.push(p);
        enregistrer('✕ Paire refusée.');
      } }, '✕ Refuser')));
  function formulairePaire(p, i) {
    const nouveau = i == null;
    const a = h('input', { type: 'text', value: p?.[0] ?? '', 'aria-label': 'Le mot', placeholder: 'Le mot (ex. : Bêche)' });
    const b = h('input', { type: 'text', value: p?.[1] ?? '', 'aria-label': 'Sa définition', placeholder: 'Sa définition' });
    const erreur = h('p', { class: 'erreurs', role: 'alert' });
    return h('li', { class: 'paire-jeu formulaire-question-jeu' }, a, b, erreur,
      h('div', { class: 'actions-valide' },
        h('button', { type: 'button', class: 'bouton principal petit', onclick: () => {
          if (!a.value.trim() || !b.value.trim()) { erreur.textContent = 'Écrivez le mot et sa définition.'; return; }
          const finale = [a.value.trim(), b.value.trim()];
          if (nouveau) etat.paires.push(finale); else etat.paires[i] = finale;
          enregistrer(nouveau ? '✓ Paire ajoutée.' : `✓ Paire n° ${i + 1} modifiée.`);
        } }, '✓ Enregistrer'),
        h('button', { type: 'button', class: 'bouton secondaire petit', onclick: rendre }, 'Annuler')));
  }

  // ——— Les refusées : on peut les remettre ———
  const refusees = (liste, titre, remettre, texte) => (liste.length ? h('details', { class: 'refusees-jeu' },
    h('summary', {}, `${titre} (${liste.length})`),
    h('ul', {}, liste.map((x, i) => h('li', {}, h('span', {}, texte(x)), ' ',
      h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => { liste.splice(i, 1); remettre(x); enregistrer('↩ Remise dans les jeux.'); } }, '↩ Remettre'))))) : null);

  function rendre() {
    const listeQ = h('ol', { class: 'liste-questions-jeu' }, etat.questions.map(carteQuestion));
    const listeP = h('ol', { class: 'liste-paires-jeu' }, etat.paires.map(cartePaire));
    vider(corps,
      h('h4', {}, `❓ Questions (${etat.questions.length})`),
      etat.questions.length ? null : h('p', { class: 'doux petit' }, 'Aucune question de jeu pour ce cours.'),
      listeQ,
      h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { listeQ.append(formulaireQuestion(null, null)); listeQ.lastElementChild.querySelector('input').focus(); } }, '＋ Ajouter une question'),
      refusees(etat.refusees, 'Questions refusées', q => etat.questions.push(q), q => q.question),
      h('h4', {}, `⇄ Paires (${etat.paires.length})`),
      listeP,
      h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { listeP.append(formulairePaire(null, null)); listeP.lastElementChild.querySelector('input').focus(); } }, '＋ Ajouter une paire'),
      refusees(etat.pairesRefusees, 'Paires refusées', p => etat.paires.push(p), p => `${p[0]} ⇄ ${p[1]}`));
  }
  rendre();

  return h('section', { class: 'panneau-prof-partie panneau-jeux', id: 'questions-des-jeux', 'aria-label': 'Questions des jeux de ce cours' },
    h('h3', { class: 'titre-panneau-prof' }, '🎲 Questions des jeux de ce cours'),
    h('p', { class: 'doux petit' }, 'Ce que les jeux du terrain de pétanque (Duel, Trivial, Horti\'Jardi Poursuit, le Mot juste, Memory…) tirent pour ce cours, en plus des exercices validés plus haut. Refusez, modifiez, ajoutez, remettez dans l\'ordre : c\'est envoyé à l\'Atelier, qui le renverra avec le cours.'),
    corps, message);
}
