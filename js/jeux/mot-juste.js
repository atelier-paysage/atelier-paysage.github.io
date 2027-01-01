// Le mot juste (de 1 à 8 joueurs, sur le même ordinateur ou chacun sur le sien) : la définition s'affiche, le joueur
// dont c'est le tour TAPE le mot du métier. Juste du premier coup : 2 points ; avec la première lettre en indice : 1.
// Accents, majuscules et article ne comptent pas. Demandes d'Anthony (27/11/2026) :
//   - DEUXIÈME CHANCE : un mot faux → la définition passe au joueur suivant, qui gagne la MOITIÉ des points s'il trouve
//     (1 point) ; s'il se trompe aussi, la bonne réponse s'affiche ;
//   - les élèves choisissent le NOMBRE DE MANCHES (une manche = une définition) : 5, 10, 20 ou partie libre ;
//   - « Fin de partie » arrête le jeu à tout moment et compte les points (seule façon de finir une partie libre).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { marquerTour } from './tour-joueur.js';
import { son } from './sons-jeux.js';

const normal = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[’']/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(le|la|les|l|un|une) /, '');
const sansIcone = mot => mot.replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, '').trim();
const CHOIX_MANCHES = [5, 10, 20, 0];                        // 0 : partie libre

export function jouer(zone, { paquet, joueurs, fin, table = creerTable({ joueurs }) }) {
  const tas = table.melanger(paquet.paires.filter(([mot]) => mot.length <= 30));
  if (!tas.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de mots dans ces chapitres.')); return; }
  const carte = k => tas[k % tas.length];                     // partie libre : on reprend le tas au début
  const scores = joueurs.map(() => 0);
  const deux = joueurs.length > 1;
  let manches = null, k = 0, essai = 0, indice = false, finie = false, repondu = false, joues = 0;
  const quiJoue = () => (k + essai) % joueurs.length;
  const maxPoints = () => joues * 2;

  function terminer() {
    if (finie) return;
    finie = true;
    const total = scores.reduce((a, b) => a + b, 0);
    fin(scores, { max: Math.max(1, maxPoints()), detail: deux ? `${joues} définition${joues > 1 ? 's' : ''} · ${joueurs.map((j, i) => `${j} : ${scores[i]}`).join(' · ')}` : `${total} point${total > 1 ? 's' : ''} sur ${maxPoints()}` });
  }
  const boutonFin = () => h('button', { type: 'button', class: 'bouton secondaire bouton-fin-partie', onclick: () => table.coup({ type: 'fin', libre: true }) }, '🏁 Fin de partie');

  // 1. Combien de manches ? (n'importe quel joueur peut choisir ; en ligne, le premier choix compte)
  function choisirManches() {
    vider(zone, h('section', { class: 'carte choix-manches' },
      h('h2', {}, 'Combien de manches ?'),
      h('p', { class: 'doux' }, 'Une manche = une définition. En partie libre, vous jouez jusqu’à « Fin de partie ».'),
      h('div', { class: 'choix-jeux' }, CHOIX_MANCHES.map(n => h('button', { type: 'button', class: 'choix-jeu', onclick: () => table.coup({ type: 'manches', nombre: n }) },
        h('span', { class: 'icone' }, n ? '🎯' : '♾️'), h('strong', {}, n ? `${n} manches` : 'Partie libre'))))));
  }

  // 2. Une définition.
  function poser() {
    if (manches && k >= manches) { terminer(); return; }
    const [mot, def] = carte(k), propre = sansIcone(mot), qui = quiJoue(), moi = table.peutJouer(qui);
    repondu = false;
    const champ = h('input', { type: 'text', class: 'champ-mot-juste', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Ta réponse', disabled: !moi });
    const retour = h('p', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });
    const boutonIndice = essai === 0 ? h('button', { type: 'button', class: 'bouton secondaire', disabled: !moi || indice, onclick: () => table.coup({ type: 'indice', k }) }, '💡 Indice (1 point au lieu de 2)') : null;
    const valider = () => { if (champ.value.trim() && !repondu) table.coup({ type: 'reponse', k, essai, texte: champ.value.trim() }); };
    const boutonValider = h('button', { type: 'button', class: 'bouton principal', disabled: !moi, onclick: valider }, 'Valider');
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
    if (indice) champ.placeholder = `Commence par « ${propre[0].toUpperCase()} »…`;
    vider(zone,
      h('div', { class: 'statut-jeu' },
        deux ? joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi'] }, `${j} : ${scores[i]}`)) : h('span', { class: 'joueur a-toi' }, `Points : ${scores[0]}`),
        h('span', { class: 'message' }, manches ? `Manche ${k + 1} / ${manches}` : `Manche ${k + 1} · partie libre`)),
      h('div', { class: 'carte question-duel' },
        essai ? h('p', { class: 'deuxieme-chance' }, `🔁 Deuxième chance pour ${joueurs[qui]} : la moitié des points (1 point) !`) : null,
        deux ? h('p', { class: 'a-qui' }, table.enLigne && !moi ? `${joueurs[qui]} écrit le mot…` : `À ${table.enLigne ? 'toi' : joueurs[qui]} d'écrire le mot`) : null,
        h('h3', {}, def), h('div', { class: 'ligne-mot-juste' }, champ, boutonValider), boutonIndice, retour,
        h('div', { class: 'actions-village' }, h('span', { class: 'suite-mot-juste' }), boutonFin())));
    marquerTour(zone, { joueurs, qui, table });
    if (moi) champ.focus();
    zone._retour = retour; zone._champ = champ; zone._propre = propre;
  }

  table.surCoup(c => {
    if (finie) return;
    if (c.type === 'fin') { terminer(); return; }
    if (c.type === 'manches') { if (manches === null) { manches = c.nombre; poser(); } return; }
    if (c.k !== k) return;
    if (c.type === 'indice' && essai === 0 && !indice) { indice = true; poser(); return; }
    if (c.type === 'reponse' && c.essai === essai && !repondu) {
      repondu = true;
      const qui = quiJoue(), propre = zone._propre, champ = zone._champ, retour = zone._retour;
      champ.value = c.texte; champ.disabled = true;
      zone.querySelectorAll('.ligne-mot-juste button, .question-duel > .bouton.secondaire').forEach(b => { b.disabled = true; });
      const juste = normal(c.texte) === normal(propre);
      son(juste ? 'juste' : 'faux');
      const suite = zone.querySelector('.suite-mot-juste');
      const boutonSuite = texte => h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'suivant', k, essai }) }, texte);
      if (juste) {
        const gain = essai ? 1 : indice ? 1 : 2;
        scores[qui] += gain; champ.classList.add('juste');
        retour.textContent = `Bravo ! « ${propre} » (+${gain})`;
        suite.replaceChildren(boutonSuite('Suivant →'));
      } else if (deux && essai === 0) {
        champ.classList.add('faux');
        retour.textContent = `Ce n’est pas « ${c.texte} ». La définition passe à ${joueurs[(qui + 1) % joueurs.length]} !`;
        suite.replaceChildren(boutonSuite('Deuxième chance →'));
      } else {
        champ.classList.add('faux');
        retour.textContent = `Raté : c'était « ${propre} ».`;
        suite.replaceChildren(boutonSuite('Suivant →'));
      }
      zone._juste = juste;
      return;
    }
    if (c.type === 'suivant' && c.essai === essai && repondu) {
      if (!zone._juste && deux && essai === 0) { essai = 1; poser(); return; }
      joues++; k++; essai = 0; indice = false; poser();
    }
  });

  choisirManches();
}
