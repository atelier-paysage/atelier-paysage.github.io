// Le Memory du site, sur le modèle de celui de l'Atelier (idée 156, demande d'Anthony du 09/12/2026) :
//  - à gauche les identifications (contour vert sapin), à droite les photos ou les définitions (contour bordeaux),
//    mélangées chacune de leur côté ; on retourne une carte de chaque côté ;
//  - au dos : le motif du module (memory-dos.js) et un repère en bas au centre : A, B, C… à gauche, 1, 2, 3… à droite ;
//  - après deux cartes : « La paire est-elle juste ? Oui / Non » — Oui et juste : +3 points, on rejoue (pour tous,
//    quel que soit le niveau des cartes : le niveau ne joue que sur le classement, idée 205) ;
//    Oui mais fausse : −1 point, au suivant ; Non : rien, au suivant (règles : memory-regles.js, copie de l'Atelier) ;
//  - SEUL (entraînement, demande d'Anthony du 09/12/2026) : pas de « La paire est-elle juste ? ». Une vraie paire reste
//    découverte (+3) ; sinon les deux cartes restent ouvertes le temps de les lire (3 à 8 secondes selon la longueur du
//    texte), puis se retournent seules — ou tout de suite si l'élève clique sur une autre carte ;
//  - avant chaque tour, en grand au milieu : « Au tour de … », avec les scores ;
//  - les cartes sont les plus grandes possible, sans déborder ; bouton « Plein écran ».
// Table de jeu (27/11/2026) : même ordinateur, ou chacun sur le sien. Coups : { type: 'carte', k } et
// { type: 'reponse', dit }, avec le joueur et le numéro d'étape (un coup arrivé trop tard est ignoré).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { creerTable } from './table.js';
import { creerPartie, auTourDe, repondre, disposition, repereCarte } from './memory-regles.js';
import { construireCartes, photosVegetaux, titresZones } from './memory-cartes.js';
import { dosDuModule } from './memory-dos.js';
import { confettis, lignesScores, tableauScores, top3 } from './memory-fete.js';
import { nomAffiche } from '../pseudo.js';
import { niveauCartes, texteCarte } from './niveaux-cartes.js';

