// Le pendu du jardinier (multijoueur, de 1 à 8, sur le même écran) : un mot du métier à deviner, lettre par lettre.
// Chacun son tour propose une lettre : bonne lettre = 1 point par case découverte et on rejoue ; mauvaise = la main
// passe. Trouver le mot entier rapporte 3 points de plus. Un mot par joueur (au plus 6).
// Pas de pendu dessiné : l'arbre des quatre saisons (idée 337, pendu-decor.js) perd ses feuilles et change de saison à
// chaque erreur (8 erreurs au plus par mot). Mot trouvé : il refleurit.
// L'indice (la définition) n'apparaît qu'à partir de la moitié des erreurs.
// Mise en page : la scène en haut, avec le mot écrit sur des pancartes au pied de l'arbre ; en dessous l'indice et les lettres.
// Table de jeu (27/11/2026) : même ordinateur, ou chacun sur le sien (coups { type: 'lettre', mot, l, joueur } et
// { type: 'suivant', mot } ; mêmes mots partout grâce à la graine).
import { h, vider } from '../dom.js';
import { creerTable } from './table.js';
import { marquerTour } from './tour-joueur.js';
import { bruitPendu } from './pendu-sons.js';
import { personnages } from './personnages.js';
import { decor, montrerSaison } from './pendu-decor.js';
import { sansMouvement, retourner, planter, sauter, jardinierArrive, jardinierPart } from './pendu-animations.js';
import { normal, motsDeLaPartie, QUOI } from './pendu-mots.js';

const ALPHABET = 'AZERTYUIOPQSDFGHJKLMWXCVBN'.split('');      // dans l'ordre du clavier, plus facile à repérer
const MAX_ERREURS = 8;
const SEUIL_INDICE = MAX_ERREURS / 2;

