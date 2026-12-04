// Un cours : les parties à lire (« J'ai compris »), puis les exercices et l'évaluation.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { TYPES } from '../exercices/moteur.js';
import { bilanCours } from './calculs.js';
import { avecGain } from '../jeu/annonce.js';
import { niveauDe, choisirNiveau, htmlPartie, preparerMots, selecteurNiveau } from './niveaux-lecture.js';

export async function afficher(main, [coursId]) {
  const code = D.codeConnecte();
  const c = await D.cours(coursId);
  if (!D.visiblePour(c)) { location.hash = '#/'; return; }   // cours réservé à d'autres élèves
  // Cours écrit avec les blocs de l'éditeur de l'Atelier : page au style des cours d'Anthony, une partie après l'autre.
  if (c.blocs) {
    const { afficher: afficherAtelier } = await import('../cours/page-cours.js');
    const rerendre = async allerA => {
      await afficherAtelier(main, await D.cours(coursId), rerendre);
      if (allerA != null) document.getElementById(allerA < c.parties.length ? `partie-${allerA}` : 'exercices')?.scrollIntoView({ behavior: 'smooth' });
    };
    return rerendre();
  }
  const b = await bilanCours(code, c);
  const lues = D.partiesLues(code, c.id);
  const evaluation = c.evaluation ? await D.exercice(c.evaluation) : null;
  const niveau = await niveauDe(code);

  const boutonLu = n => {
    const fait = lues.has(n);
    return h('button', { type: 'button', class: ['bouton', fait ? 'fait' : 'secondaire'], disabled: fait, onclick: e => {
      avecGain(code, () => D.noterAction({ type: 'lecture', cours: c.id, partie: n }));
      e.currentTarget.textContent = '✓ Compris'; e.currentTarget.className = 'bouton fait'; e.currentTarget.disabled = true;
    } }, fait ? '✓ Compris' : 'J\'ai compris');
  };

  const ligne = (e, n) => {
    const m = b.meilleurs.get(e.id);
    return h('a', { class: 'ligne-exercice carte', href: `#/exercice/${c.id}/${e.id}` },
      h('span', { class: 'icone-type', 'aria-hidden': 'true' }, TYPES[e.type]?.icone ?? '?'),
      h('span', { class: 'quoi' }, h('strong', {}, n == null ? e.titre : `${n + 1}. ${e.titre}`), h('span', { class: 'doux petit' }, TYPES[e.type]?.nom)),
      h('span', { class: ['score', m ? (m.pct >= 80 ? 'bien' : 'moyen') : 'vide'] }, m ? `${m.pct} %` : 'À faire'));
  };
  const deLaPartie = n => b.exercices.filter(e => e.partie === n);
  const generaux = b.exercices.filter(e => e.partie == null);

  vider(main,
    h('a', { class: 'retour', href: c.mp ? `#/batiment/${c.mp}` : '#/' }, c.mp ? `← ${c.mp}` : '← Mon village'),
    h('header', { class: ['entete-cours', `teinte-${c.couleur ?? 'vert'}`] },
      h('p', { class: 'module' }, c.module),
      h('h1', {}, c.titre),
      h('p', {}, h('strong', {}, 'Objectif : '), c.objectif),
      c.capacites?.length ? h('ul', { class: 'capacites' }, c.capacites.map(x => h('li', {}, h('span', { class: 'code-cap' }, x.code), x.libelle))) : null),
    selecteurNiveau(niveau, n => { choisirNiveau(code, n); afficher(main, [coursId]); }),
    h('a', { class: 'carte lien-reviser', href: `#/reviser/${c.id}` }, h('strong', {}, '🎯 Réviser ce cours'), h('span', { class: 'doux petit' }, 'Entraînement par compétence, petit bilan, et on recommence jusqu’à tout acquérir.')),
    h('nav', { class: 'sommaire carte', 'aria-label': 'Sommaire du cours' },
      h('strong', {}, 'Sommaire'),
      h('ol', {}, c.parties.map((p, n) => h('li', {}, h('a', { href: `#/cours/${c.id}`, onclick: e => { e.preventDefault(); document.getElementById(`partie-${n}`)?.scrollIntoView({ behavior: 'smooth' }); } }, p.titre))),
        h('li', {}, h('a', { href: `#/cours/${c.id}`, onclick: e => { e.preventDefault(); document.getElementById('exercices')?.scrollIntoView({ behavior: 'smooth' }); } }, 'Les exercices')))),
    c.parties.map((p, n) => h('section', { class: 'partie carte', id: `partie-${n}` },
      h('h2', {}, h('span', { class: 'numero' }, n + 1), p.titre),
      h('div', { class: ['contenu-cours', `niveau-${niveau}`], html: htmlPartie(p, niveau) }),
      h('div', { class: 'pied-partie' }, boutonLu(n)),
      deLaPartie(n).length ? h('div', { class: 'exercices-partie' },
        h('p', { class: 'titre-exercices-partie' }, 'Je m\'entraîne sur cette partie'),
        h('div', { class: 'liste-exercices' }, deLaPartie(n).map(e => ligne(e)))) : null)),
    h('section', { id: 'exercices' },
      h('h2', {}, 'Je m\'entraîne sur tout le cours'),
      h('div', { class: 'liste-exercices' }, generaux.map((e, n) => ligne(e, n))),
      evaluation ? h('a', { class: ['carte-evaluation', b.evaluation && 'rendue'], href: `#/evaluation/${c.id}` },
        h('strong', {}, evaluation.titre),
        h('span', {}, b.evaluation ? `Rendue — ${b.evaluation.note} / ${b.evaluation.total}. Voir mon compte rendu` : 'Quand tu es prêt(e) : un seul essai.')) : null));
  for (const z of main.querySelectorAll('.contenu-cours')) preparerMots(z, niveau);
}
