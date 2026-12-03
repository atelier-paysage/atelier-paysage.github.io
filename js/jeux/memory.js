// Le memory : les cartes sont retournées ; on en découvre deux, on garde la paire si elles vont ensemble
// (un mot et sa définition, un nom commun et son nom latin). À deux : on rejoue tant qu'on trouve, sinon la main passe.
// Seul : on essaie de tout trouver en un minimum de coups.
// Table de jeu (27/11/2026) : même ordinateur, ou chacun sur le sien (même tas de cartes partout, grâce à la graine ;
// chaque carte retournée est un coup { type: 'carte', k, joueur, coup }).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';

export function jouer(zone, { paquet, joueurs, nbPaires = 6, fin, table = creerTable({ joueurs }) }) {
  const choisies = table.melanger(paquet.paires).slice(0, nbPaires);
  const cartes = table.melanger(choisies.flatMap(([a, b], i) => [{ paire: i, texte: a, face: 'a' }, { paire: i, texte: b, face: 'b' }]));
  const scores = joueurs.map(() => 0);
  let tour = 0, coups = 0, ouvertes = [], aFermer = null, trouvees = 0, finie = false;

  const grille = h('div', { class: 'memory-grille', style: '--colonnes:4' });
  const statut = h('div', { class: 'statut-jeu', role: 'status', 'aria-live': 'polite' });
  const aMoi = () => table.peutJouer(tour);

  function majStatut(message = '') {
    vider(statut,
      joueurs.length > 1
        ? joueurs.map((j, i) => h('span', { class: ['joueur', i === tour && 'a-toi'] }, `${j}${table.enLigne && j === table.moi ? ' (toi)' : ''} : ${scores[i]}`))
        : h('span', { class: 'joueur a-toi' }, `Paires : ${trouvees} / ${choisies.length} · coups : ${coups}`),
      message ? h('span', { class: 'message' }, message) : null);
  }
  const aQui = () => (joueurs.length < 2 ? '' : table.enLigne ? (aMoi() ? 'À toi de jouer.' : `${joueurs[tour]} joue…`) : `À ${joueurs[tour]} de jouer.`);

  const boutons = cartes.map((c, k) => h('button', { type: 'button', class: ['carte-memory', `face-${c.face}`], 'aria-label': 'Carte cachée',
    onclick: () => { if (!finie && aMoi() && !c.trouvee && !ouvertes.includes(k)) table.coup({ type: 'carte', k, joueur: tour, coup: coups }); } },
    h('span', { class: 'dos', 'aria-hidden': 'true' }, '🍃'), h('span', { class: 'recto' }, c.texte)));
  grille.append(...boutons);

  // Les deux cartes ratées restent visibles un moment, puis se retournent (tout de suite si le joueur suivant clique déjà).
  function fermer() {
    if (!aFermer) return;
    clearTimeout(aFermer.minuteur);
    for (const x of aFermer.cartes) { boutons[x].classList.remove('ouverte'); boutons[x].setAttribute('aria-label', 'Carte cachée'); }
    aFermer = null;
    majStatut(aQui());
  }

  table.surCoup(c => {
    if (finie || c.type !== 'carte' || c.joueur !== tour || c.coup !== coups) return;   // coup arrivé trop tard : ignoré
    const k = c.k, carte = cartes[k];
    if (!carte || carte.trouvee || ouvertes.includes(k)) return;
    fermer();
    boutons[k].classList.add('ouverte'); boutons[k].setAttribute('aria-label', carte.texte);
    ouvertes.push(k);
    if (ouvertes.length < 2) return;
    coups++;
    const [i, j] = ouvertes;
    ouvertes = [];
    if (cartes[i].paire === cartes[j].paire) {
      cartes[i].trouvee = cartes[j].trouvee = true;
      boutons[i].classList.add('trouvee', `joueur-${tour}`); boutons[j].classList.add('trouvee', `joueur-${tour}`);
      scores[tour]++; trouvees++;
      if (trouvees === choisies.length) { finie = true; majStatut(); fin(scores, { coups, detail: `Toutes les paires en ${coups} coups` }); return; }
      majStatut(joueurs.length < 2 ? 'Bien vu !' : table.enLigne && aMoi() ? 'Bien vu ! Tu rejoues.' : `Bien vu ! ${joueurs[tour]} rejoue.`);
    } else {
      if (joueurs.length > 1) tour = (tour + 1) % joueurs.length;
      aFermer = { cartes: [i, j], minuteur: setTimeout(fermer, 1200) };
      majStatut('Raté…');
    }
  });

  vider(zone, statut, grille);
  majStatut(joueurs.length > 1 ? `${joueurs[0]} commence.` : 'Trouve toutes les paires.');
}
