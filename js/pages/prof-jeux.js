// Espace professeur → « Les jeux du terrain de pétanque » (idée 191, 09/12/2026, demande d'Anthony) : qui a joué,
// à quoi, combien de fois (cette semaine et en tout), et les questions souvent ratées (avec la bonne réponse), pour
// savoir quoi reprendre en classe. Le travail est celui lu en ligne pour toute la classe (resultats-classe.js).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { JEUX } from '../jeux/liste-jeux.js';
import { bilanJeux } from '../jeux/bilan-jeux.js';
import { questionsARevoir } from '../jeux/ratees.js';
import { preparerTravailClasse } from './resultats-classe.js';

const date = iso => (iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—');

export async function afficher(main) {
  const classe = await D.classe();
  await preparerTravailClasse(classe, { attente: () => vider(main, h('h1', {}, '🎯 Les jeux de la classe'), h('p', { class: 'doux', role: 'status' }, '⏳ Lecture du travail des élèves en ligne…')) }).catch(() => null);
  const codes = (classe.eleves ?? []).filter(e => !e.invite).map(e => e.code);
  const b = bilanJeux(D.journal(), codes);
  const jamais = b.eleves.filter(e => !e.total && !e.revision).map(e => e.code);
  const nomJeu = cle => (JEUX[cle] ? `${JEUX[cle].icone} ${JEUX[cle].nom}` : cle);

  vider(main, h('div', { class: 'accueil-prof bilan-jeux' },
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, '🎯 Les jeux de la classe'),
    h('p', { class: 'doux' }, `${b.total} partie${b.total > 1 ? 's' : ''} en tout, dont ${b.semaine} cette semaine. Les parties à plusieurs comptent pour chaque joueur.`),

    h('section', { class: 'carte' },
      h('h2', {}, '❌ Les questions souvent ratées'),
      h('p', { class: 'doux petit' }, 'Les questions ratées par le plus d’élèves d’abord : à reprendre en classe.'),
      b.ratees.length ? h('ol', { class: 'liste-ratees-prof' }, b.ratees.slice(0, 20).map(q => h('li', {},
        h('strong', {}, q.question), h('br'),
        h('span', { class: 'bonne-reponse' }, `✅ ${q.bonne}`),
        h('span', { class: 'doux petit' }, ` · ratée ${q.fois} fois par ${q.eleves.length} élève${q.eleves.length > 1 ? 's' : ''} (${q.eleves.join(', ')})`))))
        : h('p', { class: 'doux' }, 'Aucune question ratée enregistrée pour l’instant (elles sont notées depuis le 9 décembre 2026).')),

    h('section', { class: 'carte' },
      h('h2', {}, '👥 Qui a joué ?'),
      jamais.length ? h('p', { class: 'avertissement-classement' }, `Pas encore joué : ${jamais.join(', ')}.`) : null,
      h('table', { class: 'classement' },
        h('thead', {}, h('tr', {}, ['Élève', 'Cette semaine', 'En tout', '👥 Contre', '🤝 Ensemble (gagnées)', '🙋 Seul', '🔁 Révisions', 'À revoir', 'Dernière partie'].map(t => h('th', {}, t)))),
        h('tbody', {}, b.eleves.map(e => h('tr', {},
          h('td', { class: 'code' }, e.code), h('td', { class: 'points' }, e.semaine), h('td', {}, e.total),
          h('td', {}, e.contre), h('td', {}, `${e.ensemble} (${e.gagnees})`), h('td', {}, e.seul), h('td', {}, e.revision),
          h('td', {}, questionsARevoir(e.code).length), h('td', { class: 'doux' }, date(e.derniere))))))),

    h('section', { class: 'carte' },
      h('h2', {}, '🃏 Les jeux les plus joués'),
      b.jeux.length ? h('table', { class: 'classement' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Jeu'), h('th', {}, 'Cette semaine'), h('th', {}, 'En tout'))),
        h('tbody', {}, b.jeux.map(j => h('tr', {}, h('td', {}, nomJeu(j.jeu)), h('td', { class: 'points' }, j.semaine), h('td', {}, j.total)))))
        : h('p', { class: 'doux' }, 'Aucune partie pour l’instant.'))));
}
