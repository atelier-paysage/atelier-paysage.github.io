// « La haie avant l'orage » : un jeu COOPÉRATIF (toute l'équipe contre le jeu), de 1 à 8 joueurs.
// Chacun son tour répond à une question du cours choisi : bonne réponse = un arbuste est planté dans la haie ;
// mauvaise réponse = le nuage d'orage avance d'un cran (la bonne réponse s'affiche toujours, pour apprendre).
// L'équipe gagne si la haie a ses 10 arbustes avant que l'orage arrive (5 erreurs).
// Personne n'est éliminé, personne n'est montré du doigt : on gagne ou on perd ensemble.
// Le refuge des petites bêtes (idée 337, 01/01/2027) : chaque arbuste planté met une bête à l'abri, le baromètre suit l'orage.
// Dessins : haie-decor.js ; styles : css/haie.css.
// Table de jeu (27/11/2026) : même ordinateur, ou chacun sur le sien (coups { type: 'reponse', num, i } et
// { type: 'suivant', num } ; mêmes questions partout grâce à la graine).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { titreQuestion } from '../contester.js';
import { marquerTour, couleurJoueur } from './tour-joueur.js';
import { son } from './sons-jeux.js';
import { dessinRefuge, majRefuge, BETES } from './haie-decor.js';
import { bruitHaie } from './haie-sons.js';
import { personnages } from './personnages.js';

const ARBUSTES = 10, ORAGE_MOYEN = 5;   // ORAGE : erreurs permises, selon le niveau choisi (jeux/objectifs.js, idée 190)

// Une jauge : le nom, le compte, et une case par arbuste ou par erreur permise.
const jauge = (classe, nom) => h('div', { class: ['haie-jauge', classe] }, h('b', {}, nom, h('strong', {})), h('i', { 'aria-hidden': 'true' }));
function remplir(el, n, total) {
  el.querySelector('strong').textContent = `${n} / ${total}`;
  vider(el.querySelector('i'), Array.from({ length: total }, (_, k) => h('u', { class: k < n ? 'oui' : '' })));
}

export function jouer(zone, { paquet, joueurs, fin, orage: ORAGE = ORAGE_MOYEN, table = creerTable({ joueurs }) }) {
  let questions = table.melanger(paquet.questions);
  if (questions.length < 3) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de questions dans ce classement.')); return; }
  const bonnes = joueurs.map(() => 0);
  let plantes = 0, orage = 0, qui = 0, q = 0, num = 0, courant = null;
  // reponses : chaque question posée, qui y a répondu et si c'était juste (questions ratées revues, idée 192).
  const resultats = [];
  const personnage = personnages(joueurs.length, table.graine, table.avatars);   // le petit jardinier de chaque joueur (idée 340)
  // Un son un peu plus tard, calé sur ce qu'on voit ; annulé si l'élève passe à la suite avant.
  let attentes = [];
  const plusTard = (ms, f) => attentes.push(setTimeout(() => { if (zone.isConnected && zone.contains(cadre)) f(); }, ms));

  // L'écran : construit une seule fois ; à chaque tour, seuls la question et les réponses changent (le décor continue de vivre).
  const jArbustes = jauge('arbustes', 'Arbustes'), jOrage = jauge('orage', 'Orage');
  const compter = () => { remplir(jArbustes, plantes, ARBUSTES); remplir(jOrage, orage, ORAGE); };
  compter();
  const statut = h('div', { class: 'statut-jeu' }), question = h('div', { class: 'haie-question' }), reponses = h('div', { class: 'reponses-duel' });
  const retour = h('div', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });
  const cadre = h('div', { class: 'cadre-haie', html: dessinRefuge(plantes, orage, ORAGE) });
  vider(zone, statut, h('div', { class: 'haie-refuge' }, question, cadre, h('div', { class: 'haie-jauges' }, jArbustes, jOrage), reponses, retour));

  function tour() {
    if (plantes >= ARBUSTES || orage >= ORAGE) { fin(bonnes, { gagne: plantes >= ARBUSTES, reponses: resultats, detail: `${plantes} arbuste${plantes > 1 ? 's' : ''} planté${plantes > 1 ? 's' : ''}` }); return; }
    if (q >= questions.length) { questions = table.melanger(questions); q = 0; }
    const qu = questions[q++];
    const ordre = table.melanger(qu.choix.map((texte, i) => ({ texte, bonne: i === qu.bonne })));
    const aMoi = table.peutJouer(qui);
    let repondu = false;
    const repondre = o => {
      if (repondu) return;
      repondu = true;
      boutons.forEach((b, i) => { b.disabled = true; if (ordre[i].bonne) b.classList.add('bonne'); });
      resultats.push({ qui, q: qu, juste: !!o.bonne });
      son('choix');
      plusTard(200, () => son(o.bonne ? 'juste' : 'faux'));
      if (o.bonne) { plantes++; bonnes[qui]++; } else { orage++; boutons[ordre.indexOf(o)].classList.add('fausse'); }
      bruitHaie(o.bonne ? 'pousse' : orage >= ORAGE ? 'orage' : 'vent', plantes - 1);
      if (plantes >= ARBUSTES) plusTard(2700, () => bruitHaie('fete'));   // toutes les bêtes sautent de joie
      majRefuge(cadre.querySelector('.scene-haie'), plantes, orage, ORAGE);
      compter();
      const fini = plantes >= ARBUSTES || orage >= ORAGE;
      vider(retour, h('p', {}, o.bonne ? `🌱 Bien joué ! ${plantes >= ARBUSTES ? 'Tout le monde est à l’abri.' : `${BETES[plantes - 1]} est à l’abri.`}` : `⛈️ ${orage >= ORAGE ? 'L’orage est arrivé.' : 'L’orage avance…'} La bonne réponse : « ${qu.choix[qu.bonne]} ».`),
        h('button', { type: 'button', class: 'bouton principal', onclick: () => { if (!fini && (joueurs.length < 2 || table.enLigne)) son('clic'); table.coup({ type: 'suivant', num }); } }, fini ? 'Voir le résultat →' : 'Question suivante →'));
    };
    const boutons = ordre.map((o, i) => h('button', { type: 'button', class: 'reponse-duel', disabled: !aMoi, onclick: () => { if (!repondu) table.coup({ type: 'reponse', num, i }); } }, o.texte));
    courant = { repondre: i => repondre(ordre[i]), repondu: () => repondu };
    vider(statut, joueurs.map((j, i) => h('span', { class: ['joueur', 'pastille-joueur', 'sans-point', joueurs.length > 1 && i === qui && 'tour'], style: `--couleur-joueur:${couleurJoueur(i)}` }, personnage(i), j)));
    vider(question, joueurs.length > 1 ? h('p', { class: 'a-qui' }, table.enLigne ? (aMoi ? 'À toi de répondre (pour l’équipe)' : `${joueurs[qui]} répond pour l’équipe…`) : `À ${joueurs[qui]} de répondre (pour l’équipe)`) : null,
      titreQuestion(qu, { lieu: 'haie' }));
    vider(reponses, boutons);
    vider(retour);
    marquerTour(zone, { joueurs, qui, table, equipe: true, pastilles: false });
  }
  table.surCoup(c => {
    if (!courant || c.num !== num) return;
    if (c.type === 'reponse') courant.repondre(c.i);
    else if (c.type === 'suivant' && courant.repondu()) { attentes.forEach(clearTimeout); attentes = []; courant = null; num++; qui = (qui + 1) % joueurs.length; tour(); }
  });
  tour();
}
