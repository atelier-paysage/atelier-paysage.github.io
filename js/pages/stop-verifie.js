// Espace professeur · « Stop, vérifie ! » : les questions sur les confusions fréquentes proposées par Claude
// (contenu/stop-verifie.json). Le professeur garde ou retire chaque question ; les questions gardées entrent dans
// les jeux du module indiqué (voir jeux/paquet.js). MAQUETTE : le choix est gardé dans ce navigateur.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

export const decisionsStopVerifie = () => { try { return JSON.parse(localStorage.getItem('site.stopverifie')) ?? {}; } catch { return {}; } };
const ecrire = d => { try { localStorage.setItem('site.stopverifie', JSON.stringify(d)); } catch { /* rien */ } };

export async function afficher(main) {
  const { questions } = await D.lireJSON('stop-verifie.json');
  function rendre() {
    const decisions = decisionsStopVerifie();
    const gardees = questions.filter(q => decisions[q.id] === 'garder').length;
    vider(main,
      h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
      h('h1', {}, '🛑 Questions « Stop, vérifie ! »'),
      h('p', { class: 'doux' }, 'Des questions sur les confusions fréquentes (deux plantes, deux outils, deux mots qui se ressemblent). Le conseil « Stop, vérifie » apprend à ne pas répondre trop vite. Gardez celles qui vous conviennent : elles entreront dans les jeux du module indiqué.'),
      h('p', { class: 'petit' }, `${gardees} gardée${gardees > 1 ? 's' : ''} sur ${questions.length}.`),
      h('div', { class: 'liste-stop' }, questions.map(q => h('article', { class: ['carte', 'question-stop', decisions[q.id]] },
        h('p', { class: 'doux petit' }, `Module ${q.categorie}`),
        h('h3', {}, q.question),
        h('ul', {}, q.choix.map((c, i) => h('li', { class: i === q.bonne ? 'bonne-stop' : null }, i === q.bonne ? `✓ ${c}` : c))),
        h('p', { class: 'explication-stop' }, `🛑 ${q.explication}`),
        h('div', { class: 'actions-village' },
          h('button', { type: 'button', class: ['bouton', decisions[q.id] === 'garder' ? 'principal' : 'secondaire'], onclick: () => { const d = decisionsStopVerifie(); d[q.id] = 'garder'; ecrire(d); rendre(); } }, '✓ Garder'),
          h('button', { type: 'button', class: ['bouton', decisions[q.id] === 'retirer' ? 'principal' : 'secondaire'], onclick: () => { const d = decisionsStopVerifie(); d[q.id] = 'retirer'; ecrire(d); rendre(); } }, '✗ Retirer'))))));
  }
  rendre();
}