// niveaux : pour le Memory des végétaux, le niveau des cartes de chaque joueur ('facile' | 'moyen' | 'difficile'), dans
// l'ordre des joueurs ; null : pas de niveaux (les autres modules).
export function jouer(zone, { paquet, joueurs, nbPaires = 6, fin, categorie = null, niveaux = null, table = creerTable({ joueurs }) }) {
  const choisies = table.melanger(paquet.paires).slice(0, nbPaires);
  const partie = creerPartie({ mode: 'individuel', eleves: joueurs.map((j, i) => ({ id: i, prenom: j })) });
  const seul = joueurs.length < 2;
  const nb = choisies.length;
  let cartes = [], elements = [], ouvertes = [], etape = 0, coups = 0, trouvees = 0, finie = false, enQuestion = false, pret = false;
  const enAttente = [];
  let dernier = null;   // { avant, cle } : le dernier score qui a changé (pour animer le tableau des scores)
  let fermerPaire = null;   // seul : referme la paire fausse encore ouverte (au bout du temps de lecture, ou au clic suivant)
  table.surCoup(c => (pret ? appliquer(c) : enAttente.push(c)));   // les coups arrivés pendant le chargement des photos

  const moiNom = table.moi ? nomAffiche(table.moi) : null;   // les joueurs arrivent avec leur pseudo (petanque.js)
  const qui = () => auTourDe(partie);
  const indexDe = q => q.eleve?.id ?? 0;
  const aMoi = () => table.peutJouer(indexDe(qui()));
  // Le niveau des cartes affiché : en ligne, celui de l'élève de CET ordinateur ; sur le même écran, celui du joueur du tour.
  const indexMoi = () => Math.max(0, joueurs.indexOf(moiNom));
  const niveauVu = () => (niveaux ? niveaux[table.enLigne ? indexMoi() : indexDe(qui())] : null);
  const nomTour = () => { const q = qui(); return table.enLigne && q.titre === moiNom ? 'toi' : q.titre; };

  const conteneur = h('div', { class: 'mem-jeu' });
  const bandeau = h('div', { class: 'mem-bandeau', role: 'status', 'aria-live': 'polite' });
  const calque = h('div', { class: 'mem-calque', hidden: true });
  let bloque = true;   // une annonce est affichée sur CET ordinateur
  const montrer = (contenu, enBas = false) => { vider(calque, contenu); calque.classList.toggle('bas', enBas); calque.hidden = false; bloque = !enBas; };
  const cacher = () => { calque.hidden = true; bloque = false; };

  // Le tableau des scores, comme dans l'Atelier : celui qui vient de marquer voit ses points monter et sa ligne remonter.
  const scores = () => { const d = dernier; dernier = null; const apres = lignesScores(partie.joueurs); return tableauScores(d?.avant ?? apres, apres, d?.cle ?? null, moiNom); };
  const pleinEcran = () => (document.fullscreenElement ? document.exitFullscreen() : conteneur.requestFullscreen?.())?.catch?.(() => {});
  // Idée 202 (11/12/2026, demande d'Anthony) : à plusieurs, chaque joueur a SA couleur ; celui dont c'est le tour a une
  // pastille qui brille et bouge (« 🎯 À toi de jouer ! ») et tout le tour de la fenêtre de jeu prend sa couleur.
  const COULEURS = ['#e63946', '#1d4ed8', '#f59e0b', '#059669', '#7c3aed', '#db2777', '#0891b2', '#65a30d'];
  const couleurDe = i => COULEURS[i % COULEURS.length];
  // La pastille de chaque joueur dans le bandeau (celle du joueur du tour est à sa couleur).
  const pastille = (j, i) => {
    const actif = i === indexDe(qui()), toi = table.enLigne && j.nom === moiNom;
    return h('span', { class: ['mem-joueur', actif && 'actif', actif && 'mem-tour'], style: `--couleur-joueur:${couleurDe(i)}` },
      h('i', { class: 'mem-point', 'aria-hidden': 'true' }), `${j.nom}${toi ? ' (toi)' : ''} : ${j.score}`);
  };
  // L'étiquette « 🎯 À toi de jouer ! » qui sautille, ENTRE les titres « Identification » et « Photos » (demande
  // d'Anthony, 11/12/2026 : pas par-dessus le texte du bandeau).
  const badgeTour = h('div', { class: 'mem-badge-tour', hidden: true });
  function dessinerBadgeTour() {
    if (seul) return;
    const i = indexDe(qui()), j = partie.joueurs[i], toi = !table.enLigne || j.nom === moiNom;
    badgeTour.style.setProperty('--couleur-joueur', couleurDe(i));
    const nv = niveaux ? niveauCartes(niveaux[i]) : null;
    vider(badgeTour, toi ? h('b', {}, '🎯 À toi de jouer !') : h('b', {}, '⏳ Attends ton tour'),
      h('span', {}, `${toi && table.enLigne ? 'toi' : j.nom}${nv ? ` · ${nv.icone} ${nv.nom}` : ''}`));
    badgeTour.hidden = false;
  }
  function dessinerBandeau(message = '') {
    if (niveaux) majFacesNom();
    if (!seul) { conteneur.classList.add('mem-a-plusieurs'); conteneur.style.setProperty('--couleur-tour', couleurDe(indexDe(qui()))); dessinerBadgeTour(); }
    vider(bandeau,
      h('span', { class: 'mem-compte' }, `${trouvees} / ${nb} paires · ${coups} coup${coups > 1 ? 's' : ''}`),
      seul ? h('span', { class: 'mem-joueur actif' }, `${partie.joueurs[0].score} pt`)
        : partie.joueurs.map(pastille),
      !seul && partie.joueurs.length >= 3 ? top3(partie.joueurs) : null,
      message ? h('span', { class: 'mem-message' }, message) : null,
      h('span', { class: 'mem-vide' }),
      h('button', { type: 'button', class: 'bouton secondaire petit', onclick: pleinEcran }, '⛶ Plein écran'));
  }

  // En grand au milieu, avant chaque tour (à plusieurs). Seul : le message va dans le bandeau.
  function annonce(texteHaut = null, classeHaut = '') {
    dessinerBandeau(seul ? texteHaut ?? '' : '');
    if (seul) { cacher(); return; }
    const toi = nomTour() === 'toi';
    montrer(h('div', { class: 'mem-annonce' },
      texteHaut ? h('div', { class: ['mem-resultat', classeHaut] }, texteHaut) : null,
      h('div', { class: 'mem-au-tour' }, toi ? 'À toi de jouer !' : 'Au tour de'),
      toi ? null : h('div', { class: 'mem-qui', style: `color:${couleurDe(indexDe(qui()))}` }, qui().titre),
      scores(),
      h('button', { type: 'button', class: 'bouton principal', onclick: cacher }, 'C’est parti !')));
    calque.querySelector('.principal')?.focus();
  }

  function cliquer(k) {
    if (fermerPaire && pret && !bloque) fermerPaire();   // seul : on a lu, on continue sans attendre
    if (!pret || finie || bloque || enQuestion || !aMoi()) return;
    const c = cartes[k];
    if (c.trouvee || ouvertes.includes(k)) return;
    // Deuxième carte : forcément de l'autre côté (une identification + une photo ou une définition).
    if (ouvertes.length === 1 && cartes[ouvertes[0]].genre === c.genre) { const el = elements[k]; el.classList.remove('refus'); void el.offsetWidth; el.classList.add('refus'); return; }
    table.coup({ type: 'carte', k, joueur: indexDe(qui()), etape });
  }

  function appliquer(c) {
    if (finie || c.joueur !== indexDe(qui()) || c.etape !== etape) return;   // coup arrivé trop tard : ignoré
    if (c.type === 'carte') {
      const carte = cartes[c.k];
      if (!carte || enQuestion || carte.trouvee || ouvertes.includes(c.k) || (ouvertes.length === 1 && cartes[ouvertes[0]].genre === carte.genre)) return;
      etape++;
      elements[c.k].classList.add('ouverte'); elements[c.k].setAttribute('aria-label', carte.genre === 'id' ? (t => t.titre ?? t.latin)(texteCarte(carte, niveauVu() ?? 'facile')) : carte.texte ?? carte.alt);
      ouvertes.push(c.k);
      if (ouvertes.length < 2) return;
      coups++; enQuestion = true;
      if (seul) return jugerSeul();
      dessinerBandeau();
      setTimeout(question, 700);   // le temps de voir les deux cartes
    } else if (c.type === 'reponse' && enQuestion) {
      etape++;
      const [a, b] = ouvertes.map(j => cartes[j]);
      const avant = qui().titre;
      dernier = { avant: lignesScores(partie.joueurs), cle: `j:${indexDe(qui())}` };
      const r = repondre(partie, { dit: !!c.dit, juste: a.paire === b.paire });
      const paire = ouvertes;
      ouvertes = []; enQuestion = false;
      if (r.trouvee) {
        paire.forEach(j => { cartes[j].trouvee = true; elements[j].classList.remove('ouverte'); elements[j].classList.add('trouvee'); });
        trouvees++;
        confettis(conteneur);
        if (trouvees === nb) return terminer();
        if (seul) { annonce(`Paire juste : +${r.points} points !`); return; }
        dessinerBandeau();
        montrer(h('div', { class: 'mem-annonce' }, h('div', { class: 'mem-resultat juste bravo' }, `🎉 Paire juste : +${r.points} points !`),
          h('div', {}, nomTour() === 'toi' ? 'Tu rejoues.' : `${avant} rejoue.`), scores(), h('button', { type: 'button', class: 'bouton principal', onclick: cacher }, 'Continuer')));
        calque.querySelector('.principal')?.focus();
      } else {
        paire.forEach(j => { elements[j].classList.remove('ouverte'); elements[j].setAttribute('aria-label', 'Carte cachée'); });
        annonce(c.dit ? 'Paire fausse : −1 point.' : seul ? 'Pas une paire. Retiens bien où sont les cartes !' : null, 'faux');
      }
    }
  }

  // Seul : la paire est jugée sans question. Juste : elle reste découverte. Fausse : le temps de lire, puis elle se retourne.
  function jugerSeul() {
    const [a, b] = ouvertes.map(j => cartes[j]);
    const coup = dit => ({ type: 'reponse', dit, joueur: indexDe(qui()), etape });
    if (a.paire === b.paire) { dessinerBandeau('Bravo, c’est une paire !'); const r = coup(true); setTimeout(() => appliquer(r), 900); return; }
    dessinerBandeau('Pas une paire : lis bien les deux cartes…');
    const lettres = [a, b].reduce((n, x) => n + String(x.texte ?? x.titre ?? '').length + String(x.latin ?? '').length, 0);
    const r = coup(false);
    const minuterie = setTimeout(() => fermerPaire?.(), Math.min(8000, 3000 + 40 * lettres));
    fermerPaire = () => { clearTimeout(minuterie); fermerPaire = null; appliquer(r); };
  }

  // « La paire est-elle juste ? » : seul le joueur dont c'est le tour répond (les autres voient la question).
  function question() {
    if (!enQuestion) return;
    const repondreCoup = dit => table.coup({ type: 'reponse', dit, joueur: indexDe(qui()), etape });
    montrer(h('div', { class: 'mem-question' }, h('div', { class: 'mem-question-texte' }, 'La paire est-elle juste ?'),
      aMoi() ? h('div', { class: 'mem-boutons' },
        h('button', { type: 'button', class: 'bouton principal', onclick: () => repondreCoup(true) }, 'Oui'),
        h('button', { type: 'button', class: 'bouton secondaire', onclick: () => repondreCoup(false) }, 'Non'))
        : h('p', { class: 'doux' }, `${qui().titre} répond…`)), true);   // en bas : on voit encore les deux cartes
  }

  function terminer() {
    finie = true;
    cacher();
    dessinerBandeau('Toutes les paires sont trouvées !');
    if (document.fullscreenElement === conteneur) document.exitFullscreen().catch(() => {});
    const points = partie.joueurs.map(j => j.score);
    fin(points, { coups, detail: `Toutes les paires en ${coups} coups${seul ? ` · ${points[0]} points` : ''}` });
  }

  // La carte du nom selon le niveau affiché ; redessinée quand le tour change (même écran) : idée 205.
  const facesNom = [];
  const remplirNom = (el, c) => { const t = texteCarte(c, niveauVu() ?? 'facile'); vider(el, t.titre ? h('b', {}, t.titre) : null, t.latin ? h(t.titre ? 'i' : 'b', { class: t.titre ? null : 'latin-seul' }, t.latin) : null); };
  const majFacesNom = () => { for (const [el, c] of facesNom) remplirNom(el, c); };
  const face = c => {
    if (c.image) return h('span', { class: 'mem-face photo' }, h('img', { src: c.image, alt: '' }));
    if (c.genre !== 'id') return h('span', { class: 'mem-face definition' }, c.texte);
    const el = h('span', { class: 'mem-face identification' }); remplirNom(el, c); facesNom.push([el, c]); return el;
  };

  async function construire() {
    const photos = categorie === 'RV' ? photosVegetaux(await D.lireJSON('qui-est-ce.json').catch(() => null)) : new Map();
    cartes = construireCartes(choisies, { categorie, photos, melanger: table.melanger });
    const motif = dosDuModule(categorie);
    elements = cartes.map((c, i) => {
      const repere = h('span', { class: 'mem-repere' }, repereCarte(c.genre, c.genre === 'photo' ? i - nb : i));
      const dos = h('span', { class: ['mem-dos', motif && 'motif'], style: motif ? `background-image:url("${motif}")` : null }, motif ? null : '🍃', repere);
      return h('button', { type: 'button', class: ['mem-carte', c.genre === 'photo' ? 'photo' : 'identification'], 'aria-label': 'Carte cachée', onclick: () => cliquer(i) }, dos, face(c));
    });
    const titres = titresZones(cartes, categorie);
    const grilleG = h('div', { class: 'mem-grille' }, elements.slice(0, nb)), grilleD = h('div', { class: 'mem-grille' }, elements.slice(nb));
    // Les cartes prennent toute la place disponible (format A6), et se recalculent si la fenêtre change de taille.
    const observateur = new ResizeObserver(() => ajuster());
    function ajuster() {
      if (!conteneur.isConnected) { observateur.disconnect(); return; }
      for (const g of [grilleG, grilleD]) {
        const { clientWidth: L, clientHeight: H } = g;
        if (L < 20 || H < 20) continue;
        const d = disposition(g.children.length, L, H, 8);
        g.style.gridTemplateColumns = `repeat(${d.colonnes}, ${d.largeur}px)`;
        g.style.gridAutoRows = `${d.hauteur}px`;
        for (const el of g.children) { el.style.width = `${d.largeur}px`; el.style.height = `${d.hauteur}px`; }
      }
    }
    vider(conteneur, bandeau, h('div', { class: 'mem-zones' },
      h('section', { class: 'mem-zone identification' }, h('h3', {}, h('span', { class: 'mem-titre-zone' }, titres.gauche)), grilleG),
      h('section', { class: 'mem-zone photo' }, h('h3', {}, h('span', { class: 'mem-titre-zone' }, titres.droite)), grilleD), badgeTour), calque);
    observateur.observe(grilleG); observateur.observe(grilleD);
    ajuster();
    pret = true;
    if (seul) { bloque = false; dessinerBandeau('Trouve toutes les paires : une carte à gauche, une carte à droite.'); } else annonce();
    while (enAttente.length) appliquer(enAttente.shift());
  }

  vider(zone, conteneur);
  vider(conteneur, h('p', { class: 'doux' }, 'Préparation des cartes…'));
  construire();
}
