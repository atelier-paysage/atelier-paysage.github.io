// Calendrier des travaux du jardin (idée P7, 30/11/2026) : ce qu'on fait au jardin selon le mois, le mois en cours
// mis en avant. Contenu : contenu/calendrier-jardin.json (à faire relire par Anthony).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

const ABREGES = ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];

export async function afficher(main, [n]) {
  const cal = await D.lireJSON('calendrier-jardin.json');
  const actuel = new Date().getMonth();
  const i = Number.isInteger(Number(n)) && n !== undefined ? ((Number(n) % 12) + 12) % 12 : actuel;
  const m = cal.mois[i];
  vider(main,
    h('a', { class: 'retour', href: '#/outils' }, '← La boîte à outils'),
    h('h1', {}, '📅 Calendrier des travaux du jardin'),
    h('nav', { class: 'mois-calendrier', 'aria-label': 'Choisir le mois' }, cal.mois.map((x, k) =>
      h('a', { href: `#/calendrier-jardin/${k}`, class: ['puce-mois', k === i && 'actif', k === actuel && 'maintenant'], 'aria-current': k === i ? 'page' : null }, ABREGES[k] ?? x.nom.slice(0, 3)))),
    h('section', { class: 'carte' },
      h('h2', {}, `${m.nom}${i === actuel ? ' · ce mois-ci' : ''}`),
      Object.entries(cal.familles).filter(([cle]) => m[cle]?.length).map(([cle, titre]) =>
        h('div', { class: 'famille-travaux' }, h('h3', {}, titre), h('ul', {}, m[cle].map(t => h('li', {}, t)))))),
    h('div', { class: 'actions-exercice' },
      h('a', { class: 'bouton secondaire', href: `#/calendrier-jardin/${(i + 11) % 12}` }, `← ${cal.mois[(i + 11) % 12].nom}`),
      h('a', { class: 'bouton secondaire', href: `#/calendrier-jardin/${(i + 1) % 12}` }, `${cal.mois[(i + 1) % 12].nom} →`)),
    h('p', { class: 'doux petit' }, 'Les dates changent avec la météo et la région : ton professeur et ton maître de stage te diront le bon moment.'));
}
