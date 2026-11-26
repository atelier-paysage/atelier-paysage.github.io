// Le memory : les cartes sont retournées ; on en découvre deux, on garde la paire si elles vont ensemble
// (un mot et sa définition, un nom commun et son nom latin). À deux : on rejoue tant qu'on trouve, sinon la main passe.
// Seul : on essaie de tout trouver en un minimum de coups.
import { h, vider } from '../dom.js';
import { melanger } from './paquet.js';

export function jouer(zone, { paquet, joueurs, nbPaires = 6, fin }) {
  const choisies = melanger(paquet.paires).slice(0, nbPaires);
  const cartes = melanger(choisies.flatMap(([a, b], i) => [{ paire: i, texte: a, face: 'a' }, { paire: i, texte: b, face: 'b' }]));
  const scores = joueurs.map(() => 0);
  let tour = 0, coups = 0, ouvertes = [], bloque = false, trouvees = 0;

  const grille = h('div', { class: 'memory-grille', style: `--colonnes:${cartes.length > 12 ? 4 : 4}` });
  const statut = h('div', { class: 'statut-jeu', role: 'status', 'aria-live': 'polite' });

  function majStatut(message = '') {
    vider(statut,
      joueurs.length > 1
        ? joueurs.map((j, i) => h('span', { class: ['joueur', i === tour && 'a-toi'] }, `${j} : ${scores[i]}`))
        : h('span', { class: 'joueur a-toi' }, `Paires : ${trouvees} / ${choisies.length} · coups : ${coups}`),
      message ? h('span', { class: 'message' }, message) : null);
  }

  const boutons = cartes.map((c, k) => {
    const b = h('button', { type: 'button', class: ['carte-memory', `face-${c.face}`], 'aria-label': 'Carte cachée', onclick: () => retourner(k) },
      h('span', { class: 'dos', 'aria-hidden': 'true' }, '🍃'), h('span', { class: 'recto' }, c.texte));
    return b;
  });
  grille.append(...boutons);

  function retourner(k) {
    const c = cartes[k], b = boutons[k];
    if (bloque || c.trouvee || ouvertes.includes(k)) return;
    b.classList.add('ouverte'); b.setAttribute('aria-label', c.texte);
    ouvertes.push(k);
    if (ouvertes.length < 2) return;
    coups++;
    const [i, j] = ouvertes;
    if (cartes[i].paire === cartes[j].paire) {
      cartes[i].trouvee = cartes[j].trouvee = true;
      boutons[i].classList.add('trouvee', `joueur-${tour}`); boutons[j].classList.add('trouvee', `joueur-${tour}`);
      scores[tour]++; trouvees++; ouvertes = [];
      if (trouvees === choisies.length) { majStatut(); fin(scores, { coups, detail: `Toutes les paires en ${coups} coups` }); return; }
      majStatut(joueurs.length > 1 ? 'Bien vu ! Tu rejoues.' : 'Bien vu !');
    } else {
      bloque = true;
      majStatut('Raté…');
      setTimeout(() => {
        for (const x of ouvertes) { boutons[x].classList.remove('ouverte'); boutons[x].setAttribute('aria-label', 'Carte cachée'); }
        ouvertes = []; bloque = false;
        if (joueurs.length > 1) tour = (tour + 1) % joueurs.length;
        majStatut(joueurs.length > 1 ? `À ${joueurs[tour]} de jouer.` : '');
      }, 1200);
    }
  }

  vider(zone, statut, grille);
  majStatut(joueurs.length > 1 ? `${joueurs[0]} commence.` : 'Trouve toutes les paires.');
}
