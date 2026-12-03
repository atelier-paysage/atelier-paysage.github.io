// « La haie avant l'orage » : un jeu COOPÉRATIF (toute l'équipe contre le jeu), de 1 à 8 joueurs.
// Chacun son tour répond à une question du cours choisi : bonne réponse = un arbuste est planté dans la haie ;
// mauvaise réponse = le nuage d'orage avance d'un cran (la bonne réponse s'affiche toujours, pour apprendre).
// L'équipe gagne si la haie a ses 10 arbustes avant que l'orage arrive (5 erreurs).
// Personne n'est éliminé, personne n'est montré du doigt : on gagne ou on perd ensemble.
// Table de jeu (27/11/2026) : même ordinateur, ou chacun sur le sien (coups { type: 'reponse', num, i } et
// { type: 'suivant', num } ; mêmes questions partout grâce à la graine).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';

const ARBUSTES = 10, ORAGE = 5;

function dessinHaie(plantes, orage) {
  let s = `<rect x="0" y="0" width="400" height="140" fill="${orage >= 3 ? '#9aa6ad' : '#cfe6f2'}"/>`;
  // le nuage d'orage qui avance de la gauche
  const nx = 20 + (orage / ORAGE) * 300;
  s += `<g transform="translate(${nx} 10)" opacity="${0.4 + orage * 0.12}"><ellipse cx="0" cy="18" rx="34" ry="15" fill="#5f6b74"/><ellipse cx="24" cy="12" rx="26" ry="14" fill="#6f7b84"/><ellipse cx="-22" cy="14" rx="20" ry="11" fill="#6f7b84"/>${orage >= 2 ? '<path d="M6 30 L-2 46 L6 46 L0 60" stroke="#ffe36b" stroke-width="3" fill="none"/>' : ''}</g>`;
  s += '<rect x="0" y="108" width="400" height="32" fill="#8cc06a"/><rect x="0" y="104" width="400" height="6" fill="#7a5a3a" opacity=".5"/>';
  for (let i = 0; i < ARBUSTES; i++) {
    const x = 26 + i * 38;
    s += i < plantes
      ? `<g transform="translate(${x} 104)"><rect x="-2" y="-8" width="4" height="10" fill="#6b4a2b"/><circle cx="-8" cy="-16" r="11" fill="#4f8f3c"/><circle cx="7" cy="-18" r="12" fill="#5fa548"/><circle cx="0" cy="-27" r="11" fill="#6bb04f"/></g>`
      : `<circle cx="${x}" cy="104" r="4" fill="#6b4a2b" opacity=".5"/>`;
  }
  return `<svg class="dessin-haie" viewBox="0 0 400 140" role="img" aria-label="La haie : ${plantes} arbustes sur ${ARBUSTES}, orage ${orage} sur ${ORAGE}">${s}</svg>`;
}

export function jouer(zone, { paquet, joueurs, fin, table = creerTable({ joueurs }) }) {
  let questions = table.melanger(paquet.questions);
  if (questions.length < 3) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de questions dans ce classement.')); return; }
  const bonnes = joueurs.map(() => 0);
  let plantes = 0, orage = 0, qui = 0, q = 0, num = 0, courant = null;

  function tour() {
    if (plantes >= ARBUSTES || orage >= ORAGE) { fin(bonnes, { gagne: plantes >= ARBUSTES, detail: `${plantes} arbuste${plantes > 1 ? 's' : ''} planté${plantes > 1 ? 's' : ''}` }); return; }
    if (q >= questions.length) { questions = table.melanger(questions); q = 0; }
    const qu = questions[q++];
    const ordre = table.melanger(qu.choix.map((texte, i) => ({ texte, bonne: i === qu.bonne })));
    const retour = h('div', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });
    const aMoi = table.peutJouer(qui);
    let repondu = false;
    const repondre = o => {
      if (repondu) return;
      repondu = true;
      boutons.forEach((b, i) => { b.disabled = true; if (ordre[i].bonne) b.classList.add('bonne'); });
      if (o.bonne) { plantes++; bonnes[qui]++; } else { orage++; boutons[ordre.indexOf(o)].classList.add('fausse'); }
      zone.querySelector('.cadre-haie').innerHTML = dessinHaie(plantes, orage);
      vider(retour, h('p', {}, o.bonne ? '🌱 Bien joué ! Un arbuste de plus dans la haie.' : `⛈️ L’orage avance… La bonne réponse : « ${qu.choix[qu.bonne]} ».`),
        h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'suivant', num }) }, 'Question suivante →'));
    };
    const boutons = ordre.map((o, i) => h('button', { type: 'button', class: 'reponse-duel', disabled: !aMoi, onclick: () => { if (!repondu) table.coup({ type: 'reponse', num, i }); } }, o.texte));
    courant = { repondre: i => repondre(ordre[i]), repondu: () => repondu };
    vider(zone,
      h('div', { class: 'statut-jeu' }, h('span', { class: 'joueur a-toi' }, `🌳 ${plantes} / ${ARBUSTES}`), h('span', { class: 'joueur' }, `⛈️ ${orage} / ${ORAGE}`)),
      h('div', { class: 'carte haie' },
        h('div', { class: 'cadre-haie', html: dessinHaie(plantes, orage) }),
        joueurs.length > 1 ? h('p', { class: 'a-qui' }, table.enLigne ? (aMoi ? 'À toi de répondre (pour l’équipe)' : `${joueurs[qui]} répond pour l’équipe…`) : `À ${joueurs[qui]} de répondre (pour l’équipe)`) : null,
        h('h3', {}, qu.question), h('div', { class: 'reponses-duel' }, boutons), retour));
  }
  table.surCoup(c => {
    if (!courant || c.num !== num) return;
    if (c.type === 'reponse') courant.repondre(c.i);
    else if (c.type === 'suivant' && courant.repondu()) { courant = null; num++; qui = (qui + 1) % joueurs.length; tour(); }
  });
  tour();
}
