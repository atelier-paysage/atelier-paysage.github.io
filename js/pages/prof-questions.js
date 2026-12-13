// Espace professeur · « Questions des jeux » (#/prof/questions) — idée 214, demande d'Anthony du 13/12/2026 :
// « un endroit qui m'indique les questions, que je puisse les vérifier, avec une notification pour m'indiquer s'il y en a
// assez ou pas assez pour les différents jeux ». Pour chaque chapitre, rangé par module : le nombre de paires et de
// questions, et pour chaque jeu ✓ ou « il manque … » (mêmes seuils que le terrain de pétanque : jeux/seuils.js ; un
// chapitre trop pauvre n'y est pas proposé aux élèves). « Vérifier les questions » ouvre le panneau du cours.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { SEUILS, assezPour, manque } from '../jeux/seuils.js';
import { categories, estDuModule, paquetDeChapitres } from '../jeux/paquet.js';
import { nomChapitre } from './prof-progression.js';

export const NOMS_JEUX = { memory: '🃏 Memory', pendu: '🌳 Pendu', motjuste: '🔤 Mot juste', duel: '⚔️ Duel', course: '🏃 Course', haie: '⛈️ Haie avant l’orage', trivial: '🎲 Horti’Jardi Poursuit' };
const JEUX = Object.keys(SEUILS);

// Pour chaque chapitre : { cours, module (catégorie des jeux), paires, questions, manques: { jeu: texte } }.
export async function etatQuestions() {
  const cats = await categories().catch(() => []);
  const cours = await D.tousLesCours().catch(() => []);
  const lignes = [];
  for (const cat of cats) {
    for (const c of cours.filter(x => estDuModule(x, cat))) {
      const p = await paquetDeChapitres(cat.id, [c.id]).catch(() => ({ paires: [], questions: [] }));
      const compte = { paires: p.paires.length, questions: p.questions.length };
      const manques = Object.fromEntries(JEUX.filter(j => !assezPour(j, compte)).map(j => [j, manque(j, compte)]));
      lignes.push({ cours: c, module: cat, ...compte, manques });
    }
  }
  return lignes;
}
// Le nombre de chapitres auxquels il manque des cartes pour au moins un jeu (la pastille de l'accueil professeur).
export const chapitresIncomplets = lignes => lignes.filter(l => Object.keys(l.manques).length).length;

export async function afficher(main) {
  vider(main, h('h1', {}, '🎲 Les questions des jeux'), h('p', { class: 'doux', role: 'status' }, '⏳ Je compte les cartes de chaque chapitre…'));
  const lignes = await etatQuestions();
  let seulementIncomplets = false;
  const zone = h('div');
  const incomplets = chapitresIncomplets(lignes);

  const dessiner = () => {
    const modules = [...new Map(lignes.map(l => [l.module.id, l.module])).values()];
    vider(zone, modules.map(m => {
      const siens = lignes.filter(l => l.module.id === m.id && (!seulementIncomplets || Object.keys(l.manques).length));
      if (!siens.length) return null;
      return h('section', { class: 'section-prof' }, h('h2', {}, m.nom ?? m.id),
        h('div', { class: 'defilement' }, h('table', { class: 'tableau-classe tableau-questions' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Chapitre'), h('th', { title: 'Paires (mot ↔ définition, photo ↔ nom)' }, 'Paires'), h('th', { title: 'QCM à une bonne réponse et vrai ou faux' }, 'Questions'),
            JEUX.map(j => h('th', { title: `Il faut ${[SEUILS[j].paires && `${SEUILS[j].paires} paires`, SEUILS[j].questions && `${SEUILS[j].questions} questions`].filter(Boolean).join(' et ')}` }, NOMS_JEUX[j] ?? j)), h('th', {}, ''))),
          h('tbody', {}, siens.map(l => h('tr', {},
            h('th', { class: 'nom-chapitre' }, nomChapitre(l.cours)),
            h('td', {}, l.paires), h('td', {}, l.questions),
            JEUX.map(j => l.manques[j] ? h('td', { class: 'faible', title: l.manques[j] }, `⚠️ ${l.manques[j].replace('il manque ', '− ')}`) : h('td', { class: 'bien' }, '✓')),
            h('td', {}, h('a', { class: 'bouton secondaire petit', href: `#/proposer/${encodeURIComponent(l.cours.id)}/questions` }, '📖 Vérifier les questions'))))))));
    }), seulementIncomplets && !incomplets ? h('p', { class: 'doux' }, 'Aucun chapitre à compléter.') : null);
  };

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, '🎲 Les questions des jeux'),
    h('p', { class: ['carte', 'alerte-questions', incomplets ? 'attention' : 'ok'], role: 'status' }, incomplets
      ? `⚠️ ${incomplets} chapitre${incomplets > 1 ? 's n’ont' : ' n’a'} pas assez de cartes pour au moins un jeu : ${incomplets > 1 ? 'ils ne sont' : 'il n’est'} pas proposé${incomplets > 1 ? 's' : ''} aux élèves dans ce jeu.`
      : '✅ Tous les chapitres ont assez de cartes pour tous les jeux.'),
    h('p', { class: 'doux petit' }, 'Chaque case dit si le chapitre a assez de cartes pour le jeu. Les cartes viennent des exercices du cours et des questions validées. « Vérifier les questions » ouvre le cours sur ses questions des jeux, pour les lire, les refuser, les modifier ou en ajouter.'),
    h('label', { class: 'case-filtre' }, h('input', { type: 'checkbox', onchange: e => { seulementIncomplets = e.target.checked; dessiner(); } }), ' Montrer seulement les chapitres à compléter'),
    zone);
  dessiner();
}
