// Le mot juste (de 1 à 8 joueurs, sur le même ordinateur ou chacun sur le sien) : la définition s'affiche, le joueur
// dont c'est le tour TAPE le mot du métier. Juste du premier coup : 2 points ; avec la première lettre en indice : 1.
// Accents, majuscules et article ne comptent pas ; pour une action, le verbe ou le nom (mot-juste-reponse.js). Demandes d'Anthony (27/11/2026) :
//   - DEUXIÈME CHANCE : un mot faux → la définition passe au joueur suivant, qui gagne la MOITIÉ des points s'il trouve
//     (1 point) ; s'il se trompe aussi, la bonne réponse s'affiche ;
//   - les élèves choisissent le NOMBRE DE MANCHES (une manche = une définition) : 5, 10, 20 ou partie libre ;
//   - « Fin de partie » arrête le jeu à tout moment et compte les points (seule façon de finir une partie libre).
// L'écran : « La nuit des lucioles » (idée 337, choix d'Anthony du 01/01/2027) : une luciole dans le bocal du joueur = un
// point ; un lampion allumé = une manche gagnée, à la couleur du joueur. Dessins : mot-juste-decor.js ; styles : css/mot-juste.css.
// « Apparence » (01/01/2027) : la nuit des lucioles, ou la guinguette de jour ; le choix est gardé sur cet appareil. À côté de
// chaque pseudo, un jardinier tiré au hasard, en attendant l'avatar de l'élève (mot-juste-jardiniers.js).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { couleurJoueur, marquerTour } from './tour-joueur.js';
import { accrocher, changerDecor, indiceEclaire, motTrouve, nouvelleDefinition } from './mot-juste-anime.js';
import { verifier } from './mot-juste-reponse.js';
import { sonMot } from './mot-juste-sons.js';
import { fondJour } from './mot-juste-guinguette.js';
import { jardiniers } from './mot-juste-jardiniers.js';
import { bocal, fil, fondNuit, lampion, manchesVisibles, remplir } from './mot-juste-decor.js';

const sansIcone = mot => mot.replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, '').trim();
const CLE_THEME = 'site.motjuste.theme';
const themeChoisi = () => { try { return localStorage.getItem(CLE_THEME) === 'jour' ? 'jour' : 'nuit'; } catch { return 'nuit'; } };
const CHOIX_MANCHES = [5, 10, 20, 0];                        // 0 : partie libre

