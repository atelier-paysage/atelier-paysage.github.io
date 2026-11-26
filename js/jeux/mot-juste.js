// Le mot juste (multijoueur, de 1 à 8, sur le même écran) : la définition s'affiche, le joueur dont c'est le tour
// TAPE le mot du métier. Juste du premier coup : 2 points ; avec la première lettre en indice : 1 point.
// Accents, majuscules et article ne comptent pas. 3 définitions par joueur (au plus 24).
import { h, vider } from '../dom.js';
import { melanger } from './paquet.js';

const normal = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[’']/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(le|la|les|l|un|une) /, '');

export function jouer(zone, { paquet, joueurs, fin }) {
  const parJoueur = joueurs.length > 4 ? 2 : 3;
  const cartes = melanger(paquet.paires.filter(([mot]) => mot.length <= 30)).slice(0, parJoueur * joueurs.length);
  if (!cartes.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de mots dans ce classement.')); return; }
  const scores = joueurs.map(() => 0);
  let n = 0;

  function poser() {
    if (n >= cartes.length) { fin(scores, { max: cartes.length * 2, detail: `${scores.reduce((a, b) => a + b, 0)} points sur ${cartes.length * 2}` }); return; }
    const [mot, def] = cartes[n], qui = n % joueurs.length, propre = mot.replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, '').trim();
    let indice = false;
    const champ = h('input', { type: 'text', class: 'champ-mot-juste', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Ta réponse' });
    const retour = h('p', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });
    const suivant = h('button', { type: 'button', class: 'bouton principal', hidden: true, onclick: () => { n++; poser(); } }, n + 1 < cartes.length ? 'Suivant →' : 'Voir le résultat');
    const boutonIndice = h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { indice = true; boutonIndice.disabled = true; champ.placeholder = `Commence par « ${propre[0].toUpperCase()} »…`; champ.focus(); } }, '💡 Indice (1 point au lieu de 2)');
    const valider = () => {
      if (!champ.value.trim()) return;
      const juste = normal(champ.value) === normal(propre);
      champ.disabled = true; boutonIndice.disabled = true; boutonValider.disabled = true;
      if (juste) { scores[qui] += indice ? 1 : 2; retour.textContent = `Bravo ! « ${propre} » (+${indice ? 1 : 2})`; champ.classList.add('juste'); }
      else { retour.textContent = `Raté : c'était « ${propre} ».`; champ.classList.add('faux'); }
      suivant.hidden = false; suivant.focus();
    };
    const boutonValider = h('button', { type: 'button', class: 'bouton principal', onclick: valider }, 'Valider');
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
    vider(zone,
      h('div', { class: 'statut-jeu' },
        joueurs.length > 1 ? joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi'] }, `${j} : ${scores[i]}`)) : h('span', { class: 'joueur a-toi' }, `Points : ${scores[0]}`),
        h('span', { class: 'message' }, `Définition ${n + 1} / ${cartes.length}`)),
      h('div', { class: 'carte question-duel' },
        joueurs.length > 1 ? h('p', { class: 'a-qui' }, `À ${joueurs[qui]} d'écrire le mot`) : null,
        h('h3', {}, def), h('div', { class: 'ligne-mot-juste' }, champ, boutonValider), boutonIndice, retour, suivant));
    champ.focus();
  }
  poser();
}
