// Le duel de questions : chacun son tour, une question avec plusieurs réponses (une seule est bonne).
// 5 questions chacun ; celui qui a le plus de bonnes réponses gagne. Seul : 10 questions pour s'entraîner.
import { h, vider } from '../dom.js';
import { melanger } from './paquet.js';

export function jouer(zone, { paquet, joueurs, parJoueur = 5, fin }) {
  const total = parJoueur * joueurs.length;
  const questions = melanger(paquet.questions).slice(0, total);
  const scores = joueurs.map(() => 0);
  let n = 0;

  function poser() {
    if (n >= questions.length) { fin(scores, {}); return; }
    const q = questions[n], qui = n % joueurs.length;
    const ordre = melanger(q.choix.map((texte, i) => ({ texte, bonne: i === q.bonne })));
    const retour = h('p', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });
    const suivant = h('button', { type: 'button', class: 'bouton principal', hidden: true, onclick: () => { n++; poser(); } }, n + 1 < questions.length ? 'Question suivante →' : 'Voir le résultat');
    const reponses = ordre.map(r => h('button', { type: 'button', class: 'reponse-duel', onclick: () => {
      for (const b of reponses) { b.disabled = true; }
      ordre.forEach((o, i) => { if (o.bonne) reponses[i].classList.add('bonne'); });
      if (r.bonne) { scores[qui]++; retour.textContent = 'Bonne réponse ! 🎯'; }
      else { reponses[ordre.indexOf(r)].classList.add('fausse'); retour.textContent = 'Raté… la bonne réponse est en vert.'; }
      if (q.explication) retour.append(h('span', { class: 'doux petit' }, ` ${q.explication}`));
      suivant.hidden = false; suivant.focus();
    } }, r.texte));

    vider(zone,
      h('div', { class: 'statut-jeu' },
        joueurs.length > 1 ? joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi'] }, `${j} : ${scores[i]}`)) : h('span', { class: 'joueur a-toi' }, `Bonnes réponses : ${scores[0]}`),
        h('span', { class: 'message' }, `Question ${n + 1} / ${questions.length}`)),
      h('div', { class: 'carte question-duel' },
        joueurs.length > 1 ? h('p', { class: 'a-qui' }, `À ${joueurs[qui]} de répondre`) : null,
        h('h3', {}, q.question),
        h('div', { class: 'reponses-duel' }, reponses),
        retour, suivant));
  }
  if (!questions.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de questions dans ce classement.')); return; }
  poser();
}
