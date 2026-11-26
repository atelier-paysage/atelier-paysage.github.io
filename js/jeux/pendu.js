// Le pendu du jardinier (multijoueur, de 1 à 8, sur le même écran) : un mot du métier à deviner, lettre par lettre.
// Chacun son tour propose une lettre : bonne lettre = 1 point par case découverte et on rejoue ; mauvaise = la main
// passe. Trouver le mot entier rapporte 3 points de plus. Un mot par joueur (au plus 6).
// Pas de pendu dessiné : un arbre qui perd une touffe de feuilles à chaque erreur (8 erreurs au plus par mot).
// L'indice (la définition) n'apparaît qu'à partir de la moitié des erreurs.
// Mise en page (demande d'Anthony) : l'arbre à gauche ; à droite le mot, la consigne, l'indice, puis les tuiles des
// lettres — le tout visible sans descendre dans la page.
import { h, vider } from '../dom.js';
import { melanger } from './paquet.js';

const normal = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const ALPHABET = 'AZERTYUIOPQSDFGHJKLMWXCVBN'.split('');      // dans l'ordre du clavier, plus facile à repérer
const MAX_ERREURS = 8;
const SEUIL_INDICE = MAX_ERREURS / 2;

// Les 8 touffes de feuilles de la couronne : position, et la branche qui y mène depuis le tronc.
const TOUFFES = [
  { x: 52, y: 60, b: 'M80,112 C72,96 62,80 54,64' }, { x: 108, y: 60, b: 'M80,108 C88,94 98,80 106,64' },
  { x: 80, y: 34, b: 'M80,100 C80,78 80,58 80,38' }, { x: 40, y: 88, b: 'M80,122 C66,112 52,100 42,90' },
  { x: 120, y: 88, b: 'M80,118 C94,110 108,100 118,90' }, { x: 62, y: 38, b: 'M78,96 C72,76 66,56 63,42' },
  { x: 98, y: 38, b: 'M82,96 C88,76 94,56 97,42' }, { x: 80, y: 70, b: '' },
];
const VERTS = ['#3f7d32', '#4f9a3c', '#5fae45', '#357a2c', '#6bb84e'];
const feuille = (x, y, angle, couleur) =>
  `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0,0 C4,-6 13,-6 17,0 C13,6 4,6 0,0 Z" fill="${couleur}"/><path d="M1,0 L15,0" stroke="#2a5a20" stroke-width=".7" opacity=".55"/></g>`;

function dessinArbre() {
  let branches = '', touffes = '';
  TOUFFES.forEach((t, i) => {
    if (t.b) branches += `<path d="${t.b}" stroke="#6b4a2b" stroke-width="${i < 2 || i > 2 && i < 5 ? 4 : 3}" fill="none" stroke-linecap="round"/>`;
    let f = '';
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + i, r = k === 8 ? 0 : 9 + (k % 3) * 2;
      f += feuille((t.x + Math.cos(a) * r - 8).toFixed(1), (t.y + Math.sin(a) * r * 0.8).toFixed(1), Math.round((a * 180) / Math.PI + 90 * (k % 2)), VERTS[(i + k) % VERTS.length]);
    }
    // --chute : la distance jusqu'au sol, pour que la touffe tombe et se pose dans l'herbe.
    touffes += `<g class="touffe" data-i="${i}" style="--chute:${150 - t.y}px;--derive:${(i % 2 ? 1 : -1) * (8 + i * 2)}px">${f}</g>`;
  });
  return `<svg viewBox="0 0 160 175" role="img" aria-label="L'arbre du pendu">
    <ellipse cx="80" cy="162" rx="66" ry="10" fill="#9cc47a"/><ellipse cx="80" cy="161" rx="52" ry="6" fill="#86b765"/>
    <path d="M73,163 C76,140 75,122 77,104 L83,104 C85,122 84,140 88,163 Z" fill="#7a5230"/>
    <path d="M78,150 C79,135 78,120 80,108" stroke="#5c3d22" stroke-width="1.2" fill="none" opacity=".6"/>
    ${branches}${touffes}</svg>`;
}