export function jouer(zone, { paquet, joueurs, fin, table = creerTable({ joueurs }) }) {
  // Les mots (pendu-mots.js) : d'au moins 4 lettres, sans l'article ; pour un végétal, le premier mot de son nom seulement.
  const mots = motsDeLaPartie(paquet.paires, Math.min(6, Math.max(2, joueurs.length)), table);
  if (!mots.length) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de mots dans ce classement.')); return; }
  const personnage = personnages(joueurs.length, table.graine, table.avatars);   // le petit jardinier de chaque joueur (idée 340)
  const scores = joueurs.map(() => 0), seul = joueurs.length < 2;
  let n = 0, tour = 0, trouves = 0, courant = null, dernierTour = 0, annonce = null;

  // La scène, les scores et les lettres restent en place d'un mot à l'autre : l'arbre peut ainsi refleurir peu à peu (idée 341).
  const pastilles = joueurs.map((_, i) => { const texte = h('span'); return { texte, el: h('span', { class: 'joueur' }, personnage(i), texte) }; });
  const numero = h('span', { class: 'message' });
  const statut = h('div', { class: 'statut-jeu statut-pendu', role: 'status', 'aria-live': 'polite' }, pastilles.map(p => p.el), numero);
  const affichage = h('div', { class: 'pd-mot', role: 'img' });
  const saison = h('span'), nombre = h('span'), frise = h('p', { class: 'pd-frise' }, saison, h('i', { 'aria-hidden': 'true' }, Array.from({ length: MAX_ERREURS }, () => h('u'))), nombre);
  const scene = h('div', { class: 'pd-scene' }, h('div', { class: 'pd-image', html: decor() }), frise, affichage);
  const consigne = h('p', { class: 'pendu-consigne' }), aQui = h('p', { class: 'a-qui' }), indice = h('p', { class: 'pendu-indice' });
  const clavier = h('div', { class: 'pendu-clavier' });
  const message = h('p', { class: 'retour-question', 'aria-live': 'polite' });
  const suivant = h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'suivant', mot: n }) });
  vider(zone, statut, h('div', { class: 'carte pendu-saisons' }, scene,
    h('div', { class: 'pd-corps' }, h('div', { class: 'pd-lignes' }, consigne, aQui), indice, clavier, h('div', { class: 'pendu-bas' }, message, suivant))));

  // « Au tour de X » couvre l'écran : sur un même ordinateur, on laisse d'abord les feuilles tomber.
  function annoncer(attente = 0) {
    clearTimeout(annonce);
    const faire = () => { if (zone.isConnected) marquerTour(zone, { joueurs, qui: tour, table }); };
    if (attente && !table.enLigne && !sansMouvement()) annonce = setTimeout(faire, attente); else marquerTour(zone, { joueurs, qui: tour, table });
  }

  function manche() {
    if (n >= mots.length) { clearTimeout(annonce); fin(scores, { trouves, total: mots.length, detail: `${trouves} mot${trouves > 1 ? 's' : ''} trouvé${trouves > 1 ? 's' : ''} sur ${mots.length}` }); return; }
    const { mot, def, genre, complet } = mots[n];
    const cible = normal(mot);
    const essayees = new Set();
    let erreurs = 0, trouve = false;
    consigne.textContent = QUOI[genre] ?? 'Trouve le mot avant que l’arbre n’ait plus de feuilles.';
    suivant.hidden = true; suivant.textContent = n + 1 < mots.length ? 'Mot suivant →' : 'Voir le résultat';
    vider(message);
    jardinierPart(scene);
    // Une pancarte par lettre ; chaque mot reste entier sur sa ligne.
    const estLettre = c => /\p{L}/u.test(c), cachee = c => estLettre(c) && !essayees.has(normal(c));
    const pancartes = [...mot].filter(c => c !== ' ').map(c => ({ c, el: h('b', { class: estLettre(c) ? 'vide' : 'signe' }, h('i', { class: 'trait' }), h('span', {}, estLettre(c) ? '' : c)) }));
    let k = 0;
    affichage.classList.toggle('long', mot.length > 12);
    vider(affichage, mot.split(' ').map(m => h('span', { class: 'pd-groupe' }, [...m].map(() => pancartes[k++].el))));
    if (n) pancartes.forEach((p, i) => planter(p.el, i));

    const montrer = ({ attente = 0 } = {}) => {
      pancartes.filter(p => p.el.classList.contains('vide') && !cachee(p.c)).forEach((p, i) => { p.el.classList.remove('vide'); p.el.lastChild.textContent = p.c.toUpperCase(); retourner(p.el, i); });
      affichage.setAttribute('aria-label', `Le mot à trouver : ${[...mot].map(c => (cachee(c) ? 'lettre cachée' : c)).join(', ')}`);
      saison.textContent = montrerSaison(scene, erreurs, trouve);
      nombre.textContent = `${erreurs} / ${MAX_ERREURS} erreurs`;
      frise.querySelectorAll('u').forEach((u, i) => u.classList.toggle('perdu', i < erreurs));
      if (!seul) aQui.textContent = table.enLigne ? (table.peutJouer(tour) ? 'À toi de choisir une lettre' : `${joueurs[tour]} choisit une lettre…`) : `À ${joueurs[tour]} de choisir une lettre`;
      for (const b of clavier.children) if (!b.classList.contains('bonne') && !b.classList.contains('fausse')) b.disabled = !suivant.hidden || !table.peutJouer(tour);
      if (erreurs >= SEUIL_INDICE) { indice.className = 'pendu-indice visible'; indice.textContent = `💡 Indice : ${def}`; }
      else { indice.className = 'pendu-indice'; indice.textContent = `💡 L’indice apparaîtra après ${SEUIL_INDICE} erreurs (encore ${SEUIL_INDICE - erreurs}).`; }
      pastilles.forEach((p, i) => { p.texte.textContent = seul ? `Points : ${scores[0]}` : `${joueurs[i]} : ${scores[i]}`; p.el.classList.toggle('a-toi', i === tour); });
      numero.textContent = `Mot ${n + 1} / ${mots.length}`;
      if (tour !== dernierTour) { dernierTour = tour; sauter(pastilles[tour].el.firstChild); }   // celui dont c'est le tour fait un petit saut
      annoncer(attente);
    };
    const finir = gagne => {
      trouve = gagne;
      [...cible].forEach(c => essayees.add(c)); montrer();
      for (const b of clavier.children) b.disabled = true;
      aQui.textContent = '';
      bruitPendu(trouve ? 'trouve' : 'nu');
      if (trouve) jardinierArrive(scene, personnage(tour));
      vider(message, trouve ? `Bravo ${joueurs[tour]} ! « ${mot} » (+3)` : `Le mot était « ${mot} ».`, complet ? h('span', { class: 'pd-complet' }, `🌿 ${complet}`) : null);
      suivant.hidden = false; if (!table.enLigne || table.peutJouer(tour)) suivant.focus();
      // Le joueur suivant est annoncé avec le mot suivant : on a le temps de regarder l'arbre. En ligne, tout de suite (c'est lui qui clique).
      tour = (tour + 1) % joueurs.length;
      if (table.enLigne) annoncer();
    };
    const jouerLettre = (l, joueur) => {
      if (joueur !== tour || essayees.has(l) || !suivant.hidden) return;
      const touche = [...clavier.children].find(b => b.textContent === l);
      touche.disabled = true; essayees.add(l);
      const nb = [...cible].filter(c => c === l).length;
      if (nb) {
        scores[tour] += nb; touche.classList.add('bonne');
        if ([...cible].every(c => !/[A-Z]/.test(c) || essayees.has(c))) { scores[tour] += 3; trouves++; finir(true); return; }
        bruitPendu('lettre', nb);
        message.textContent = seul ? 'Oui !' : `Oui ! ${joueurs[tour]} rejoue.`;
        montrer();
      } else {
        erreurs++; touche.classList.add('fausse');
        if (erreurs >= MAX_ERREURS) { finir(false); return; }
        bruitPendu(erreurs === SEUIL_INDICE ? 'indice' : 'feuilles');
        tour = (tour + 1) % joueurs.length;
        message.textContent = seul ? 'Non… des feuilles tombent.' : `Non… à ${joueurs[tour]} de jouer.`;
        montrer({ attente: 1000 });
      }
    };
    courant = { jouerLettre, n };
    vider(clavier, ALPHABET.map(l => h('button', { type: 'button', class: 'touche-pendu', 'aria-label': `Lettre ${l}`,
      onclick: () => { if (table.peutJouer(tour) && !essayees.has(l)) { bruitPendu('touche'); table.coup({ type: 'lettre', mot: n, l, joueur: tour }); } } }, l)));
    montrer();
  }
  table.surCoup(c => {
    if (!courant || c.mot !== n) return;
    if (c.type === 'lettre') courant.jouerLettre(c.l, c.joueur);
    else if (c.type === 'suivant') { courant = null; n++; if (n < mots.length) bruitPendu('repousse'); manche(); }
  });
  manche();
}
