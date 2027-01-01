// La course du jardinier (multijoueur, de 1 à 8, sur le même écran ou chacun sur son ordinateur) : un jeu de plateau de 30 cases.
// Chacun son tour lance le dé (un dé en 3D qui roule, rapide) et répond à une question : bonne réponse = il avance du
// nombre du dé (le pion saute case par case), mauvaise = il reste sur place.
// Sur le plateau (demande d'Anthony, 23/11/2026) :
//   - des ÉCHELLES en bois : arrivé au pied, on monte ; des échelles CASSÉES (rouges) : arrivé en haut, on glisse en bas ;
//   - 🌱 coup de pouce (+2), 🐌 limace (−2) ;
//   - ⭐ case DÉFI : une question en plus, juste = +3 cases ;
//   - ⚠️ case PIÈGE : orage (passe ton prochain tour), trou de taupe (−3) ou hérisson (retour d'où tu venais) ;
//   - ❓ case SURPRISE : coup de vent sur les autres, rejouer, arrosoir magique (+3) ou échanger sa place.
// Le plateau est un jardin en terrasses, vu de biais (idée 337) : son dessin est dans course-decor.js, ses mouvements dans
// course-scene.js et course-effets.js (idée 341), ses sons dans course-sons.js (idée 340).
// Le premier au portail gagne ; sinon, après 10 tours, le plus avancé gagne. Score = la case atteinte (classement).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { titreQuestion } from '../contester.js';
import { marquerTour, COULEURS_JOUEURS } from './tour-joueur.js';
import { son } from './sons-jeux.js';
import { svgPion, svgLegende } from './course-decor.js';
import { creerScene, pause } from './course-scene.js';