export function jouer(zone, { paquet, joueurs, fin, table = creerTable({ joueurs }) }) {
  const tas = table.melanger(paquet.paires.filter(([mot]) => mot.length <= 30));
  if (!tas.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de mots dans ces chapitres.')); return; }
  const carte = k => tas[k % tas.length];                     // partie libre : on reprend le tas au début
  const scores = joueurs.map(() => 0);
  const deux = joueurs.length > 1;
  const gagnants = [];                                        // manche → joueur qui a trouvé (pour la couleur du lampion)
  let manches = null, k = 0, essai = 0, indice = false, finie = false, repondu = false, juste = false, joues = 0, vue = null;
  const quiJoue = () => (k + essai) % joueurs.length;
  const maxPoints = () => joues * 2;

  function terminer() {
    if (finie) return;
    finie = true;
    const total = scores.reduce((a, b) => a + b, 0);
    fin(scores, { max: Math.max(1, maxPoints()), detail: deux ? `${joues} définition${joues > 1 ? 's' : ''} · ${joueurs.map((j, i) => `${j} : ${scores[i]}`).join(' · ')}` : `${total} point${total > 1 ? 's' : ''} sur ${maxPoints()}` });
  }

  // L'écran, dessiné une seule fois : seuls le milieu, les lampions et les bocaux changent ensuite.
  const compte = h('span', { class: 'mj-compte' });
  const boutonFin = h('button', { type: 'button', class: 'mj-bouton', hidden: true, onclick: () => table.coup({ type: 'fin', libre: true }) }, '🏁 Fin de partie');
  let theme = themeChoisi();
  const fond = h('div', { class: 'mj-fond' });
  const boutonTheme = h('button', { type: 'button', class: 'mj-bouton', title: 'Changer l’ambiance : la nuit ou le jour', onclick: () => { theme = theme === 'jour' ? 'nuit' : 'jour'; try { localStorage.setItem(CLE_THEME, theme); } catch { /* choix non gardé */ } changerDecor(ecran, fond, habiller); sonMot(`vers${theme}`); } }, '🎨 Apparence');
  const barre = h('div', { class: 'mj-barre' }, compte, h('div', { class: 'mj-outils' }, boutonTheme, boutonFin));
  const lampions = h('div', { class: 'mj-lampions' });
  const panneau = h('div', { class: 'mj-panneau' });
  const jardinier = jardiniers(joueurs.length, table.graine, table.avatars);
  const bocaux = joueurs.map((j, i) => {
    const points = h('b', {}), el = h('div', { class: 'mj-joueur', style: `--c:${couleurJoueur(i)}` }, h('div', { class: 'mj-bocal', html: bocal }), jardinier(i), h('p', { class: 'mj-nom' }, h('span', {}, deux ? j : 'Points'), h('i', {}, ' : '), points));
    return { el, points };
  });
  const ecran = h('div', { class: 'mj-ecran' }, fond, barre,
    h('div', { class: 'mj-guirlande', 'aria-hidden': 'true' }, h('div', { class: 'mj-fil', html: fil }), lampions), panneau,
    h('div', { class: ['mj-bocaux', joueurs.length > 2 && 'nombreux'], style: `--n:${joueurs.length}` }, bocaux.map(b => b.el)));
  const habiller = () => { ecran.classList.toggle('jour', theme === 'jour'); fond.innerHTML = theme === 'jour' ? fondJour : fondNuit; };
  habiller();
  vider(zone, h('div', { class: 'mj' }, ecran));

  function majDecor() {
    const qui = quiJoue();
    bocaux.forEach((b, i) => { b.points.textContent = scores[i]; remplir(b.el, scores[i]); b.el.classList.toggle('tour', deux && manches !== null && i === qui); b.el.style.setProperty('--vers', deux && manches !== null ? Math.sign(qui - i) : 0); });   // chacun regarde celui qui joue
    if (manches === null) return;
    const visibles = manchesVisibles(manches, k);
    if (lampions.children.length !== visibles.length) { vider(lampions, visibles.map(() => h('i', { html: lampion }))); lampions.style.setProperty('--n', visibles.length); accrocher([...lampions.children]); }
    visibles.forEach((m, i) => {
      const el = lampions.children[i], g = gagnants[m], milieu = (visibles.length - 1) / 2;
      el.style.setProperty('--y', (1 - ((i - milieu) / milieu) ** 2).toFixed(2));
      el.className = g >= 0 ? 'allume' : m === k ? 'ici' : '';
      if (g >= 0) el.style.setProperty('--c', couleurJoueur(g));
    });
  }

  // 1. Combien de manches ? (n'importe quel joueur peut choisir ; en ligne, le premier choix compte)
  function choisirManches() {
    compte.hidden = true;
    vider(panneau, h('h2', {}, 'Combien de manches ?'),
      h('p', {}, 'Une manche = une définition.', h('br'), 'En partie libre, vous jouez jusqu’à « Fin de partie ».'),
      h('div', { class: 'mj-choix' }, CHOIX_MANCHES.map(n => h('button', { type: 'button', class: 'mj-bouton', onclick: () => table.coup({ type: 'manches', nombre: n }) }, n ? `${n} manches` : 'Partie libre'))));
    majDecor();
  }

  // 2. Une définition.
  function poser(dejaEcrit = '') {
    if (manches && k >= manches) { terminer(); return; }
    const [mot, def] = carte(k), propre = sansIcone(mot), qui = quiJoue(), moi = table.peutJouer(qui);
    repondu = false;
    compte.hidden = boutonFin.hidden = false;
    compte.textContent = manches ? `Manche ${k + 1} / ${manches}` : `Manche ${k + 1} · partie libre`;
    const champ = h('input', { type: 'text', class: 'mj-champ', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Ta réponse', disabled: !moi });
    champ.value = dejaEcrit;
    const retour = h('p', { class: 'mj-retour', role: 'status', 'aria-live': 'polite' }, indice ? `💡 Le mot commence par « ${propre[0].toUpperCase()} ».` : '');
    const valider = () => { if (champ.value.trim() && !repondu) table.coup({ type: 'reponse', k, essai, texte: champ.value.trim() }); };
    const boutonValider = h('button', { type: 'button', class: 'mj-bouton mj-valider', disabled: !moi, onclick: valider }, 'Valider');
    const boutonIndice = essai === 0 && !indice ? h('button', { type: 'button', class: 'mj-bouton', disabled: !moi, onclick: () => table.coup({ type: 'indice', k }) }, '💡 Indice (1 point au lieu de 2)') : null;
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
    const suite = h('div', { class: 'mj-suite' }, boutonIndice);
    vider(panneau,
      essai ? h('p', { class: 'mj-chance' }, `🔁 Deuxième chance pour ${joueurs[qui]} : la moitié des points (1 point) !`) : null,
      deux ? h('p', { class: 'mj-qui' }, table.enLigne && !moi ? `${joueurs[qui]} écrit le mot…` : `À ${table.enLigne ? 'toi' : joueurs[qui]} d’écrire le mot`) : null,
      h('h3', {}, def), h('div', { class: 'mj-ligne' }, champ, boutonValider), retour, suite);
    vue = { champ, retour, suite, propre, boutonValider };
    majDecor();
    if (indice && essai === 0) indiceEclaire(retour); else nouvelleDefinition(panneau);
    marquerTour(zone, { joueurs, qui, table, pastilles: false, badgeDans: barre });
    if (moi) champ.focus({ preventScroll: true });
  }

  table.surCoup(c => {
    if (finie) return;
    if (c.type === 'fin') { terminer(); return; }
    if (c.type === 'manches') { if (manches === null) { manches = c.nombre; sonMot('manches'); poser(); } return; }
    if (c.k !== k || manches === null) return;
    if (c.type === 'indice' && essai === 0 && !indice && !repondu) { indice = true; sonMot('indice'); poser(table.peutJouer(quiJoue()) ? vue.champ.value : ''); return; }   // ce qui est déjà écrit reste
    if (c.type === 'reponse' && c.essai === essai && !repondu) {
      repondu = true;
      const qui = quiJoue(), { champ, retour, suite, propre, boutonValider } = vue;
      champ.value = c.texte; champ.disabled = true; boutonValider.hidden = true;
      const verdict = verifier(c.texte, propre, carte(k)[1]);
      juste = verdict !== null;
      champ.classList.add(juste ? 'juste' : 'faux');
      const boutonSuite = texte => suite.replaceChildren(h('button', { type: 'button', class: 'mj-bouton mj-valider', onclick: () => table.coup({ type: 'suivant', k, essai }) }, texte));
      if (juste) {
        const gain = essai || indice ? 1 : 2;
        const avant = scores[qui];
        scores[qui] += gain; gagnants[k] = qui;
        sonMot(`${theme}${gain}`);
        retour.textContent = verdict === 'famille' ? `Bravo ! « ${c.texte} » ou « ${propre} » : les deux sont justes (+${gain})` : `Bravo ! « ${propre} » (+${gain})`;
        boutonSuite('Suivant →');
        majDecor();
        motTrouve({ ecran, champ, joueur: bocaux[qui].el, lampion: lampions.querySelectorAll('i')[manchesVisibles(manches, k).indexOf(k)], avant, apres: scores[qui] });
      } else if (deux && essai === 0) {
        sonMot('passe');
        retour.textContent = `Ce n’est pas « ${c.texte} ». La définition passe à ${joueurs[(qui + 1) % joueurs.length]} !`;
        boutonSuite('Deuxième chance →');
      } else {
        sonMot('eteint');
        retour.textContent = `Raté : c’était « ${propre} ».`;
        boutonSuite('Suivant →');
      }
      return;
    }
    if (c.type === 'suivant' && c.essai === essai && repondu) {
      if (!juste && deux && essai === 0) { essai = 1; sonMot('suivant'); poser(); return; }
      joues++; k++; essai = 0; indice = false;
      if (!manches || k < manches) sonMot('suivant');          // la dernière manche : le son de fin de partie suffit
      poser();
    }
  });

  choisirManches();
}
