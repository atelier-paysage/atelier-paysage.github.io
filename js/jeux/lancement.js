// La petite page « Lancement de la partie » (idée 335, Anthony, 01/01/2027) : elle apparaît par-dessus le jeu, dit qui
// commence, puis s'efface toute seule avec un petit son (ou dès qu'on clique dessus).
import { h } from '../dom.js';
import { son } from './sons-jeux.js';
import { couleurJoueur } from './tour-joueur.js';

const DUREE = 2600;

// zone : l'élément du jeu ; joueurs : leurs noms ; qui : l'indice de celui qui commence ; table : la table de jeu ;
// quandParti : appelé une seule fois, quand la page s'est effacée.
export function annoncerLancement(zone, { joueurs, qui = 0, table = null, quandParti = () => {} }) {
  const seul = joueurs.length < 2, toi = seul || (!!table?.enLigne && table.peutJouer(qui));
  let partie = false;
  const fermer = () => {
    if (partie) return;
    partie = true; clearTimeout(minuteur); removeEventListener('keydown', touche, true);
    if (el.isConnected) { son('disparait'); el.classList.add('s-efface'); setTimeout(() => el.remove(), 260); }
    quandParti();
  };
  const touche = e => { if (['Enter', ' ', 'Escape'].includes(e.key) && el.isConnected) { e.preventDefault(); fermer(); } };
  const el = h('div', { class: 'lancement-partie', role: 'status', style: `--couleur-joueur:${seul ? '#2f7d2c' : couleurJoueur(qui)}`, onclick: fermer },
    h('div', {},
      h('small', {}, '🚀 Lancement de la partie'),
      toi ? h('b', {}, seul ? 'À toi de jouer !' : 'C’est toi qui commences !') : [h('b', {}, joueurs[qui]), h('span', {}, 'commence la partie')]));
  zone.append(el);
  addEventListener('keydown', touche, true);
  const minuteur = setTimeout(fermer, DUREE);
}