const CASES = 30, TOURS_MAX = 10;
const MONTEES = { 3: 8, 10: 13, 16: 19, 22: 25 };       // pied de l'échelle → haut
const DESCENTES = { 14: 9, 20: 15, 26: 21 };            // haut de l'échelle cassée → bas
const SPECIALES = { 5: 'pouce', 18: 'pouce', 23: 'limace', 7: 'defi', 17: 'defi', 24: 'defi', 11: 'piege', 27: 'piege', 4: 'surprise', 12: 'surprise' };
const LEGENDE = [['montee', 'échelle : on monte'], ['descente', 'échelle cassée : on glisse'], ['pouce', '+2'], ['limace', '−2'], ['defi', 'défi'], ['piege', 'piège'], ['surprise', 'surprise']];
const COULEURS = COULEURS_JOUEURS;   // les couleurs des joueurs, les mêmes dans tous les jeux (jeux/tour-joueur.js)
const POINTS_DE = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const ORIENTATION = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };   // face → rotation du cube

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
  let qui = 0, tour = 1, q = 0;
  const prochaineQuestion = () => { if (q >= questions.length) { questions = table.melanger(questions); q = 0; } return questions[q++]; };

  const scene = creerScene({ cases: CASES, montees: MONTEES, descentes: DESCENTES, speciales: SPECIALES, couleurs: COULEURS, joueurs: joueurs.length, positions });
  // Le petit jardinier à côté du pseudo : à la couleur du joueur, ou le personnage créé par l'élève (idée 339) s'il en a un.
  const jardinier = i => h('span', { class: 'pion-dessin', 'aria-hidden': 'true', ...(table.avatars?.[i] ? {} : { html: svgPion(COULEURS[i % COULEURS.length]) }) }, table.avatars?.[i] && h('img', { src: table.avatars[i], alt: '' }));
  const legende = () => h('div', { class: 'legende-course' }, joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi', joueurs.length > 1 && 'pastille-joueur', joueurs.length > 1 && 'sans-point', joueurs.length > 1 && i === qui && 'tour'], style: `--couleur-joueur:${COULEURS[i]}` },
    jardinier(i), `${j} : case ${positions[i]}${passeTour[i] ? ' ⛈️' : ''}`)));

  // L'écran est construit une seule fois ; à chaque tour, seuls le numéro du tour, les pastilles et la zone d'action changent.
  const numeroTour = h('span', { class: 'message' }), pastilles = h('div'), action = h('div', { class: 'course-action' });
  vider(zone, h('div', { class: 'statut-jeu' }, numeroTour), pastilles, h('div', { class: 'carte course' }, h('div', { class: 'course-haut' }, scene.el, action)),
    h('ul', { class: 'legende-cases petit' }, LEGENDE.map(([nom, texte]) => h('li', {}, h('span', { html: svgLegende(nom) }), texte))));
  function ecrirePositions() {
    vider(pastilles, legende());
    scene.decrire(`Plateau de la course. ${joueurs.map((j, i) => `${j} : case ${positions[i]}`).join(', ')}.`);
  }
  const marcher = async cible => { await scene.marcher(qui, cible); ecrirePositions(); };
  const parEchelle = async cible => { await scene.parEchelle(qui, cible); ecrirePositions(); };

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
    const monTour = table.peutJouer(qui);
    numeroTour.textContent = `Tour ${tour} / ${TOURS_MAX}`;
    ecrirePositions(); scene.tour(qui);
    marquerTour(zone, { joueurs, qui, table, couleurs: COULEURS, pastilles: false });
    if (passe) {
      vider(action, h('p', { class: 'a-qui' }, passe), h('button', { type: 'button', class: 'bouton principal', disabled: !monTour, onclick: () => { son('clic'); jouerCoup('suite'); } }, 'Joueur suivant →'));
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
        if (!o.bonne) scene.decu();
        await reponse(o.bonne);
      });
    }
    const terminer = async (texte, rejouer = false) => {
      const gagne = positions[qui] >= CASES - 1;
      if (gagne) await scene.portail(); else scene.attendre();
      action.append(h('p', { class: 'retour-question' }, gagne ? `🎉 ${joueurs[qui]} arrive au portail et gagne !` : texte),
        h('button', { type: 'button', class: 'bouton principal', disabled: !monTour, onclick: () => { if (!gagne) son('clic'); jouerCoup('suite'); } }, gagne ? 'Voir le résultat' : rejouer ? '🔁 Rejouer' : 'Joueur suivant →'));
      attendre('suite', () => (gagne ? finPartie() : suivantJoueur(rejouer)));
    };

    function poser(valeur) {
      poserQuestion(`${joueurs[qui]} a fait ${valeur}`, async bonne => {
        if (!bonne) { terminer(`Raté… ${joueurs[qui]} reste sur place.`); return; }
        const depart = positions[qui];
        await marcher(positions[qui] + valeur);
        await arrivee(depart, `Bonne réponse ! ${joueurs[qui]} avance de ${valeur}.`);
      });
    }

    // Ce qui arrive sur la case d'arrivée (une seule fois : pas d'enchaînement sans fin).
    async function arrivee(depart, texte) {
      const k = positions[qui], moi = joueurs[qui];
      if (k < CASES - 1) scene.attendre();
      if (SPECIALES[k]) await pause(200);                       // le son de la bonne réponse se termine avant celui de la case
      if (MONTEES[k]) { await pause(200); await parEchelle(MONTEES[k]); return terminer(`${texte} 🪜 Une échelle : ${moi} monte à la case ${MONTEES[k]} !`); }
      if (DESCENTES[k]) { await pause(200); await parEchelle(DESCENTES[k]); return terminer(`${texte} 💥 L’échelle est cassée : ${moi} glisse à la case ${DESCENTES[k]}.`); }
      const sp = SPECIALES[k];
      if (sp === 'pouce') { await scene.reaction('pousse'); await marcher(k + 2); return terminer(`${texte} 🌱 Coup de pouce : +2 !`); }
      if (sp === 'limace') { await scene.reaction('limace'); await marcher(k - 2); return terminer(`${texte} 🐌 Une limace : −2…`); }
      if (sp === 'defi') {
        scene.reaction('defi');
        return poserQuestion(`⭐ Défi pour ${moi} : réponds juste et avance de 3 !`, async juste => {
          if (juste) { await marcher(positions[qui] + 3); terminer(`⭐ Défi réussi : ${moi} avance de 3 !`); } else terminer('⭐ Défi raté : pas de bonus cette fois.');
        });
      }
      if (sp === 'piege') {
        const piege = Math.floor(table.hasard() * 3);
        await scene.reaction(['orage', 'taupe', 'herisson'][piege]);
        if (piege === 0) { passeTour[qui] = true; ecrirePositions(); return terminer(`${texte} ⚠️ Un orage éclate : ${moi} passera son prochain tour.`); }
        if (piege === 1) { await marcher(k - 3); return terminer(`${texte} ⚠️ Un trou de taupe : ${moi} recule de 3.`); }
        await marcher(depart); return terminer(`${texte} ⚠️ Un hérisson bloque le chemin : ${moi} retourne d’où il venait.`);
      }
      if (sp === 'surprise') {
        const devant = positions.map((p, i) => ({ p, i })).filter(x => x.i !== qui && x.p > k).sort((a, b) => a.p - b.p)[0];
        const choix = [0, 1, 2]; if (devant) choix.push(3);
        const s = choix[Math.floor(table.hasard() * choix.length)];
        if (s === 0) { await scene.vent(() => { for (let i = 0; i < joueurs.length; i++) if (i !== qui) positions[i] = Math.max(0, positions[i] - 1); }); ecrirePositions(); return terminer(`${texte} ❓ Coup de vent : tous les autres reculent d’une case !`); }
        if (s === 1) { await scene.reaction('rejouer'); return terminer(`${texte} ❓ Surprise : ${moi} rejoue tout de suite !`, true); }
        if (s === 2) { await scene.reaction('arrosoir'); await marcher(k + 3); return terminer(`${texte} ❓ Arrosoir magique : +3 !`); }
        await scene.echanger(qui, devant.i); ecrirePositions();
        return terminer(`${texte} ❓ Échange : ${moi} prend la place de ${joueurs[devant.i]} !`);
      }
      terminer(texte);
    }
  }
  jouerTour();
}
