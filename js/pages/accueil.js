// Accueil de l'élève : ses cours, avec l'avancement de chacun.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { bilanCours } from './calculs.js';

export async function afficher(main) {
  const code = D.codeConnecte();
  const liste = await D.tousLesCours();
  const bilans = await Promise.all(liste.map(c => bilanCours(code, c)));

  vider(main,
    h('h1', {}, 'Mes cours'),
    h('div', { class: 'grille-cours' }, liste.map((c, i) => {
      const b = bilans[i];
      return h('a', { class: ['carte-cours', `teinte-${c.couleur ?? 'vert'}`], href: `#/cours/${c.id}` },
        h('div', { class: 'bandeau' }, h('span', { class: 'module' }, c.module)),
        h('div', { class: 'corps' },
          h('h2', {}, c.titre),
          h('p', { class: 'doux petit' }, `${b.parties} parties · ${b.totalEx} exercices${c.evaluation ? ' · 1 évaluation' : ''}`),
          h('div', { class: 'barre', role: 'progressbar', 'aria-valuenow': b.avancement, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Avancement' },
            h('span', { style: `width:${b.avancement}%` })),
          h('p', { class: 'petit' }, b.avancement ? `${b.avancement} % fait` : 'Pas encore commencé',
            c.evaluation ? h('span', { class: ['pastille', b.evaluation ? 'faite' : 'a-faire'] }, b.evaluation ? 'Évaluation rendue' : 'Évaluation à faire') : null)));
    })));
}
