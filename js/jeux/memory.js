// Le Memory du site, sur le modèle de celui de l'Atelier (idée 156, demande d'Anthony du 09/12/2026) :
//  - à gauche les identifications (contour vert sapin), à droite les photos ou les définitions (contour bordeaux),
//    mélangées chacune de leur côté ; on retourne une carte de chaque côté ;
//  - au dos : le motif du module (memory-dos.js) et un repère en bas au centre : A, B, C… à gauche, 1, 2, 3… à droite ;
//  - après deux cartes : « La paire est-elle juste ? Oui / Non » — Oui et juste : +3 points, on rejoue (pour tous,
//    quel que soit le niveau des cartes : le niveau ne joue que sur le classement, idée 205) ;
//    Oui mais fausse : −1 point, au suivant ; Non : rien, au suivant (règles : memory-regles.js, copie de l'Atelier) ;
//  - SEUL (entraînement ; nouvelle règle d'Anthony du 13/12/2026) : après deux cartes, « C'est la bonne paire ? »
//    avec « ✅ C'est ça » / « ❌ Ce n'est pas ça ». Ce n'est pas ça : la paire se referme, sans aucun message (pas de
//    correction, même si c'était la bonne). C'est ça ET juste : la paire
//    reste découverte et un FEU D'ARTIFICE part ; c'est ça mais fausse : −1 point, elle se referme. Le nombre de coups
//    est en grand en haut ; les records (du module, et des chapitres joués) sont donnés à la fin (record-memory.js, dans petanque.js) ;
//  - avant chaque tour, en grand au milieu : « Au tour de … », avec les scores ;
//  - « LE GRAND FACE-À-FACE » (idée 337, 01/01/2027) : les cartes sont sur les côtés ; les deux cartes retournées
//    s'affichent EN GRAND au milieu, avec la question juste dessous (elle ne cache plus aucune carte). Décor en aplats
//    du site (memory-decor.js), tailles calculées (memory-disposition.js), styles dans css/memory.css ;
//  - bouton « Plein écran ».
// Table de jeu (27/11/2026) : même ordinateur, ou chacun sur le sien. Coups : { type: 'carte', k } et
// { type: 'reponse', dit }, avec le joueur et le numéro d'étape (un coup arrivé trop tard est ignoré).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { creerTable } from './table.js';
import { modele } from './tour-joueur.js';
import { creerPartie, auTourDe, repondre, repereCarte } from './memory-regles.js';
import { dispositionFaceAFace, tailleTexte } from './memory-disposition.js';
import { BROUETTE, fondMemory, personnageMemory } from './memory-decor.js';
import { construireCartes, photosVegetaux, titresZones } from './memory-cartes.js';
import { dosDuModule } from './memory-dos.js';
import { confettis, feuArtifice, lignesScores, tableauScores, top3 } from './memory-fete.js';
import { son } from './sons-jeux.js';
import { bruit } from './memory-sons.js';
import { personnages } from './personnages.js';
import { annoncerLancement } from './lancement.js';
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
  table.surCoup(c => (pret ? appliquer(c) : enAttente.push(c)));   // les coups arrivés pendant le chargement des photos

  const jardinier = personnages(joueurs.length, table.graine, table.avatars);   // le petit personnage de chaque joueur (idée 340)
  const moiNom = table.moi ? nomAffiche(table.moi) : null;   // les joueurs arrivent avec leur pseudo (petanque.js)
  const qui = () => auTourDe(partie);
  const indexDe = q => q.eleve?.id ?? 0;
  const aMoi = () => table.peutJouer(indexDe(qui()));
  // Le niveau des cartes affiché : en ligne, celui de l'élève de CET ordinateur ; sur le même écran, celui du joueur du tour.
  const indexMoi = () => Math.max(0, joueurs.indexOf(moiNom));
  const niveauVu = () => (niveaux ? niveaux[table.enLigne ? indexMoi() : indexDe(qui())] : null);
  const nomTour = () => { const q = qui(); return table.enLigne && q.titre === moiNom ? 'toi' : q.titre; };

  const conteneur = h('div', { class: 'mem-jeu', style: `--mem-decor:${fondMemory}` });
  const bandeau = h('div', { class: 'mem-bandeau', role: 'status', 'aria-live': 'polite' });
  const calque = h('div', { class: 'mem-calque', hidden: true });
  const duel = h('div', { class: 'mem-duel' });                                            // les deux cartes en grand
  const bulle = h('div', { class: 'mem-bulle', role: 'status', 'aria-live': 'polite' });   // la consigne, puis la question
  let bloque = true;   // une annonce est affichée sur CET ordinateur
  const montrer = contenu => { vider(calque, contenu); calque.hidden = false; bloque = true; };
  const cacher = () => { calque.hidden = true; bloque = false; };
  const effacer = () => { son('disparait'); cacher(); };   // l'élève ferme l'annonce : petit son (idée 335)

  // Le tableau des scores, comme dans l'Atelier : celui qui vient de marquer voit ses points monter et sa ligne remonter.
  const scores = () => { const d = dernier; dernier = null; const apres = lignesScores(partie.joueurs); return tableauScores(d?.avant ?? apres, apres, d?.cle ?? null, moiNom, { perso: jardinier, surPoint: pas => bruit(pas > 0 ? 'plus' : 'moins') }); };
  conteneur.addEventListener('fullscreenchange', () => { if (!finie) bruit(document.fullscreenElement ? 'grandir' : 'reduire'); });
  const pleinEcran = () => (document.fullscreenElement ? document.exitFullscreen() : conteneur.requestFullscreen?.())?.catch?.(() => {});
  // Idée 202 (11/12/2026, demande d'Anthony) : à plusieurs, chaque joueur a SA couleur ; celui dont c'est le tour a une
  // pastille qui brille et bouge (« 🎯 À toi de jouer ! ») et tout le tour de la fenêtre de jeu prend sa couleur.
  const COULEURS = ['#e63946', '#1d4ed8', '#f59e0b', '#059669', '#7c3aed', '#db2777', '#0891b2', '#65a30d'];
  const couleurDe = i => COULEURS[i % COULEURS.length];
  // La pastille de chaque joueur dans le bandeau (celle du joueur du tour est à sa couleur).
  const pastille = (j, i) => {
    const actif = i === indexDe(qui()), toi = table.enLigne && j.nom === moiNom;
    return h('span', { class: ['mem-joueur', actif && 'actif', actif && 'mem-tour'], style: `--couleur-joueur:${couleurDe(i)}` },
      jardinier(i), `${j.nom}${toi ? ' (toi)' : ''} : ${j.score}`);
  };
  // AU TÉLÉPHONE (Anthony, 01/01/2027) : deux grands noms sur la même ligne, celui qui joue, puis l'élève du téléphone
  // (ou le joueur suivant, quand c'est lui qui joue). Un appui les ouvre en très grand, avec tous les scores.
  function duo() {
    const tour = indexDe(qui()), proprietaire = indexMoi(), autre = tour === proprietaire ? (tour + 1) % joueurs.length : proprietaire;
    const carteNom = (i, joue) => {
      const j = partie.joueurs[i], toi = table.enLigne && i === proprietaire, etat = joue ? (toi ? '🎯 À toi !' : '🎯 joue') : toi ? 'toi' : tour === proprietaire ? 'ensuite' : '';
      return h('button', { type: 'button', class: ['mem-nom', joue && 'joue'], style: `--couleur-joueur:${couleurDe(i)}`, 'aria-label': `${j.nom}, ${j.score} pt. Agrandir les noms et les scores`, onclick: agrandir },
        jardinier(i), h('span', { class: 'sans-lignes' }, h('b', {}, j.nom), h('span', { class: 'etat' }, [etat, `${j.score} pt`].filter(Boolean).join(' · '))));
    };
    return h('div', { class: 'mem-duo' }, carteNom(tour, true), carteNom(autre, false));
  }
  function agrandir() {
    if (!calque.hidden) return;
    son('clic');
    montrer(h('div', { class: 'mem-annonce mem-agrandi' }, h('div', { class: 'mem-au-tour' }, finie ? 'Les scores' : 'C’est le tour de'),
      finie ? null : h('div', { class: 'mem-qui', style: `color:${couleurDe(indexDe(qui()))}` }, jardinier(indexDe(qui())), qui().titre),
      scores(), h('button', { type: 'button', class: 'bouton principal', onclick: effacer }, 'Fermer')));
    calque.querySelector('.principal')?.focus();
  }
  // L'étiquette « 🎯 À toi de jouer ! » : au milieu du bandeau, entre les joueurs et le nombre de paires.
  const badgeTour = h('div', { class: 'mem-badge-tour', hidden: true });
  function dessinerBadgeTour() {
    if (seul) return;
    const i = indexDe(qui()), j = partie.joueurs[i], toi = !table.enLigne || j.nom === moiNom;
    badgeTour.style.setProperty('--couleur-joueur', couleurDe(i));
    const nv = niveaux ? niveauCartes(niveaux[i]) : null;
    vider(badgeTour, jardinier(i), toi ? h('b', {}, '🎯 À toi de jouer !') : h('b', {}, '⏳ Attends ton tour'),
      h('span', {}, `${toi && table.enLigne ? 'toi' : j.nom}${nv ? ` · ${nv.icone} ${nv.nom}` : ''}`));
    badgeTour.hidden = false;
  }
  function dessinerBandeau() {
    if (niveaux) majFacesNom();
    if (!seul) {
      conteneur.classList.add('mem-a-plusieurs'); conteneur.style.setProperty('--couleur-tour', couleurDe(indexDe(qui())));
      for (const [k, v] of Object.entries(modele(couleurDe(indexDe(qui()))))) conteneur.style.setProperty(k, v);   // le terrain aux couleurs du joueur
      dessinerBadgeTour();
    }
    vider(bandeau,
      seul ? [h('span', { class: 'mem-coups-seul', 'aria-label': `${coups} coups joués` }, '🎯 ', h('b', {}, coups), ` coup${coups > 1 ? 's' : ''}`), h('span', { class: 'mem-joueur actif' }, jardinier(0), `${partie.joueurs[0].score} pt`)]
        : partie.joueurs.map(pastille),
      seul ? null : duo(),
      !seul && partie.joueurs.length >= 3 ? top3(partie.joueurs) : null,
      seul ? null : badgeTour,
      h('span', { class: 'mem-compte' }, seul ? `${trouvees} / ${nb} paires` : `${trouvees} / ${nb} paires · ${coups} coup${coups > 1 ? 's' : ''}`),
      seul ? null : h('button', { type: 'button', class: 'bouton secondaire petit mem-loupe', 'aria-label': 'Agrandir les noms et les scores', title: 'Agrandir les noms et les scores', onclick: agrandir }, '🔍'),
      h('button', { type: 'button', class: 'bouton secondaire petit', 'aria-label': 'Plein écran', title: 'Plein écran', onclick: pleinEcran }, '⛶', h('span', { class: 'mem-mot-plein' }, ' Plein écran')));
  }

  // Le milieu : les deux grandes cartes (ou leur place vide) et la bulle (la consigne, ou « X joue… » en ligne).
  const grandes = { id: null, photo: null };
  function dessinerMilieu() {
    for (const genre of ['id', 'photo']) {
      const k = ouvertes.find(x => cartes[x].genre === genre) ?? null, avant = grandes[genre];
      if (avant && avant.k === k) continue;   // déjà affichée : elle ne bouge pas quand l'autre arrive
      const cote = genre === 'id' ? 'identification' : 'photo';
      const el = k === null ? h('div', { class: ['mem-grande', cote, 'attend'] }, genre === 'id' ? 'Une carte à gauche' : 'Une carte à droite')
        : h('div', { class: ['mem-grande', cote] }, face(cartes[k], true), h('span', { class: 'mem-numero' }, repereDe(k)));
      if (avant) avant.el.replaceWith(el); else duel.append(el);
      grandes[genre] = { k, el };
    }
    if (enQuestion) return;   // la question arrive dans la bulle
    vider(bulle, h('div', { class: 'mem-consigne' }, finie ? 'Toutes les paires sont trouvées !' : !aMoi() ? `${qui().titre} joue…`
      : ouvertes.length ? 'Retourne une carte de l’autre côté.' : 'Retourne une carte de chaque côté.'));
  }

  // En grand au milieu, avant chaque tour (à plusieurs). Seul : le message va dans la bulle, sous les grandes cartes.
  function annonce(texteHaut = null, classeHaut = '') {
    dessinerBandeau();
    dessinerMilieu();
    if (seul) { if (texteHaut) vider(bulle, h('div', { class: 'mem-consigne' }, texteHaut)); cacher(); return; }
    const toi = nomTour() === 'toi';
    montrer(h('div', { class: 'mem-annonce' },
      texteHaut ? h('div', { class: ['mem-resultat', classeHaut] }, texteHaut) : null,
      h('div', { class: 'mem-au-tour' }, toi ? 'À toi de jouer !' : 'Au tour de'),
      toi ? null : h('div', { class: 'mem-qui', style: `color:${couleurDe(indexDe(qui()))}` }, jardinier(indexDe(qui())), qui().titre),
      scores(),
      h('button', { type: 'button', class: 'bouton principal', onclick: effacer }, 'C’est parti !')));
    calque.querySelector('.principal')?.focus();
  }

  // Le personnage du bas saute de joie quand la paire est juste (pas en mode calme : css/memory.css).
  const personnage = h('div', { class: 'mem-personnage', 'aria-hidden': 'true', html: personnageMemory() });
  const sauter = () => { personnage.classList.remove('joie'); void personnage.offsetWidth; personnage.classList.add('joie'); };

  let arreterFeu = null;   // seul : le feu d'artifice en cours s'arrête dès qu'on reclique sur une carte (Anthony, 13/12/2026)
  function cliquer(k) {
    arreterFeu?.(); arreterFeu = null;
    if (!pret || finie || bloque || enQuestion || !aMoi()) return;
    const c = cartes[k];
    if (c.trouvee || ouvertes.includes(k)) return;
    // Deuxième carte : forcément de l'autre côté (une identification + une photo ou une définition).
    if (ouvertes.length === 1 && cartes[ouvertes[0]].genre === c.genre) { const el = elements[k]; el.classList.remove('refus'); void el.offsetWidth; el.classList.add('refus'); bruit('refus'); return; }
    table.coup({ type: 'carte', k, joueur: indexDe(qui()), etape });
  }

  function appliquer(c) {
    if (finie || c.joueur !== indexDe(qui()) || c.etape !== etape) return;   // coup arrivé trop tard : ignoré
    if (c.type === 'carte') {
      const carte = cartes[c.k];
      if (!carte || enQuestion || carte.trouvee || ouvertes.includes(c.k) || (ouvertes.length === 1 && cartes[ouvertes[0]].genre === carte.genre)) return;
      etape++;
      bruit(carte.genre === 'id' ? 'gauche' : 'droite');
      elements[c.k].classList.add('ouverte'); elements[c.k].setAttribute('aria-label', carte.genre === 'id' ? (t => t.titre ?? t.latin)(texteCarte(carte, niveauVu() ?? 'facile')) : carte.texte ?? carte.alt);
      ouvertes.push(c.k);
      if (ouvertes.length === 2) { coups++; enQuestion = true; vider(bulle, h('div', { class: 'mem-consigne' }, 'Regarde bien les deux cartes…')); }
      dessinerMilieu();
      if (ouvertes.length < 2) return;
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
        sauter();
        if (seul) arreterFeu = feuArtifice(conteneur, 2, { court: true }); else confettis(conteneur);
        if (trouvees === nb) return terminer();   // la page du bilan a son propre son
        bruit(seul ? 'bonds' : 'paire', 150);   // après le son du bouton « Oui »
        if (seul) { annonce(`🎆 Bravo, c'est la bonne paire ! +${r.points} points`); return; }
        dessinerBandeau(); dessinerMilieu();
        montrer(h('div', { class: 'mem-annonce' }, h('div', { class: 'mem-resultat juste bravo' }, `🎉 Paire juste : +${r.points} points !`),
          h('div', {}, nomTour() === 'toi' ? 'Tu rejoues.' : `${avant} rejoue.`), scores(), h('button', { type: 'button', class: 'bouton principal', onclick: effacer }, 'Continuer')));
        calque.querySelector('.principal')?.focus();
      } else {
        paire.forEach(j => { elements[j].classList.remove('ouverte'); elements[j].setAttribute('aria-label', 'Carte cachée'); });
        if (c.dit) setTimeout(() => son('faux'), 150); else bruit('referme', 150);
        // Seul, « Ce n'est pas ça » : la paire se referme SANS message (pas de correction, demande d'Anthony du 13/12/2026).
        annonce(c.dit ? `${seul ? 'Ce n’est pas la bonne paire' : 'Paire fausse'} : −1 point.` : null, 'faux');
      }
    }
  }

  // « La paire est-elle juste ? » : seul le joueur dont c'est le tour répond (les autres voient la question).
  function question() {
    if (!enQuestion) return;
    bruit('question');
    const repondreCoup = dit => { bruit(dit ? 'oui' : 'non'); table.coup({ type: 'reponse', dit, joueur: indexDe(qui()), etape }); };
    vider(bulle, h('div', { class: 'mem-question' }, h('div', { class: 'mem-question-texte' }, seul ? 'C’est la bonne paire ?' : 'La paire est-elle juste ?'),
      aMoi() ? h('div', { class: 'mem-boutons' },
        h('button', { type: 'button', class: 'bouton principal', onclick: () => repondreCoup(true) }, seul ? '✅ C’est ça' : 'Oui'),
        h('button', { type: 'button', class: 'bouton secondaire', onclick: () => repondreCoup(false) }, seul ? '❌ Ce n’est pas ça' : 'Non'))
        : h('p', { class: 'doux' }, `${qui().titre} répond…`)));   // sous les deux grandes cartes : rien n'est caché
  }

  function terminer() {
    finie = true;
    arreterFeu?.();
    cacher();
    dessinerBandeau(); dessinerMilieu();
    if (document.fullscreenElement === conteneur) document.exitFullscreen().catch(() => {});
    const points = partie.joueurs.map(j => j.score);
    fin(points, { coups, paires: nb, detail: `Toutes les paires en ${coups} coups${seul ? ` · ${points[0]} points` : ''}` });
  }

  // La carte du nom selon le niveau affiché ; redessinée quand le tour change (même écran) : idée 205.
  const facesNom = [];
  const remplirNom = (el, c) => {
    const x = texteCarte(c, niveauVu() ?? 'facile');
    el.style.setProperty('--t-nom', tailleTexte(x.titre ?? x.latin, 0.17)); el.style.setProperty('--t-latin', tailleTexte(x.latin, 0.127, 0.52));
    vider(el, x.titre ? h('b', {}, x.titre) : null, x.latin ? h(x.titre ? 'i' : 'b', { class: x.titre ? null : 'latin-seul' }, x.latin) : null);
  };
  const majFacesNom = () => { for (const [el, c] of facesNom) remplirNom(el, c); };
  const repereDe = k => repereCarte(cartes[k].genre, cartes[k].genre === 'photo' ? k - nb : k);
  const tailleDefinition = t => Math.min(tailleTexte(t, 0.11), +(1.15 / Math.sqrt(Math.max(1, String(t).length))).toFixed(3));
  // grand : la carte du milieu (refaite à chaque coup : pas besoin de la suivre quand le tour change).
  const face = (c, grand = false) => {
    if (c.image) return h('span', { class: 'mem-face photo' }, h('img', { src: c.image, alt: grand ? 'Photo à reconnaître' : '' }));
    if (c.genre !== 'id') return h('span', { class: 'mem-face definition', style: `--t-def:${tailleDefinition(c.texte)}` }, h('span', {}, c.texte));
    const el = h('span', { class: 'mem-face identification sans-lignes' }); remplirNom(el, c); if (!grand) facesNom.push([el, c]); return el;
  };

  async function construire() {
    const photos = categorie === 'RV' ? photosVegetaux(await D.lireJSON('qui-est-ce.json').catch(() => null)) : new Map();
    cartes = construireCartes(choisies, { categorie, photos, melanger: table.melanger });
    const motif = dosDuModule(categorie);
    elements = cartes.map((c, i) => {
      const repere = h('span', { class: 'mem-repere' }, repereDe(i));
      const dos = h('span', { class: ['mem-dos', motif && 'motif'], style: motif ? `background-image:url("${motif}")` : null }, motif ? null : '🍃', repere);
      return h('button', { type: 'button', class: ['mem-carte', c.genre === 'photo' ? 'photo' : 'identification'], 'aria-label': 'Carte cachée', onclick: () => cliquer(i) }, dos, face(c),
        h('span', { class: 'mem-place', 'aria-hidden': 'true' }, repereDe(i)), h('span', { class: 'mem-coche', 'aria-hidden': 'true' }, '✓'));
    });
    const titres = titresZones(cartes, categorie);
    const grilleG = h('div', { class: 'mem-grille' }, elements.slice(0, nb)), grilleD = h('div', { class: 'mem-grille' }, elements.slice(nb));
    // Les tailles suivent la fenêtre : petites cartes sur les côtés, grandes cartes au milieu.
    const corps = h('div', { class: 'mem-zones' });
    const observateur = new ResizeObserver(() => requestAnimationFrame(ajuster));
    let dernieres = '';
    function ajuster() {
      if (!conteneur.isConnected) { observateur.disconnect(); return; }
      const place = document.fullscreenElement === conteneur ? innerHeight : Math.max(440, innerHeight - 200);
      const L = corps.clientWidth, H = Math.max(330, place - bandeau.offsetHeight - 24);
      if (L < 20) return;
      const d = dispositionFaceAFace(nb, L, H), cle = JSON.stringify(d);
      if (cle === dernieres) return;
      dernieres = cle;
      conteneur.classList.toggle('mem-debout', d.debout);
      conteneur.classList.toggle('mem-a-cote', d.aCote);
      conteneur.classList.toggle('mem-petites', d.petite.largeur < 62);
      const px = { '--lp': d.petite.largeur, '--hp': d.petite.hauteur, '--lg': d.grande.largeur, '--hg': d.grande.hauteur, '--scene': d.scene };
      conteneur.style.setProperty('--colonnes', d.petite.colonnes);
      for (const [k, v] of Object.entries(px)) conteneur.style.setProperty(k, `${v}px`);
    }
    vider(corps,
      h('section', { class: 'mem-zone identification' }, h('h3', {}, h('span', { class: 'mem-titre-zone' }, titres.gauche)), grilleG),
      h('div', { class: 'mem-milieu' }, duel, h('div', { class: 'mem-bas' },
        h('div', { class: 'mem-brouette', 'aria-hidden': 'true', html: BROUETTE }), bulle, personnage)),
      h('section', { class: 'mem-zone photo' }, h('h3', {}, h('span', { class: 'mem-titre-zone' }, titres.droite)), grilleD));
    vider(conteneur, bandeau, corps, calque);
    dessinerMilieu();
    ajuster();
    observateur.observe(conteneur); observateur.observe(bandeau);
    ajuster();
    pret = true;
    dessinerBandeau();
    annoncerLancement(conteneur, { joueurs, qui: indexDe(qui()), table, quandParti: () => { bloque = false; } });
    while (enAttente.length) appliquer(enAttente.shift());
  }

  vider(zone, conteneur);
  vider(conteneur, h('p', { class: 'doux' }, 'Préparation des cartes…'));
  construire();
}
