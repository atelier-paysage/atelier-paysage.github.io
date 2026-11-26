// « Ma progression » : pour chaque cours, ce qui est lu, fait, et où en sont mes capacités.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { bilanCours } from './calculs.js';
import { compteRenduEleve } from './compte-rendu.js';

export async function afficher(main) {
  const code = D.codeConnecte();
  const liste = await D.tousLesCours();
  const bilans = await Promise.all(liste.map(c => bilanCours(code, c)));
  const parcours = await compteRenduEleve(code);

  vider(main,
    h('h1', {}, 'Ma progression'),
    h('p', {}, h('a', { class: 'bouton secondaire', href: '#/badges' }, '🏅 Ma vitrine de badges'), ' ', h('a', { class: 'bouton secondaire', href: '#/leitner' }, '🗃️ Ma boîte à réviser')),
    parcours,
    h('p', { class: 'doux' }, 'Acquis à partir de 80 % de réussite, en cours à partir de 50 %. L\'évaluation compte en priorité.'),
    liste.map((c, i) => {
      const b = bilans[i];
      return h('section', { class: 'carte bilan-cours' },
        h('h2', {}, h('a', { href: `#/cours/${c.id}` }, c.titre)),
        h('div', { class: 'chiffres' },
          chiffre(`${b.lues} / ${b.parties}`, 'parties lues'),
          chiffre(`${b.faits} / ${b.totalEx}`, 'exercices faits'),
          chiffre(b.moyenne == null ? '—' : `${b.moyenne} %`, 'réussite moyenne'),
          c.evaluation ? chiffre(b.evaluation ? `${b.evaluation.note} / ${b.evaluation.total}` : '—', 'évaluation') : null),
        h('ul', { class: 'liste-capacites' }, b.capacites.map(x => h('li', {},
          h('span', { class: 'code-cap' }, x.code), h('span', { class: 'quoi' }, x.libelle),
          h('span', { class: ['statut', x.statut.cle] }, x.statut.texte, x.pct != null ? ` · ${x.pct} %` : '')))));
    }));
}

const chiffre = (valeur, texte) => h('div', { class: 'chiffre' }, h('strong', {}, valeur), h('span', { class: 'doux petit' }, texte));
