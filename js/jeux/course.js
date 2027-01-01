// La course du jardinier (multijoueur, de 1 à 8, sur le même écran ou chacun sur son ordinateur) : un jeu de plateau de 30 cases.
// Chacun son tour lance le dé (un dé en 3D qui roule, rapide) et répond à une question : bonne réponse = il avance du
// nombre du dé (le pion saute case par case), mauvaise = il reste sur place.
// Sur le plateau (demande d'Anthony, 23/11/2026) :
//   - des ÉCHELLES en bois : arrivé au pied, on monte ; des échelles CASSÉES (rouges) : arrivé en haut, on glisse en bas ;
//   - 🌱 coup de pouce (+2), 🐌 limace (−2) ;
//   - ⭐ case DÉFI : une question en plus, juste = +3 cases ;
//   - ⚠️ case PIÈGE : orage (passe ton prochain tour), trou de taupe (−3) ou hérisson (retour d'où tu venais) ;
//   - ❓ case SURPRISE : coup de vent sur les autres, rejouer, arrosoir magique (+3) ou échanger sa place.
// Le premier au portail gagne ; sinon, après 10 tours, le plus avancé gagne. Score = la case atteinte (classement).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { titreQuestion } from '../contester.js';
import { marquerTour, COULEURS_JOUEURS } from './tour-joueur.js';
import { son } from './sons-jeux.js';

const CASES = 30, PAR_RANG = 6, TOURS_MAX = 10;
const MONTEES = { 3: 8, 10: 13, 16: 19, 22: 25 };       // pied de l'échelle → haut
const DESCENTES = { 14: 9, 20: 15, 26: 21 };            // haut de l'échelle cassée → bas
const SPECIALES = { 5: 'pouce', 18: 'pouce', 23: 'limace', 7: 'defi', 17: 'defi', 24: 'defi', 11: 'piege', 27: 'piege', 4: 'surprise', 12: 'surprise' };
const ICONES = { pouce: '🌱', limace: '🐌', defi: '⭐', piege: '⚠️', surprise: '❓' };
const FONDS = { pouce: '#cfe8b8', limace: '#f3d9c8', defi: '#fff0b3', piege: '#f6c9c0', surprise: '#dcd3f2' };
const COULEURS = COULEURS_JOUEURS;   // les couleurs des joueurs, les mêmes dans tous les jeux (jeux/tour-joueur.js)
const POINTS_DE = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const ORIENTATION = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };   // face → rotation du cube
const pause = ms => new Promise(r => setTimeout(r, ms));

// Le dé en 3D (6 faces en CSS) : il tourne quelques fois et s'arrête sur la bonne face, en 0,7 seconde.
function creerDe() {
  const cube = h('div', { class: 'cube-de' }, [1, 2, 3, 4, 5, 6].map(v => h('div', { class: `face-de f${v}` },
    POINTS_DE[v].map(p => h('span', { class: 'point-de', style: `grid-area:${Math.ceil(p / 3)}/${((p - 1) % 3) + 1}` })))));
  const boite = h('div', { class: 'de-3d', 'aria-hidden': 'true' }, cube);
  let tours = 0;
  boite.lancer = async valeur => {
    tours += 2;
    son('de');
    const [x, y] = ORIENTATION[valeur];
    boite.classList.remove('roule'); void boite.offsetWidth; boite.classList.add('roule');
    cube.style.transform = `rotateX(${360 * tours + x}deg) rotateY(${360 * tours + y}deg)`;
    await pause(750);
  };
  return boite;
}

