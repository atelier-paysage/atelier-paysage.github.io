// Le duel de questions : « Le grand décor » en aplats du site (idées 336 et 337, choix d'Anthony du 01/01/2027).
// Deux animaux face à face : une bonne réponse, et l'animal du joueur tire ou pousse doucement l'autre. Pas de guerre :
// à la fin, le perdant s'en va tranquillement. La bataille (écureuils, grenouilles, abeilles) est tirée au hasard.
// Le soleil traverse le ciel pendant que le temps passe ; quand il est couché, c'est trop tard.
//
// Trois façons de jouer :
//   - SEUL ou ENSEMBLE (toute l'équipe) : contre un jardinier que personne ne joue ; il marque à chaque erreur ;
//   - CHACUN SON TOUR : sur le même ordinateur, ou à plus de deux ; le plus de bonnes réponses gagne ;
//   - EN MÊME TEMPS : à deux, chacun sur son ordinateur ; la bonne réponse la plus rapide gagne (duel-regles.js).
// Dessins : duel-dessins.js ; couleurs du ciel : duel-ciel.js ; styles : css/duel.css.
// Table de jeu (table.js), coups : { type: 'chrono', s }, puis pour la question n° q : 'reponse' { i, qui, ms },
// 'tenue' { qui, t } (en ligne : chacun montre son animal), 'temps' { qui }, 'clore', 'suivant' { qui }, 'avance'. Un coup arrivé trop tard est ignoré.
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { marquerTour } from './tour-joueur.js';
import { boutonIndice, apresReponse } from './aide-question.js';
import { titreQuestion } from '../contester.js';
import { annoncerLancement } from './lancement.js';
import { son } from './sons-jeux.js';
import * as D from '../donnees.js';
import { pseudos } from '../pseudo.js';
import { bruitDuel } from './duel-sons.js';
import { animalHabille } from './duel-habits.js';
import { couleursDistinctes, etatTenues, tenueValable } from './duel-tenues.js';
import { personnages } from './personnages.js';
import { BATAILLES, sceneDuel } from './duel-dessins.js';
import { TRAJET, cielA, placeSoleil } from './duel-ciel.js';
import { DUREES, dureeValable, gagnantManche, nouvelleManche, noterFait, peutEncoreGagner, tirerBataille } from './duel-regles.js';

const ANNONCE = 1700;          // « Au tour de X » (tour-joueur.js) : le temps ne part qu'après
const ATTENTE_SUIVANT = 12000;  // en même temps : un joueur est prêt, l'autre lit encore
const calme = () => document.documentElement.dataset.calme === 'oui' || matchMedia('(prefers-reduced-motion: reduce)').matches;

