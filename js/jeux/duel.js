// Le duel de questions : chacun son tour, une question avec plusieurs réponses (une seule est bonne).
// 5 questions chacun ; celui qui a le plus de bonnes réponses gagne. Seul : 10 questions pour s'entraîner.
// Sur le même ordinateur ou chacun sur son ordinateur (table de jeu : jeux/table.js). En ligne, seul le joueur dont
// c'est le tour peut répondre ; les autres voient sa réponse s'afficher.
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { marquerTour } from './tour-joueur.js';
import { boutonIndice, apresReponse } from './aide-question.js';
import { titreQuestion } from '../contester.js';
import { son } from './sons-jeux.js';

export function jouer(zone, { paquet, joueurs, parJoueur = 5, fin, table = creerTable({ joueurs }) }) {
  const total = parJoueur * joueurs.length;
  const questions = table.melanger(paquet.questions).slice(0, total);
  const ordres = questions.map(q => table.melanger(q.choix.map((texte, i) => ({ texte, i, bonne: i === q.bonne }))));
  const scores = joueurs.map(() => 0);
  let n = 0, reponses = [], retour = null, suivant = null;
  // reponses : chaque question posée, qui y a répondu et si c'était juste (questions ratées revues, idée 192).
  const resultats = [];

  function poser() {
    if (n >= questions.length) { fin(scores, { reponses: resultats }); return; }
    const q = questions[n], qui = n % joueurs.length, ordre = ordres[n], moiDeJouer = table.peutJouer(qui);
    retour = h('p', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });
    suivant = h('button', { type: 'button', class: 'bouton principal', hidden: true, onclick: () => table.coup({ type: 'suivant', q: n }) }, n + 1 < questions.length ? 'Question suivante →' : 'Voir le résultat');
    reponses = ordre.map((r, i) => h('button', { type: 'button', class: 'reponse-duel', disabled: !moiDeJouer, onclick: () => table.coup({ type: 'reponse', q: n, i }) }, r.texte));
    vider(zone,
      h('div', { class: 'statut-jeu' },
        joueurs.length > 1 ? joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi'] }, `${j} : ${scores[i]}`)) : h('span', { class: 'joueur a-toi' }, `Bonnes réponses : ${scores[0]}`),
        h('span', { class: 'message' }, `Question ${n + 1} / ${questions.length}`)),
      h('div', { class: 'carte question-duel' },
        joueurs.length > 1 ? h('p', { class: 'a-qui' }, table.enLigne ? (moiDeJouer ? 'À toi de répondre !' : `À ${joueurs[qui]} de répondre…`) : `À ${joueurs[qui]} de répondre`) : null,
        titreQuestion(q, { lieu: 'duel' }),
        boutonIndice(q),
        h('div', { class: 'reponses-duel' }, reponses),
        retour, suivant));
    marquerTour(zone, { joueurs, qui, table });
  }

  table.surCoup(c => {
    if (c.q !== n) return;                                   // un coup en retard (déjà joué ailleurs)
    const q = questions[n], qui = n % joueurs.length, ordre = ordres[n];
    if (c.type === 'reponse' && !reponses[0]?.classList.contains('repondu')) {
      for (const b of reponses) { b.disabled = true; b.classList.add('repondu'); }
      ordre.forEach((o, i) => { if (o.bonne) reponses[i].classList.add('bonne'); });
      resultats.push({ qui, q, juste: !!ordre[c.i]?.bonne });
      son(ordre[c.i]?.bonne ? 'juste' : 'faux');
      if (ordre[c.i]?.bonne) { scores[qui]++; retour.textContent = 'Bonne réponse ! 🎯'; }
      else { reponses[c.i]?.classList.add('fausse'); retour.textContent = 'Raté… la bonne réponse est en vert.'; }
      retour.append(...apresReponse(q, { choisi: ordre[c.i]?.i ?? null }));
      suivant.hidden = false;
      if (table.peutJouer(qui)) suivant.focus();
    }
    if (c.type === 'suivant') { n++; poser(); }
  });

  if (!questions.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de questions dans ces chapitres.')); return; }
  poser();
}
