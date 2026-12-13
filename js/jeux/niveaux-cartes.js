// Les 3 NIVEAUX DES CARTES du Memory « Reconnaissance des végétaux » (idée 205, 13/12/2026, demande d'Anthony).
// Chaque élève choisit SON niveau (en créant la partie, en ajoutant un camarade, ou dans la salle d'attente en ligne) :
//   Facile    : la carte du nom montre le nom français ET le nom latin — points gagnés au classement ×1 ;
//   Moyen     : le nom français seulement                              — ×1,5 ;
//   Difficile : le nom latin seulement                                 — ×2.
// PENDANT la partie, tout le monde marque pareil (+3 la paire juste, −1 la fausse : pas d'injustice, demande
// d'Anthony du 13/12/2026). Le niveau ne joue qu'APRÈS : sur les points GAGNÉS au classement du module et au tournoi
// (jeux/elo.js, gainsSelonNiveaux) ; les points perdus ne changent pas. Sur le même ordinateur, les cartes s'affichent au niveau du joueur dont c'est le
// tour ; en ligne, chacun voit les cartes à SON niveau.
import { h } from '../dom.js';

export const NIVEAUX_CARTES = [
  { cle: 'facile', icone: '🌱', nom: 'Facile', quoi: 'nom français + nom latin', fois: 1, texteFois: '×1' },
  { cle: 'moyen', icone: '🌿', nom: 'Moyen', quoi: 'nom français seulement', fois: 1.5, texteFois: '×1,5' },
  { cle: 'difficile', icone: '🌳', nom: 'Difficile', quoi: 'nom latin seulement', fois: 2, texteFois: '×2' },
];
export const NIVEAU_CARTES_DEFAUT = 'moyen';   // seulement pour lire une ancienne partie sans niveau : rien n'est présélectionné à l'écran
export const niveauCartes = cle => NIVEAUX_CARTES.find(n => n.cle === cle) ?? NIVEAUX_CARTES[1];
// Seul le Memory des végétaux a des noms latins : c'est le seul à avoir ces niveaux.
export const avecNiveauxCartes = (jeu, categorie) => jeu === 'memory' && categorie === 'RV';

// Ce qu'affiche la carte du nom ({ titre, latin }) à ce niveau. Sans nom latin connu : le nom français.
export function texteCarte({ titre, latin }, cle) {
  if (!latin) return { titre, latin: null };
  if (cle === 'facile') return { titre, latin };
  if (cle === 'difficile') return { titre: null, latin };
  return { titre, latin: null };
}

// Les 3 boutons de choix (petit : pour une ligne de joueur).
export function choixNiveauCartes(actuel, choisir, { petit = false, etiquette = 'Niveau des cartes' } = {}) {
  return h('div', { class: ['choix-niveau-cartes', petit && 'petit'], role: 'radiogroup', 'aria-label': etiquette },
    NIVEAUX_CARTES.map(n => h('button', { type: 'button', role: 'radio', 'aria-checked': n.cle === actuel ? 'true' : 'false',
      class: ['niveau-cartes', n.cle === actuel && 'actif'], title: `${n.quoi} · points gagnés au classement ${n.texteFois}`, onclick: () => choisir(n.cle) },
      `${n.icone} ${n.nom}`, petit ? null : [h('span', { class: 'doux petit' }, n.quoi), h('span', { class: 'doux petit fois-niveau' }, `classement ${n.texteFois}`)])));
}