// coop, solo : donnés par le terrain de pétanque, qui fait alors choisir le temps au début. Sans eux (« Je me teste »
// des fiches de synthèse), pas de temps à choisir et pas de chrono.
export function jouer(zone, { paquet, joueurs, parJoueur = 5, fin, coop, solo, table = creerTable({ joueurs }) }) {
  const nb = joueurs.length;
  const enMemeTemps = nb === 2 && table.enLigne && !coop;
  const contreJardinier = nb === 1 || !!coop;
  const questions = table.melanger(paquet.questions).slice(0, enMemeTemps ? parJoueur : parJoueur * nb);
  const ordres = questions.map(q => table.melanger(q.choix.map((texte, i) => ({ texte, i, bonne: i === q.bonne }))));
  const espece = tirerBataille(Object.keys(BATAILLES), table.hasard, { enLigne: table.enLigne });
  const bataille = BATAILLES[espece];
  const scores = joueurs.map(() => 0);
  const personnage = personnages(nb + 1, table.graine, table.avatars);   // un par joueur, et le dernier pour le jardinier que personne ne joue
  // resultats : chaque question posée, qui y a répondu et si c'était juste (questions ratées revues, idée 192).
  const resultats = [];
  const moi = table.indexMoi();
  // Ce que portent les animaux (duel-tenues.js). En ligne, chaque ordinateur ne connaît que son élève et envoie sa tenue.
  const codeDe = nom => Object.entries(pseudos()).find(([, p]) => p === nom)?.[0] ?? nom;
  const tenues = joueurs.map((nom, i) => (!table.enLigne ? etatTenues(nb === 1 ? D.codeConnecte() : codeDe(nom)) : i === moi ? etatTenues(D.codeConnecte()) : null)?.tenues[espece] ?? {});
  let n = -1, chrono = null, erreurs = 0, repondu = false, manche = null, prets = new Set(), boutons = [], depart = null;
  let minuteurs = [], image = 0;
  const plusTard = (f, ms) => { const m = setTimeout(() => { if (zone.isConnected) f(); }, ms); minuteurs.push(m); };
  const arreter = () => { minuteurs.forEach(clearTimeout); minuteurs = []; cancelAnimationFrame(image); };

  if (!questions.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de questions dans ces chapitres.')); return; }

  // ——— Le temps pour répondre : rien n'est choisi d'avance. En ligne, celui qui a créé la partie choisit. ———
  function choisirTemps() {
    const aMoi = table.peutJouer(0);
    const choix = s => h('button', { type: 'button', class: 'duel-temps', onclick: () => { son('choix'); table.coup({ type: 'chrono', s }); } },
      h('b', {}, s ? `${s} secondes` : 'Sans chrono'), h('span', {}, s ? (s <= 20 ? 'Rapide' : s >= 45 ? 'Tranquille' : 'Normal') : 'Prends ton temps'));
    // Le « p.carte » dit au terrain de pétanque d'attendre : c'est le duel qui affiche lui-même « Lancement de la partie ».
    vider(zone, h('p', { class: 'carte duel-consigne', role: 'status' }, aMoi ? '☀️ Combien de temps pour répondre à chaque question ?' : `☀️ ${joueurs[0]} choisit le temps pour répondre…`),
      aMoi ? h('div', { class: 'duel-choix-temps' }, DUREES.map(choix), choix(0)) : null);
  }

  // ——— La scène : construite une fois, puis mise à jour à chaque question ———
  const panneau = h('div', { class: 'duel-panneau' });
  const badges = [0, 1].map(k => h('div', { class: ['duel-joueur', k && 'droite'] }));
  const image0 = h('div', { class: 'duel-image', html: sceneDuel(espece, TRAJET) });
  let habilles = '';
  function habiller() {
    const deux = couleursDistinctes(espece, places().map(qui => (qui === null ? {} : tenues[qui]))), cle = JSON.stringify(deux);
    if (cle === habilles) return;
    habilles = cle;
    deux.forEach((t, k) => { dans(`.duel-j${k} .duel-respire`).innerHTML = animalHabille(espece, t, k); });
  }
  const sol = h('div', { class: 'duel-sol' });
  const scene = h('div', { class: 'duel-scene', style: `--duel-devant:${bataille.devant};--duel-bas:${bataille.bas}` },
    h('div', { class: 'duel-haut' }, badges[0], panneau, badges[1]), image0, sol);
  const tous = h('div', { class: 'statut-jeu duel-tous' });
  const dans = sel => image0.querySelector(sel);

  const quiJoue = () => n % nb;
  // Les deux places de la scène : l'indice du joueur, ou null pour le jardinier que personne ne joue.
  const places = () => (contreJardinier ? [quiJoue(), null] : nb === 2 ? [0, 1] : [quiJoue(), (quiJoue() + 1) % nb]);
  const total = () => scores.reduce((a, b) => a + b, 0);
  const pointsPlace = (qui, place) => (qui === null ? erreurs : coop ? total() : scores[qui]);
  const nomPlace = qui => (qui === null ? 'Jardinier' : coop && nb > 1 ? 'L’équipe' : joueurs[qui]);
  function dessinerBadges() {
    places().forEach((qui, place) => {
      const toi = table.enLigne && qui === moi && !coop;
      vider(badges[place], personnage(qui ?? nb),
        h('div', { class: 'duel-nom' }, h('span', {}, nomPlace(qui)), toi ? h('small', {}, '(toi)') : null, h('b', {}, pointsPlace(qui, place))));
      badges[place].classList.toggle('actif', !enMemeTemps && nb > 1 && qui === quiJoue());
    });
  }
  function dessinerCiel(t) {
    const c = cielA(t), [x, y] = placeSoleil(t);
    scene.style.setProperty('--duel-ciel', c.haut);
    dans('.duel-c2').style.fill = c.milieu; dans('.duel-c3').style.fill = c.bas;
    dans('.duel-rond').style.fill = c.soleil; dans('.duel-etoiles').style.opacity = c.etoiles;
    dans('.duel-soleil').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }

  // ——— Le temps qui passe ———
  const ecoule = () => (depart === null ? 0 : performance.now() - depart);
  const aMoiDeRepondre = () => (enMemeTemps ? moi >= 0 && !manche.faits[moi] : !repondu && table.peutJouer(quiJoue()));
  function lancerTemps() {
    depart = performance.now();
    if (!chrono) return;
    const pour = n;
    let dessine = 0;
    const avancer = maintenant => {
      if (!zone.isConnected || n !== pour || (enMemeTemps ? manche.close : repondu)) return;
      // Mode calme : le soleil avance par petits pas, une fois par seconde.
      if (!calme() || maintenant - dessine > 1000) { dessine = maintenant; dessinerCiel(Math.min(1, ecoule() / (chrono * 1000))); }
      image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);
    plusTard(() => { if (n === pour && aMoiDeRepondre()) table.coup({ type: 'temps', q: pour, qui: enMemeTemps ? moi : quiJoue() }); }, chrono * 1000);
  }

  // ——— Une question ———
  function poser(attendre = 0) {
    arreter();
    const q = questions[n];
    repondu = false; manche = nouvelleManche(); prets = new Set(); depart = null;
    const peut = enMemeTemps ? moi >= 0 : table.peutJouer(quiJoue());
    vider(panneau, h('small', {}, `Question ${n + 1} sur ${questions.length}`), titreQuestion(q, { lieu: 'duel' }));
    const longueur = String(q.question ?? '').length;
    scene.classList.toggle('question-longue', longueur > 55); scene.classList.toggle('question-tres-longue', longueur > 130);
    boutons = ordres[n].map((r, i) => h('button', { type: 'button', class: 'duel-planche', disabled: !peut, onclick: () => repondre(i) }, r.texte));
    vider(sol, h('div', { class: 'duel-planches' }, boutons), boutonIndice(q), h('div', { class: 'duel-retour', role: 'status', 'aria-live': 'polite' }, consigne(peut)));
    dessinerBadges(); habiller();
    dessinerCiel(chrono ? 0 : (n + 0.5) / questions.length);   // sans chrono : la journée avance avec les questions
    if (nb > 2) vider(tous, joueurs.map((j, i) => h('span', { class: 'joueur' }, personnage(i), `${j} : ${scores[i]}`)));
    if (!scene.isConnected) vider(zone, nb > 2 ? tous : null, scene);
    if (!enMemeTemps) marquerTour(zone, { joueurs, qui: quiJoue(), table, equipe: !!coop, pastilles: nb > 2 });
    if (attendre !== null) { if (attendre) plusTard(lancerTemps, attendre); else lancerTemps(); }
  }
  function consigne(peut) {
    if (!peut) return `${joueurs[quiJoue()]} cherche la réponse…`;
    if (enMemeTemps) return 'La bonne réponse la plus rapide gagne le point.';
    return chrono ? 'Choisis ta réponse avant que le soleil se couche.' : 'Choisis ta réponse.';
  }
  function repondre(i) {
    if (!aMoiDeRepondre()) return;
    for (const b of boutons) b.disabled = true;
    boutons[i].classList.add('choisie');
    if (enMemeTemps) bruitDuel('planche');   // sinon « juste » ou « faux » suit tout de suite
    table.coup({ type: 'reponse', q: n, i, qui: enMemeTemps ? moi : quiJoue(), ms: Math.round(ecoule()) });
  }

  // ——— Ce qui se passe après une réponse ———
  const montrerBonne = () => boutons.forEach((b, i) => { b.disabled = true; if (ordres[n][i].bonne) b.classList.add('bonne'); });
  function montrerRetour(phrases, choisi) {
    dessinerBadges();
    const dernier = n + 1 >= questions.length, peut = enMemeTemps ? moi >= 0 : table.peutJouer(quiJoue()), pour = n;
    const suivant = h('button', { type: 'button', class: 'bouton principal', onclick: () => {
      son('clic');
      if (enMemeTemps) { suivant.disabled = true; suivant.textContent = 'On attend ton camarade…'; }
      table.coup({ type: 'suivant', q: pour, qui: moi });
    } }, dernier ? 'Voir le résultat' : 'Question suivante →');
    const zoneRetour = sol.querySelector('.duel-retour');
    zoneRetour.classList.add('ouvert');
    vider(zoneRetour, phrases.filter(Boolean).map(p => h('p', { class: 'duel-phrase' }, p)), h('div', { class: 'duel-explication' }, apresReponse(questions[n], { choisi })), peut ? suivant : null);
    sol.querySelector('.indice-question')?.remove();
    if (peut) suivant.focus({ preventScroll: true });
    plusTard(() => zoneRetour.scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' }), calme() ? 0 : 1100);
  }
  // L'animal de la place k (0 à gauche, 1 à droite) tire ou pousse l'autre ; son jardinier sautille.
  function toucher(k) {
    if (calme()) return;
    bruitDuel(espece);
    const gagne = dans(`.duel-j${k}`), perd = dans(`.duel-j${1 - k}`), o = { duration: 1000, easing: 'ease-in-out' };
    badges[k].querySelector('.perso-joueur')?.animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-6px) rotate(4deg)' }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
    if (espece === 'ecureuil') {
      const s = k ? 1 : -1;
      gagne.animate([{ transform: 'none' }, { transform: 'translateX(5px)', offset: 0.2 }, { transform: 'translateX(-20px) rotate(-12deg)', offset: 0.55 }, { transform: 'none' }], o);
      perd.animate([{ transform: 'none' }, { transform: 'translateX(-5px)', offset: 0.2 }, { transform: 'translateX(20px) rotate(13deg)', offset: 0.55 }, { transform: 'none' }], o);
      dans('.duel-corde').animate([{ translate: '0' }, { translate: `${-s * 11}px`, offset: 0.2 }, { translate: `${s * 46}px`, offset: 0.55 }, { translate: '0' }], o);
    } else {
      gagne.animate([{ transform: 'none' }, { transform: 'translate(-10px,0) rotate(-8deg)', offset: 0.3 }, { transform: `translate(20px,${espece === 'grenouille' ? -20 : -6}px) rotate(7deg)`, offset: 0.55 }, { transform: 'none' }], o);
      perd.animate([{ transform: 'none' }, { transform: 'translate(-24px,-10px) rotate(-15deg)', offset: 0.35 }, { transform: 'none' }], { duration: 700, delay: 480 });
    }
  }
  const nomPour = qui => (nb === 1 || (table.enLigne && qui === moi) ? null : joueurs[qui]);   // null : « ton » animal

  // Seul, ensemble ou chacun son tour. i : la réponse choisie (null : temps écoulé).
  function finDeTour(i) {
    repondu = true; arreter();
    const qui = quiJoue(), choix = i === null ? null : ordres[n][i], juste = !!choix?.bonne;
    montrerBonne();
    boutons[i]?.classList.remove('choisie');
    if (!juste) boutons[i]?.classList.add('fausse');
    resultats.push({ qui, q: questions[n], juste });
    if (juste) scores[qui]++; else erreurs++;
    if (i !== null) son(juste ? 'juste' : 'faux');
    if (i === null) { dessinerCiel(1); bruitDuel('couchant'); }
    montrerRetour([juste ? `Bonne réponse ! 🎯 ${bataille.touche(nomPour(qui))}` : `${i === null ? 'Le soleil est couché : trop tard.' : 'Raté…'} La bonne réponse est en vert.`], choix?.i ?? null);
    if (juste || contreJardinier || nb === 2) toucher(juste ? places().indexOf(qui) : 1 - places().indexOf(qui));
  }
  // À deux, en même temps : la question est finie pour les deux.
  function finDeManche() {
    arreter();
    const gagnant = gagnantManche(manche), moiFait = manche.faits[moi], autre = joueurs[1 - moi];
    montrerBonne();
    boutons.forEach(b => b.classList.remove('choisie'));
    manche.faits.forEach((f, qui) => { if (f && (!f.tard || f.fini)) resultats.push({ qui, q: questions[n], juste: !!f.juste }); });
    if (moiFait && !moiFait.tard && !moiFait.juste) boutons[moiFait.i]?.classList.add('fausse');
    if (gagnant !== null) scores[gagnant]++;
    son(gagnant === moi ? 'juste' : moiFait?.juste ? 'petit' : 'faux');
    const phrase = gagnant === moi ? `Bonne réponse, et tu es le plus rapide ! 🎯 ${bataille.touche(null)}`
      : gagnant !== null ? `${moiFait?.juste ? 'Bonne réponse aussi, mais' : moiFait?.tard ? '' : 'Raté…'} ${autre} a répondu juste ${moiFait?.juste ? 'plus vite' : 'avant toi'}. ${bataille.touche(autre)}`.trim()
      : manche.faits.every(f => f?.juste) ? 'Bonnes réponses en même temps : personne ne bouge.' : 'Personne n’a trouvé : personne ne bouge.';
    montrerRetour([phrase], moiFait && !moiFait.tard ? ordres[n][moiFait.i]?.i ?? null : null);
    if (gagnant !== null) toucher(gagnant);
  }
  // En même temps : l'autre a répondu juste ; dès que je ne peux plus aller plus vite que lui, c'est fini pour moi.
  function surveiller() {
    const moiFait = manche.faits[moi], autreFait = manche.faits[1 - moi], pour = n;
    if (moi < 0) return;
    if (!moiFait && autreFait?.juste) {
      const trop = () => { if (n === pour && !manche.faits[moi] && !peutEncoreGagner(manche, moi, ecoule())) table.coup({ type: 'temps', q: pour, qui: moi, devance: true }); };
      if (peutEncoreGagner(manche, moi, ecoule())) plusTard(trop, autreFait.ms - ecoule() + 20); else trop();
    }
    if (moiFait && !autreFait) {
      const attente = sol.querySelector('.duel-retour');
      vider(attente, 'Réponse envoyée. On attend ton camarade…');
      // Le camarade a peut-être fermé la page : on peut continuer sans lui.
      plusTard(() => { if (n === pour && !manche.close) attente.append(' ', h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => table.coup({ type: 'clore', q: pour }) }, 'Continuer sans attendre')); },
        chrono ? Math.max(0, chrono * 1000 - ecoule()) + 8000 : 45000);
    }
  }

  // ——— La fin : le perdant s'en va tranquillement, puis le résultat ———
  function terminer() {
    arreter();
    const infos = { reponses: resultats };
    const [a, b] = contreJardinier ? [total(), erreurs] : scores;
    if (calme() || nb > 2 && !coop || !scene.isConnected) { fin(scores, infos); return; }
    vider(sol, h('p', { class: 'duel-fin', role: 'status' }, a === b ? 'Égalité ! Les deux amis restent ensemble.' : 'La partie est finie : l’un reste, l’autre rentre tranquillement chez lui.'));
    const saut = [{ transform: 'none' }, { transform: 'translateY(-12px)' }, { transform: 'none' }], deux = a === b ? [0, 1] : [a > b ? 0 : 1];
    for (const k of deux) dans(`.duel-j${k}`).animate(saut, { duration: 600, iterations: 3, easing: 'ease-in-out' });
    if (a !== b) {
      bruitDuel('depart');
      const part = dans(`.duel-j${1 - deux[0]}`);
      // Il se retourne, puis s'en va par son côté en se dandinant.
      part.animate([{ transform: 'none' }, { transform: 'scaleX(-1)', offset: 0.15 }, { transform: 'translate(-70px,-5px) scaleX(-1) rotate(3deg)', offset: 0.4 }, { transform: 'translate(-140px,0) scaleX(-1) rotate(-3deg)', offset: 0.7 }, { transform: 'translate(-260px,0) scaleX(-1)' }], { duration: 2000, easing: 'ease-in', fill: 'forwards' });
    }
    plusTard(() => fin(scores, infos), 2100);
  }
  function suivante() {
    n++;
    if (n >= questions.length) terminer();
    else poser(!table.enLigne && nb > 1 && n > 0 ? ANNONCE : 0);
  }
  function commencer(s) {
    chrono = s;
    n = 0;
    poser(null);
    // En même temps : personne ne commence, c'est « À toi de jouer ! » pour les deux.
    annoncerLancement(zone, { joueurs: enMemeTemps ? [joueurs[moi] ?? joueurs[0]] : joueurs, qui: 0, table, quandParti: () => { if (n === 0 && zone.isConnected && depart === null) lancerTemps(); } });
  }

  table.surCoup(c => {
    if (c.type === 'tenue') { if (joueurs[c.qui] !== undefined) { tenues[c.qui] = tenueValable(espece, c.t); if (n >= 0 && n < questions.length) habiller(); } return; }
    if (c.type === 'chrono') { if (n < 0 && dureeValable(c.s)) commencer(c.s); return; }
    if (n < 0 || c.q !== n || n >= questions.length) return;   // un coup en retard (déjà joué ailleurs)
    if (enMemeTemps) {
      if (manche.close) {
        if (c.type === 'avance') { suivante(); return; }
        if (c.type !== 'suivant') return;
        prets.add(c.qui);
        if (prets.size >= 2) suivante();
        else if (c.qui === moi) { const pour = n; plusTard(() => { if (n === pour) table.coup({ type: 'avance', q: pour }); }, ATTENTE_SUIVANT); }
        return;
      }
      if (c.type === 'reponse') noterFait(manche, c.qui, { juste: !!ordres[n][c.i]?.bonne, ms: Number(c.ms) || 0, i: c.i });
      else if (c.type === 'temps') noterFait(manche, c.qui, { tard: true, fini: !c.devance });
      else if (c.type === 'clore') manche.close = true;
      else return;
      if (c.qui === moi) boutons.forEach(b => { b.disabled = true; });
      if (manche.close) finDeManche(); else surveiller();
      return;
    }
    if (c.type === 'reponse' && !repondu) finDeTour(c.i);
    else if (c.type === 'temps' && !repondu) finDeTour(null);
    else if (c.type === 'suivant' && repondu) suivante();
  });

  if (coop === undefined && solo === undefined) { chrono = 0; suivante(); } else choisirTemps();
  if (table.enLigne && moi >= 0 && Object.keys(tenues[moi]).length) table.coup({ type: 'tenue', qui: moi, t: tenues[moi] });
}