export function jouer(zone, { paquet, joueurs, fin }) {
  // Les mots : le premier élément des paires (« La motte » → MOTTE), d'au moins 4 lettres, sans l'article.
  const mots = melanger(paquet.paires.map(([mot, def]) => ({ mot: mot.replace(/^(?:(?:le|la|les|un|une)\s+|l['’]\s*)/i, '').replace(/\s*[⛏️🛒🚿🧤✂️🪚]\s*/gu, '').trim(), def })))
    .filter(m => /^[\p{L}' -]{4,18}$/u.test(m.mot)).slice(0, Math.min(6, Math.max(2, joueurs.length)));
  if (!mots.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de mots dans ce classement.')); return; }
  const scores = joueurs.map(() => 0);
  let n = 0, tour = 0, trouves = 0;

  function manche() {
    if (n >= mots.length) { fin(scores, { trouves, total: mots.length, detail: `${trouves} mot${trouves > 1 ? 's' : ''} trouvé${trouves > 1 ? 's' : ''} sur ${mots.length}` }); return; }
    const { mot, def } = mots[n];
    const cible = normal(mot);
    const essayees = new Set();
    let erreurs = 0;
    const statut = h('div', { class: 'statut-jeu', role: 'status', 'aria-live': 'polite' });
    const affichage = h('p', { class: 'pendu-mot', 'aria-label': 'Le mot à trouver' });
    const arbre = h('div', { class: 'pendu-arbre', 'aria-hidden': 'true', html: dessinArbre() });
    const compteur = h('p', { class: 'pendu-compteur' });
    const aQui = h('p', { class: 'a-qui' });
    const indice = h('p', { class: 'pendu-indice' });
    const clavier = h('div', { class: 'pendu-clavier' });
    const message = h('p', { class: 'retour-question', 'aria-live': 'polite' });
    const suivant = h('button', { type: 'button', class: 'bouton principal', hidden: true, onclick: () => { n++; manche(); } }, n + 1 < mots.length ? 'Mot suivant →' : 'Voir le résultat');

    const montrer = () => {
      affichage.textContent = [...mot].map(c => (/[\p{L}]/u.test(c) && !essayees.has(normal(c)) ? '_' : c.toUpperCase())).join(' ');
      compteur.textContent = `🍂 ${erreurs} / ${MAX_ERREURS} erreurs`;
      if (joueurs.length > 1) aQui.textContent = `À ${joueurs[tour]} de choisir une lettre`;
      if (erreurs >= SEUIL_INDICE) { indice.className = 'pendu-indice visible'; indice.textContent = `💡 Indice : ${def}`; }
      else { indice.className = 'pendu-indice'; indice.textContent = `💡 L’indice apparaîtra après ${SEUIL_INDICE} erreurs (encore ${SEUIL_INDICE - erreurs}).`; }
      vider(statut, joueurs.length > 1 ? joueurs.map((j, i) => h('span', { class: ['joueur', i === tour && 'a-toi'] }, `${j} : ${scores[i]}`)) : h('span', { class: 'joueur a-toi' }, `Points : ${scores[0]}`),
        h('span', { class: 'message' }, `Mot ${n + 1} / ${mots.length}`));
    };
    const faireTomber = () => arbre.querySelector(`.touffe[data-i="${MAX_ERREURS - erreurs}"]`)?.classList.add('tombe');
    const finir = (trouve) => {
      for (const b of clavier.children) b.disabled = true;
      [...cible].forEach(c => essayees.add(c)); montrer();
      aQui.textContent = '';
      message.textContent = trouve ? `Bravo ${joueurs[tour]} ! « ${mot} » (+3)` : `Le mot était « ${mot} ».`;
      suivant.hidden = false; suivant.focus();
      tour = (tour + 1) % joueurs.length;
    };
    for (const l of ALPHABET) clavier.append(h('button', { type: 'button', class: 'touche-pendu', 'aria-label': `Lettre ${l}`, onclick: e => {
      const touche = e.currentTarget;
      touche.disabled = true; essayees.add(l);
      const nb = [...cible].filter(c => c === l).length;
      if (nb) {
        scores[tour] += nb; touche.classList.add('bonne');
        if ([...cible].every(c => !/[A-Z]/.test(c) || essayees.has(c))) { scores[tour] += 3; trouves++; montrer(); finir(true); return; }
        message.textContent = joueurs.length > 1 ? `Oui ! ${joueurs[tour]} rejoue.` : 'Oui !';
      } else {
        erreurs++; touche.classList.add('fausse'); faireTomber();
        if (erreurs >= MAX_ERREURS) { montrer(); finir(false); return; }
        tour = (tour + 1) % joueurs.length;
        message.textContent = joueurs.length > 1 ? `Non… à ${joueurs[tour]} de jouer.` : 'Non… une touffe de feuilles tombe.';
      }
      montrer();
    } }, l));
    vider(zone, statut, h('div', { class: 'carte pendu' },
      h('div', { class: 'pendu-gauche' }, arbre, compteur),
      h('div', { class: 'pendu-droite' },
        affichage,
        h('p', { class: 'pendu-consigne' }, 'Trouve le mot à deviner : clique sur une lettre, avant que l’arbre n’ait plus de feuilles.'),
        indice, aQui, clavier, h('div', { class: 'pendu-bas' }, message, suivant))));
    montrer();
  }
  manche();
}
