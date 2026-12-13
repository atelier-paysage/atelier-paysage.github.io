// Le bloc « Le classement » tout en bas du terrain de pétanque (idées 177 et 193, 09/12/2026).
// Deux classements au choix :
//  - le TOURNOI DES 2 SEMAINES : un seul classement pour tous les modules ; on ne fait que gagner des points (jamais
//    de perte) ; tout le monde repart à 1000 points au tournoi suivant ; le premier gagne le badge « Champion du
//    tournoi » (à podium) ;
//  - DEPUIS LE DÉBUT : le classement de chaque module, façon Elo (on gagne et on perd des points).
import { h, vider } from '../dom.js';
import * as J from '../jeu/regles.js';
import { classement, classementTournoi, partiesDuTournoi, champions, debutTournoi, finTournoi, niveau, DEPART } from './elo.js';
import { nomAffiche } from '../pseudo.js';

const dateCourte = iso => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
const medaille = (i, l) => (l.parties ? ['🥇', '🥈', '🥉'][i] : null) ?? i + 1;

// etat : { cats, codes, moi, parties, communLu, choix: { categorie, periode } } ; redessiner() après un clic.
export function dessinerClassement(zone, etat, redessiner) {
  const { cats, codes, moi, parties, communLu, choix } = etat;
  const tournoi = choix.periode !== 'tout';
  const cat = cats.find(c => c.id === choix.categorie) ?? cats[0];
  const debut = debutTournoi(), fin = finTournoi(debut);
  const nomModule = c => (c.id === 'RV' ? `${c.icone} Reconnaissance des végétaux` : `${c.icone} ${c.id}`);
  const onglet = (actif, texte, clic) => h('button', { type: 'button', class: ['onglet', actif && 'actif'], 'aria-pressed': actif ? 'true' : 'false', onclick: clic }, texte);
  const nbParties = tournoi ? partiesDuTournoi(parties, debut).length : parties.filter(p => p.categorie === cat.id).length;
  const derniers = champions(codes, parties).at(-1);
  const toi = c => (c === moi ? `${nomAffiche(c)} (toi)` : nomAffiche(c));   // le pseudo, jamais le prénom

  const tableau = tournoi
    ? h('table', { class: 'classement' },
      h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Élève'), h('th', {}, 'Points'), h('th', {}, 'Parties'), h('th', {}, 'Victoires'))),
      h('tbody', {}, classementTournoi(codes, parties, debut).map((l, i) => h('tr', { class: l.code === moi ? 'moi' : null },
        h('td', {}, medaille(i, l)), h('td', { class: 'code' }, toi(l.code)), h('td', { class: 'points' }, l.points),
        h('td', {}, l.parties), h('td', { class: 'doux' }, l.victoires)))))
    : h('table', { class: 'classement' },
      h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Élève'), h('th', {}, 'Points'), h('th', {}, 'Niveau'), h('th', { title: 'Victoires – égalités – défaites' }, 'V-N-D'))),
      h('tbody', {}, classement(cat.id, codes, parties).map((l, i) => {
        const nv = niveau(l.points);
        return h('tr', { class: l.code === moi ? 'moi' : null },
          h('td', {}, medaille(i, l)), h('td', { class: 'code' }, toi(l.code)), h('td', { class: 'points' }, l.points),
          h('td', {}, `${nv.icone} ${nv.nom}`), h('td', { class: 'doux' }, `${l.victoires}-${l.egalites}-${l.defaites}`));
      })));

  vider(zone,
    h('h2', {}, '🏆 Le classement'),
    h('div', { class: 'modes periodes-classement', role: 'group', 'aria-label': 'Quel classement ?' },
      onglet(tournoi, `🗓️ Le tournoi de ${new Date(`${debut}T12:00:00`).toLocaleDateString('fr-FR', { month: 'long' })} (jusqu’au ${dateCourte(fin)})`, () => { choix.periode = 'tournoi'; redessiner(); }),
      onglet(!tournoi, '📈 Depuis le début, par module', () => { choix.periode = 'tout'; redessiner(); })),
    tournoi ? h('p', { class: 'champions-semaine' }, derniers
      ? `🏆 Champion${derniers.codes.length > 1 ? 's' : ''} du tournoi précédent (${dateCourte(derniers.debut)} – ${dateCourte(derniers.fin)}) : ${derniers.codes.map(c => (c === moi ? `${c} (toi !)` : c)).join(', ')}`
      : `🏆 Tous les modules comptent. Le premier le ${dateCourte(fin)} au soir gagne le badge « Champion du tournoi ».`)
      : h('nav', { class: 'onglets-categories', 'aria-label': 'Classement de quel module ?' }, cats.map(c => onglet(c.id === cat.id, nomModule(c), () => { choix.categorie = c.id; redessiner(); }))),
    communLu === null ? h('p', { class: 'doux petit' }, '⏳ Je récupère les parties de toute la classe…')
      : communLu ? h('p', { class: 'doux petit' }, `✅ Classement de toute la classe · ${nbParties} partie${nbParties > 1 ? 's' : ''} ${tournoi ? 'dans ce tournoi' : 'dans ce module'}.`)
        : h('p', { class: 'doux petit avertissement-classement' }, '⚠️ Seulement les parties jouées sur cet ordinateur : le classement de toute la classe n’a pas pu être lu (pas d’Internet ?). Rien n’est perdu : les parties sont gardées et partiront plus tard.'),
    tableau,
    h('details', { class: 'petit' }, h('summary', {}, 'Comment marchent les points ?'),
      h('p', {}, `Seules les parties « Les uns contre les autres » comptent (pas « Ensemble », pas « Seul »). Tout le monde commence à ${DEPART} points.`),
      h('p', {}, `🗓️ Le tournoi dure un mois (du 1er au dernier jour du mois) et compte tous les modules. On ne fait que GAGNER des points : battre un joueur mieux classé rapporte beaucoup, battre un joueur moins bien classé en rapporte peu, et perdre ne coûte rien. Au tournoi suivant, tout le monde repart à ${DEPART}. Le premier à la fin (avec plus de ${DEPART} points) gagne le badge « Champion du tournoi » 🏆, avec son podium.`),
      h('p', {}, '📈 Depuis le début : un classement par module, comme aux échecs (système « Elo ») : on gagne des points en battant un joueur, on en perd en étant battu.'),
      h('p', {}, '🃏 Memory des végétaux : chacun choisit son niveau de cartes. Pendant la partie, tout le monde marque pareil ; ensuite, les points GAGNÉS au classement et au tournoi comptent ×1 en Facile, ×1,5 en Moyen, ×2 en Difficile.'),
      h('p', {}, `Chaque partie en groupe rapporte aussi +${J.FEUILLES_PAR_PARTIE} 🍃 à chacun pour sa forêt (${J.PARTIES_PAR_JOUR} parties par jour au plus).`)));
}