export function jouer(zone, { paquet, joueurs, fin, table = creerTable({ joueurs }) }) {
  let questions = table.melanger(paquet.questions);
  if (!questions.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de questions dans ce classement.')); return; }
  const positions = joueurs.map(() => 0), passeTour = joueurs.map(() => false);
  let qui = 0, tour = 1, q = 0, bouge = -1;
  const prochaineQuestion = () => { if (q >= questions.length) { questions = table.melanger(questions); q = 0; } return questions[q++]; };

  // Le plateau : un chemin en serpentin (6 cases par rangée), les échelles par-dessus, puis les pions.
  const coord = k => { const r = Math.floor(k / PAR_RANG), c = k % PAR_RANG; return [32 + (r % 2 ? PAR_RANG - 1 - c : c) * 59, 30 + r * 56]; };
  function echelle(a, b, cassee) {
    const D = cassee ? -15 : 15;                                         // décalée sur le côté : le numéro de la case reste lisible
    const [x1, y1] = coord(a).map((v, i) => (i ? v : v + D)), [x2, y2] = coord(b).map((v, i) => (i ? v : v + D)), dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l * 6, ny = dx / l * 6;
    const bois = cassee ? '#c0492f' : '#a0703c';
    let s = `<g class="echelle${cassee ? ' cassee' : ''}" opacity=".92">`;
    s += `<line x1="${x1 + nx}" y1="${y1 + ny}" x2="${x2 + nx}" y2="${y2 + ny}" stroke="${bois}" stroke-width="3.2" stroke-linecap="round"/>`;
    s += `<line x1="${x1 - nx}" y1="${y1 - ny}" x2="${x2 - nx}" y2="${y2 - ny}" stroke="${bois}" stroke-width="3.2" stroke-linecap="round"/>`;
    const n = Math.max(3, Math.round(l / 11));
    for (let i = 1; i < n; i++) {
      if (cassee && i === Math.floor(n / 2)) continue;                     // un barreau manque : elle est cassée
      const t = i / n, cx = x1 + dx * t, cy = y1 + dy * t;
      s += `<line x1="${cx + nx}" y1="${cy + ny}" x2="${cx - nx}" y2="${cy - ny}" stroke="${bois}" stroke-width="2.4"/>`;
    }
    return s + '</g>';
  }
  function plateau() {
    let s = '';
    for (let k = 1; k < CASES; k++) { const [px, py] = coord(k - 1), [x, y] = coord(k); s += `<line x1="${px}" y1="${py}" x2="${x}" y2="${y}" stroke="#d8c49a" stroke-width="14" stroke-linecap="round"/>`; }
    for (let k = 0; k < CASES; k++) {
      const [x, y] = coord(k), sp = SPECIALES[k], fin = k === CASES - 1;
      const fond = k === 0 ? '#e9f2dc' : fin ? '#f6d04a' : sp ? FONDS[sp] : MONTEES[k] ? '#e6d3b3' : DESCENTES[k] ? '#f1d0c6' : '#fffdf6';
      const texte = k === 0 ? '🏡' : fin ? '🚪' : sp ? ICONES[sp] : k;
      s += `<circle cx="${x}" cy="${y}" r="19" fill="${fond}" stroke="#a8916a" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${typeof texte === 'number' ? 11 : 15}" fill="#5a4a30">${texte}</text>`;
    }
    for (const [a, b] of Object.entries(MONTEES)) s += echelle(Number(a), b, false);
    for (const [a, b] of Object.entries(DESCENTES)) s += echelle(Number(a), b, true);
    positions.forEach((p, i) => {
      const [x, y] = coord(p), ang = (i / joueurs.length) * Math.PI * 2, r = joueurs.length > 1 ? 10 : 0;
      s += `<circle class="${i === bouge ? 'pion-saute' : ''}" cx="${(x + Math.cos(ang) * r).toFixed(0)}" cy="${(y + Math.sin(ang) * r).toFixed(0)}" r="7" fill="${COULEURS[i]}" stroke="#fff" stroke-width="2"/>`;
    });
    return `<svg class="plateau-course" viewBox="0 0 360 282" role="img" aria-label="Plateau de la course">${s}</svg>`;
  }
  const redessiner = () => { const c = zone.querySelector('.cadre-plateau'); if (c) c.innerHTML = plateau(); const l = zone.querySelector('.legende-course'); if (l) l.replaceWith(legende()); };
  const legende = () => h('div', { class: 'legende-course' }, joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi', joueurs.length > 1 && 'pastille-joueur', joueurs.length > 1 && 'sans-point', joueurs.length > 1 && i === qui && 'tour'], style: `--couleur-joueur:${COULEURS[i]}` },
    h('span', { class: 'pion', style: `background:${COULEURS[i]}` }), `${j} : case ${positions[i]}${passeTour[i] ? ' ⛈️' : ''}`)));

  // Le pion avance (ou recule) case par case, vite.
  async function deplacer(i, cible) {
    cible = Math.max(0, Math.min(CASES - 1, cible));
    bouge = i;
    while (positions[i] !== cible) { positions[i] += positions[i] < cible ? 1 : -1; son('pas'); redessiner(); await pause(110); }
    bouge = -1; redessiner();
  }

  // Table de jeu (27/11/2026) : chaque action est un coup (dé, réponse, suite), traité dans l'ordre, un à la fois
  // (les animations finissent avant le coup suivant). « pas » numérote les actions : un coup en retard est ignoré.
  // Le hasard des cases (piège, surprise) vient de la graine commune : le même sur tous les ordinateurs.
  let pas = 0, attendu = null, file = Promise.resolve(), finie = false;
  const attendre = (type, faire) => { attendu = { type, faire }; };
  const jouerCoup = (type, extra = {}) => { if (!finie && attendu?.type === type && table.peutJouer(qui)) table.coup({ type, pas, ...extra }); };
  table.surCoup(c => {
    file = file.then(async () => {
      if (finie || !attendu || c.type !== attendu.type || c.pas !== pas) return;
      const { faire } = attendu;
      attendu = null; pas++;
      await faire(c);
    }).catch(e => console.error(e));
  });
  const aQui = () => (table.enLigne ? (table.peutJouer(qui) ? 'À toi de jouer' : `${joueurs[qui]} joue…`) : `À ${joueurs[qui]} de jouer`);

  // reponses : chaque question posée, qui y a répondu et si c'était juste (questions ratées revues, idée 192).
  const resultats = [];
  function finPartie() { if (finie) return; finie = true; fin(positions.slice(), { reponses: resultats }); }
  function suivantJoueur(rejouer = false) {
    if (!rejouer) { qui = (qui + 1) % joueurs.length; if (qui === 0) tour++; }
    if (tour > TOURS_MAX) { finPartie(); return; }
    if (passeTour[qui]) {                                   // l'orage : ce joueur passe son tour
      passeTour[qui] = false;
      jouerTour(`⛈️ ${joueurs[qui]} passe son tour (l’orage).`); return;
    }
    jouerTour();
  }

  function jouerTour(passe = null) {
    const de = creerDe();
    const action = h('div', { class: 'course-action' });
    const monTour = table.peutJouer(qui);
    vider(zone, h('div', { class: 'statut-jeu' }, h('span', { class: 'message' }, `Tour ${tour} / ${TOURS_MAX}`)), legende(),
      h('div', { class: 'carte course' }, h('div', { class: 'course-haut' }, h('div', { class: 'cadre-plateau', html: plateau() }), action)),
      h('p', { class: 'legende-cases doux petit' }, '🪜 échelle : on monte · échelle rouge cassée : on glisse · 🌱 +2 · 🐌 −2 · ⭐ défi · ⚠️ piège · ❓ surprise'));
    marquerTour(zone, { joueurs, qui, table, couleurs: COULEURS, pastilles: false });
    if (passe) {
      vider(action, h('p', { class: 'a-qui' }, passe), h('button', { type: 'button', class: 'bouton principal', disabled: !monTour, onclick: () => jouerCoup('suite') }, 'Joueur suivant →'));
      attendre('suite', () => suivantJoueur());
      return;
    }
    const lancer = h('button', { type: 'button', class: 'bouton principal', disabled: !monTour, onclick: () => { lancer.disabled = true; jouerCoup('de', { valeur: 1 + Math.floor(Math.random() * 6) }); } }, '🎲 Lancer le dé');
    vider(action, h('div', { class: 'ligne-de' }, h('div', { class: 'zone-de' }, de), h('div', {}, h('p', { class: 'a-qui' }, aQui()), lancer)));
    attendre('de', async c => {
      lancer.disabled = true;
      const valeur = Math.min(6, Math.max(1, Math.round(Number(c.valeur)) || 1));
      await de.lancer(valeur);
      poser(valeur);
    });

    function poserQuestion(titre, reponse) {
      const qu = prochaineQuestion();
      const ordre = table.melanger(qu.choix.map((texte, i) => ({ texte, bonne: i === qu.bonne })));
      const boutons = ordre.map((o, i) => h('button', { type: 'button', class: 'reponse-duel', disabled: !monTour, onclick: () => jouerCoup('reponse', { i }) }, o.texte));
      vider(action, h('div', { class: 'ligne-de petite' }, h('div', { class: 'zone-de' }, de), h('p', { class: 'a-qui' }, titre)), titreQuestion(qu, { lieu: 'course' }), h('div', { class: 'reponses-duel' }, boutons));
      attendre('reponse', async c => {
        const o = ordre[c.i];
        if (!o) return;
        boutons.forEach(b => { b.disabled = true; });
        ordre.forEach((x, i) => { if (x.bonne) boutons[i].classList.add('bonne'); });
        if (!o.bonne) boutons[c.i].classList.add('fausse');
        resultats.push({ qui, q: qu, juste: !!o.bonne });
        son(o.bonne ? 'juste' : 'faux');
        await reponse(o.bonne);
      });
    }
    const terminer = (texte, rejouer = false) => {
      const gagne = positions[qui] >= CASES - 1;
      action.append(h('p', { class: 'retour-question' }, gagne ? `🎉 ${joueurs[qui]} arrive au portail et gagne !` : texte),
        h('button', { type: 'button', class: 'bouton principal', disabled: !monTour, onclick: () => jouerCoup('suite') }, gagne ? 'Voir le résultat' : rejouer ? '🔁 Rejouer' : 'Joueur suivant →'));
      attendre('suite', () => (gagne ? finPartie() : suivantJoueur(rejouer)));
    };

    function poser(valeur) {
      poserQuestion(`${joueurs[qui]} a fait ${valeur}`, async bonne => {
        if (!bonne) { terminer(`Raté… ${joueurs[qui]} reste sur place.`); return; }
        const depart = positions[qui];
        await deplacer(qui, positions[qui] + valeur);
        await arrivee(depart, `Bonne réponse ! ${joueurs[qui]} avance de ${valeur}.`);
      });
    }

    // Ce qui arrive sur la case d'arrivée (une seule fois : pas d'enchaînement sans fin).
    async function arrivee(depart, texte) {
      const k = positions[qui], moi = joueurs[qui];
      if (MONTEES[k]) { await pause(250); await deplacer(qui, MONTEES[k]); return terminer(`${texte} 🪜 Une échelle : ${moi} monte à la case ${MONTEES[k]} !`); }
      if (DESCENTES[k]) { await pause(250); await deplacer(qui, DESCENTES[k]); return terminer(`${texte} 💥 L’échelle est cassée : ${moi} glisse à la case ${DESCENTES[k]}.`); }
      const sp = SPECIALES[k];
      if (sp === 'pouce') { await pause(250); await deplacer(qui, k + 2); return terminer(`${texte} 🌱 Coup de pouce : +2 !`); }
      if (sp === 'limace') { await pause(250); await deplacer(qui, k - 2); return terminer(`${texte} 🐌 Une limace : −2…`); }
      if (sp === 'defi') {
        return poserQuestion(`⭐ Défi pour ${moi} : réponds juste et avance de 3 !`, async juste => {
          if (juste) { await deplacer(qui, positions[qui] + 3); terminer(`⭐ Défi réussi : ${moi} avance de 3 !`); } else terminer('⭐ Défi raté : pas de bonus cette fois.');
        });
      }
      if (sp === 'piege') {
        const piege = Math.floor(table.hasard() * 3);
        await pause(250);
        if (piege === 0) { passeTour[qui] = true; redessiner(); return terminer(`${texte} ⚠️ Un orage éclate : ${moi} passera son prochain tour.`); }
        if (piege === 1) { await deplacer(qui, k - 3); return terminer(`${texte} ⚠️ Un trou de taupe : ${moi} recule de 3.`); }
        await deplacer(qui, depart); return terminer(`${texte} ⚠️ Un hérisson bloque le chemin : ${moi} retourne d’où il venait.`);
      }
      if (sp === 'surprise') {
        const devant = positions.map((p, i) => ({ p, i })).filter(x => x.i !== qui && x.p > k).sort((a, b) => a.p - b.p)[0];
        const choix = [0, 1, 2]; if (devant) choix.push(3);
        const s = choix[Math.floor(table.hasard() * choix.length)];
        await pause(250);
        if (s === 0) { for (let i = 0; i < joueurs.length; i++) if (i !== qui) positions[i] = Math.max(0, positions[i] - 1); redessiner(); return terminer(`${texte} ❓ Coup de vent : tous les autres reculent d’une case !`); }
        if (s === 1) return terminer(`${texte} ❓ Surprise : ${moi} rejoue tout de suite !`, true);
        if (s === 2) { await deplacer(qui, k + 3); return terminer(`${texte} ❓ Arrosoir magique : +3 !`); }
        positions[devant.i] = k; positions[qui] = devant.p; redessiner();
        return terminer(`${texte} ❓ Échange : ${moi} prend la place de ${joueurs[devant.i]} !`);
      }
      terminer(texte);
    }
  }
  jouerTour();
}
