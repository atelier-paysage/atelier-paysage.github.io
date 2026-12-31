// La boîte à outils (30/11/2026, revue le 03/12 avec Anthony) : plante du jour, bilan de la semaine, calendrier du
// jardin, guide. Sécurité au chantier et calculs du métier sont « en attente » (à retravailler) : montrés seulement
// sur l'ordinateur, jamais en ligne (voir js/en-attente.js).
import { h, vider } from '../dom.js';
import { PAGES_EN_ATTENTE, surCetOrdinateur } from '../en-attente.js';
import * as D from '../donnees.js';
import { bilanFait, FEUILLES_BILAN } from '../bilan.js';

export const OUTILS = [
  ['plante-du-jour', '🌼', 'La plante du jour', 'Une photo de végétal par jour : retrouve son nom, et son nom latin.'],
  ['bilan-semaine', '🪞', 'Mon bilan de la semaine', `Humeur, forces, objectif : un petit bilan pour toi. +${FEUILLES_BILAN} 🍃 chaque semaine.`],
  ['calendrier-jardin', '📅', 'Calendrier du jardin', 'Ce qu’on fait au jardin chaque mois : taille, plantation, entretien.'],
  ['guide', '📘', 'Mon guide du site', 'Comment utiliser le site (à imprimer).'],
  ['securite', '🦺', 'Sécurité au chantier', 'Les risques du métier et comment s’en protéger.'],
  ['calculs-metier', '🧮', 'Calculs du métier', 'Surfaces, plants, paillage, devis : des calculs de chantier.'],
];

export async function afficher(main) {
  const code = D.codeConnecte();
  const visibles = OUTILS.filter(([page]) => !PAGES_EN_ATTENTE.has(page) || surCetOrdinateur());
  vider(main,
    h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
    h('h1', {}, '🧰 La boîte à outils'),
    h('div', { class: 'grille-outils' }, visibles.map(([page, icone, nom, detail]) => {
      const attente = PAGES_EN_ATTENTE.has(page);
      const aFaire = page === 'bilan-semaine' && !bilanFait(code);
      return h('a', { class: 'carte carte-outil', href: `#/${page}` },
        h('span', { class: 'icone-outil', 'aria-hidden': 'true' }, icone), h('strong', {}, nom), h('span', { class: 'doux petit' }, detail),
        aFaire ? h('span', { class: 'pastille-outil' }, 'À faire cette semaine') : null,
        attente ? h('span', { class: 'pastille-outil attente' }, 'Pas en ligne · à retravailler') : null);
    })));
}
