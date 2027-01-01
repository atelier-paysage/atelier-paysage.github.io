// Le village (accueil de l'élève), en plein écran : la forêt au centre, les bâtiments des modules autour.
// Les compteurs et les boutons sont posés sur le paysage (pas dans une page à part) ; la pépinière, le « À faire »,
// la liste des bâtiments et les règles s'ouvrent dans un panneau par-dessus le village.
// L'élève gagne des feuilles en travaillant, les dépense pour planter, décorer et tracer des allées ;
// un clic sur un végétal ou un décor ouvre une petite bulle : déplacer, ou retirer (feuilles rendues).
// Les retards font jaunir la forêt ; un document administratif demandé déclenche une tempête.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import * as J from '../jeu/regles.js';
import { dessinerVillage, CADRE, lienBatiment, N as tailleTerrain } from '../jeu/scene.js';
import { demarrerVisiteurs } from '../jeu/visiteurs.js';
import { dessinArbre } from '../jeu/arbres.js';
import { dessinObjet } from '../jeu/objets.js';
import { dessinerAllee } from '../jeu/allees.js';
import { annoncer } from '../jeu/annonce.js';
import { activerVue } from '../jeu/vue.js';
import { empiler } from '../jeu/empiler.js';
import { nombreARevoir } from '../jeu/leitner.js';
import { modeCalme, modeNuit } from '../affichage.js';
import { badgesDe, nouveauxBadges, medaille, NIVEAUX } from '../jeu/badges.js';
import { vitrineDe } from './badges.js';
import { lancerVisite, visiteSiPremiereFois } from '../visite.js';
import { ouvrirCommentaire } from '../commentaire.js';
import { planter } from '../jeu/planter/planter.js';
import { completeFaite, plantationActive } from '../jeu/planter/premiere-du-jour.js';
import { exerciceProfVoulu, changerExerciceProf } from '../jeu/planter/exercice-prof.js';
import { apparencesActives, dessinsPoses } from '../jeu/apparences.js';
import { ongletBatiments } from './village-apparences.js';
import { FORMES } from '../jeu/especes-nouvelles.js';
import { implanter } from '../jeu/implanter.js';
import { bilanFait, FEUILLES_BILAN } from '../bilan.js';

// Notification du bilan fermée pendant cette ouverture du site (revient au prochain chargement).
let bilanFermeIci = false;

// La visite guidée du village (bulles une par une, lecture à voix haute possible). Phrases courtes, tutoiement.
const VISITE_VILLAGE = [
  { icone: '👋', titre: 'Bienvenue dans ton village !', texte: 'Ici, tu travailles tes cours et tu fais pousser ta forêt. Je te montre tout, en quelques bulles.' },
  { icone: '🍃', titre: 'Tes feuilles', cible: '.compteur.feuilles', texte: 'Tu gagnes des feuilles en lisant tes cours et en réussissant tes exercices. Elles servent à planter et à décorer.' },
  { icone: '💚', titre: 'La santé de ta forêt', cible: '.compteur.sante', texte: 'Si tu es en retard sur un exercice, ta forêt jaunit. Rattrape-le : elle reverdit.' },
  { icone: '🌳', titre: 'Ta forêt', texte: 'Au centre du village, c\'est ta forêt. Touche une plante pour la déplacer ou la retirer. Clic droit : sa fiche.' },
  { icone: '🌱', titre: 'Planter et décorer', cible: '.hud-bas .bouton-rond:nth-child(1)', texte: 'Ouvre la pépinière : fleurs, arbustes, arbres, statues, allées. De nouvelles plantes arrivent quand tu travailles.' },
  { icone: '📋', titre: 'À faire', cible: '.hud-bas .bouton-rond:nth-child(2)', texte: 'Ici, tes exercices à faire et leur date. Le chiffre rouge dit combien il en reste.' },
  { icone: '🏡', titre: 'Les bâtiments', cible: '.hud-bas .bouton-rond:nth-child(5)', texte: 'Chaque bâtiment est un module : MP1, MP2, MP3, MP4. Un « ! » orange veut dire : un cours t\'attend.' },
  { icone: '❗', titre: 'Un cours t\'attend', cible: '.alerte-batiment.cours-a-faire', texte: 'Ce « ! » est au-dessus du bâtiment où tu as un cours à faire. Touche le bâtiment pour y aller.' },
  { icone: '🎯', titre: 'Jouer', cible: '.hud-bas .bouton-rond:nth-child(3)', texte: 'Au terrain de pétanque : des jeux à deux pour réviser, et des classements.' },
  { icone: '📈', titre: 'Ma progression', cible: '.hud-bas .bouton-rond:nth-child(6)', texte: 'Tu vois ce que tu as appris, cours par cours, et ce qu\'il reste à travailler.' },
  { icone: '🔍', titre: 'Se déplacer', cible: '.commandes-vue', texte: 'Fais glisser le village avec la souris ou le doigt. Zoome avec + et −, ou avec la molette.' },
  { icone: '❓', titre: 'Besoin d\'aide ?', cible: '.hud-bas .aide-village', texte: 'Touche « Aide » quand tu veux : je te remontre tout, bulle par bulle.' },
];

const dateCourte = iso => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const ONGLETS = [['fleurs', '🌸 Fleurs'], ['arbustes', '🌿 Arbustes'], ['arbres', '🌳 Arbres'], ['decor', '⛲ Décor'], ['art', '🏛️ Œuvres d\'art'], ['allees', '🧱 Allées'], ['batiments', '🏠 Bâtiments']];
let debloquesVus = null;       // { code, liste } : végétaux débloqués au dernier affichage (pour annoncer les nouveautés)
let fuiteAnnoncee = null;     // code de l'élève à qui l'on a déjà dit que les animaux fuient (une fois par visite)
let tailleVue = null;          // taille de la forêt au dernier affichage (pour annoncer qu'elle s'agrandit)

// La fête d'un nouveau badge : la médaille au centre de l'écran, quelques secondes.
function feterBadges(badges) {
  const b = [...badges].sort((x, y) => y.niveau - x.niveau)[0];
  const fete = h('div', { class: 'fete-badge', role: 'status' },
    h('div', { html: medaille(b, 120) }),
    h('strong', {}, badges.length > 1 ? `${badges.length} nouveaux badges !` : 'Nouveau badge !'),
    h('span', {}, `${b.nom} · ${NIVEAUX[b.niveau].nom}`),
    h('a', { class: 'bouton secondaire', href: '#/badges' }, 'Voir ma vitrine'));
  document.body.append(fete);
  const fermer = () => fete.remove();
  fete.addEventListener('click', fermer);
  setTimeout(fermer, 5000);
}

export async function afficher(main) {
  document.body.classList.add('immersif');
  const code = D.codeConnecte();
  const village = await D.village();
  const coursListe = await D.tousLesCours();
  // Mode nuit ou mode calme changé : on redessine le village (tant qu'on est dessus).
  const surAffichage = () => { if (main.querySelector('svg.village')) rendre(); };
  addEventListener('site:affichage', surAffichage);
  addEventListener('hashchange', () => removeEventListener('site:affichage', surAffichage), { once: true });
  let mode = null;             // null | 'vegetal' | 'objet' | 'allee' | 'deplacement'
  let haieMere = null;         // la haie dont l'élève choisit la forme (taillée ou souple)
  let choix = null;            // clé choisie dans la pépinière (végétal, décor ou matière d'allée)
  let cible = null;            // élément en cours de déplacement
  let bulle = null;            // { type: 'element' | 'allee', donnees, x, y } : la petite fenêtre ouverte
  let posees = 0;              // cases d'allée posées pendant ce tracé
  let nouveau = null;          // dernier élément posé (petite animation)
  let voirBatiment = null;     // après l'achat d'un bâtiment : la vue va dessus, et il se construit
  let allerForet = false;      // après un choix dans la pépinière : la vue va sur la forêt
  let infoOuverte = false;     // l'explication de la pépinière (bouton « i » jaune), fermée au départ
  let panneau = null;          // panneau ouvert : 'pepiniere' | 'afaire' | 'batiments' | 'regles'
  let onglet = 'arbres';

  const finirMode = () => { mode = null; choix = null; cible = null; posees = 0; };

  async function rendre() {
    const liste = await J.aFaire(code, coursListe);
    const aReviser = await nombreARevoir(code);          // boîte de Leitner : les cartes du jour
    const badges = await badgesDe(code);                 // badges : la vitrine (3) et les nouveaux à annoncer
    const gagnesBadges = D.profRegarde() ? [] : nouveauxBadges(code, badges);   // pas de fenêtre de badges quand le professeur regarde
    const sante = J.sante(liste);
    const arbres = J.arbres(code);
    const { allees } = J.etatForet(code);
    const solde = J.solde(code);
    const gagnees = J.feuillesGagnees(code);
    const z = J.zoneDe(code);
    const fatigue = (100 - sante.valeur) / 100;
    const demandes = D.demandesEnAttente(code);
    const retards = liste.filter(x => x.enRetard), prochains = liste.filter(x => !x.fait && !x.enRetard).slice(0, 4);
    const ouvrir = nom => { haieMere = null; panneau = panneau === nom ? null : nom; bulle = null; rendre(); };
    // Les cours à travailler, par bâtiment : un cours jamais ouvert, ou qui a encore des exercices à faire.
    const actions = D.actionsDe(code);
    const aTravaillerPar = {}, coursATravailler = new Map();
    for (const c of coursListe) {
      if (!c.mp) continue;
      const nouveauCours = !actions.some(a => a.cours === c.id);
      const exos = liste.filter(x => x.cours.id === c.id && !x.fait).length;
      if (nouveauCours || exos) { aTravaillerPar[c.mp] = (aTravaillerPar[c.mp] ?? 0) + 1; coursATravailler.set(c.id, { nouveau: nouveauCours, exos }); }
    }
    const totalATravailler = Object.values(aTravaillerPar).reduce((a, b) => a + b, 0);

    const apparences = await dessinsPoses(code);         // les bâtiments achetés avec des feuilles (idée 323)
    const scene = h('div', { class: ['scene', `sante-${sante.cle}`, demandes.length && 'en-tempete'], html: dessinerVillage({ batiments: village.batiments, arbres, allees, fatigue, mode, cible, nouveau, tempete: demandes.length > 0, agrandissements: z.anneaux, apparences, choix, notifications: aTravaillerPar,
      fuite: sante.valeur < 50 ? (fuiteAnnoncee === code ? 'partie' : 'depart') : null }) });

    // ——— Construire : poser, déplacer, paver ———
    async function surCase(el) {
      const x = Number(el.dataset.x), y = Number(el.dataset.y);
      if (mode === 'vegetal' || mode === 'objet') {
        // On reste en mode plantation : chaque case touchée reçoit un exemplaire, jusqu'à « Terminer ».
        const e = J.CATALOGUE[choix], estObjet = mode === 'objet';
        if (J.solde(code) < e.prix) { annoncer('Plus assez de feuilles 🍃'); return; }
        // Un végétal se plante avec les vrais gestes (idée 318). Pas quand le professeur regarde ou intervient chez un élève.
        let facon = null;
        if (!estObjet && plantationActive(code) && !D.regard()) {
          facon = await planter({ espece: choix, premiere: !completeFaite(D.actionsDe(code)) });
          if (!main.contains(scene)) return;                     // l'élève est parti sur une autre page
          if (!facon) { annoncer('Plantation annulée'); return; }
          if (J.solde(code) < e.prix) { annoncer('Plus assez de feuilles 🍃'); return; }
        }
        nouveau = D.noterAction({ type: 'plantation', espece: choix, x, y, cout: e.prix, ...(facon ? { facon } : {}) }).id;
        posees++; await rendre();
        annoncer(estObjet ? `${e.nom} : c'est installé !` : `${e.nom} : c'est planté ! 🌱`);
      } else if (mode === 'deplacement') {
        D.noterAction({ type: 'deplacement', cible: cible.id, x, y });
        nouveau = cible.id; finirMode(); await rendre();
        annoncer('Déplacé !');
      } else if (mode === 'allee') {
        const m = J.MATIERES[choix];
        if (J.solde(code) < m.prix) { annoncer('Plus assez de feuilles 🍃'); return; }
        D.noterAction({ type: 'allee', matiere: choix, x, y, cout: m.prix });
        posees++; await rendre();
      }
    }
    function ouvrirBulle(evenement, type, donnees) {
      const r = scene.getBoundingClientRect();
      bulle = { type, donnees, x: Math.min(r.width - 270, Math.max(10, evenement.clientX - r.left - 130)), y: Math.min(r.height - 300, Math.max(70, evenement.clientY - r.top - 250)) };
      rendre();
    }
    // Clic droit (ou appui long) sur un végétal, un décor ou une allée : la fiche d'information.
    scene.addEventListener('contextmenu', e => {
      if (mode) return;
      const el = e.target.closest('.element'), al = e.target.closest('.case-allee');
      if (!el && !al) return;
      e.preventDefault();
      if (el) { const a = arbres.find(x => x.id === el.dataset.id); if (a) ouvrirBulle(e, 'element', a); }
      else { const a = allees.find(x => x.x === Number(al.dataset.x) && x.y === Number(al.dataset.y)); if (a) ouvrirBulle(e, 'allee', a); }
    });
    scene.addEventListener('click', e => {
      const c = e.target.closest('.case-libre');
      if (c) { surCase(c); return; }
      if (mode) return;
      // Un panneau ouvert (pépinière, À faire…) se ferme quand on touche la carte ailleurs.
      if (panneau && !e.target.closest('.panneau, .info-pepiniere, .hud, .commandes-vue, .bulle-element')) { panneau = null; rendre(); return; }
      const el = e.target.closest('.element');
      if (el) { const a = arbres.find(x => x.id === el.dataset.id); if (a) ouvrirBulle(e, 'element', a); return; }
      const al = e.target.closest('.case-allee');
      if (al) { const a = allees.find(x => x.x === Number(al.dataset.x) && x.y === Number(al.dataset.y)); if (a) ouvrirBulle(e, 'allee', a); return; }
      if (bulle && !e.target.closest('.bulle-element')) { bulle = null; rendre(); }
    });
    scene.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const t = e.target.closest('.case-libre, .element, .case-allee');
      if (!t) return;
      e.preventDefault();
      const r = t.getBoundingClientRect();
      t.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
    });

    // ——— La petite bulle d'un élément ———
    let fenetreBulle = null;
    if (bulle) {
      const fermer = () => { bulle = null; rendre(); };
      if (bulle.type === 'element') {
        const a = bulle.donnees, info = J.CATALOGUE[a.espece] ?? { nom: a.espece };
        const rendu = J.remboursement(a.cout);
        const jours = Math.max(0, Math.floor((Date.now() - new Date(a.date)) / 86400000));
        const age = jours === 0 ? 'aujourd\'hui' : jours === 1 ? 'hier' : `il y a ${jours} jours`;
        const ligne = (titre, ...texte) => h('div', { class: 'ligne-info' }, h('span', { class: 'doux' }, titre), h('span', {}, ...texte));
        const infos = a.objet
          ? [ligne('Installé', age)]
          : [ligne('Âge', `planté ${age}`),
            ligne('Taille', J.STADES[a.stade].nom, a.resteAvantStade ? h('span', { class: 'doux petit' }, ` · encore ${a.resteAvantStade} 🍃 gagnées pour grandir`) : ''),
            sante.retards ? h('button', { type: 'button', class: 'lien-retards', onclick: () => { bulle = null; panneau = 'afaire'; rendre(); } },
              `🍂 ${sante.retards} exercice${sante.retards > 1 ? 's' : ''} en retard ${sante.retards > 1 ? 'le font' : 'le fait'} jaunir : voir lesquels`) : null];
        fenetreBulle = h('div', { class: 'bulle-element', role: 'dialog', 'aria-label': info.nom, style: `left:${bulle.x}px;top:${bulle.y}px` },
          h('button', { type: 'button', class: 'fermer-bulle', 'aria-label': 'Fermer', onclick: fermer }, '✕'),
          h('strong', {}, info.nom),
          h('div', { class: 'infos-bulle' }, infos),
          h('div', { class: 'actions-bulle' },
            h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { mode = 'deplacement'; cible = a; bulle = null; rendre(); } }, '✥ Déplacer'),
            h('button', { type: 'button', class: 'bouton danger', title: 'La moitié du prix est rendue (arrondie en dessous)', onclick: async () => {
              D.noterAction({ type: 'retrait', cible: a.id });
              bulle = null; await rendre();
              annoncer(rendu ? `+${rendu} 🍃 rendue${rendu > 1 ? 's' : ''}` : 'Retiré');
            } }, `Supprimer · +${rendu} 🍃`)));
      } else {
        const a = bulle.donnees, m = J.MATIERES[a.matiere];
        fenetreBulle = h('div', { class: 'bulle-element', role: 'dialog', 'aria-label': 'Allée', style: `left:${bulle.x}px;top:${bulle.y}px` },
          h('button', { type: 'button', class: 'fermer-bulle', 'aria-label': 'Fermer', onclick: fermer }, '✕'),
          h('strong', {}, `Allée : ${m?.nom.toLowerCase() ?? a.matiere}`),
          h('div', { class: 'actions-bulle' },
            h('button', { type: 'button', class: 'bouton danger', onclick: async () => {
              D.noterAction({ type: 'allee-retrait', x: a.x, y: a.y });
              bulle = null; await rendre(); annoncer(`+${a.cout} 🍃 rendue${a.cout > 1 ? 's' : ''}`);
            } }, `Retirer cette case · +${a.cout} 🍃`)));
      }
    }

    // ——— Le haut : nom de la forêt et compteurs, posés sur le ciel ———
    const nbVegetaux = arbres.filter(a => !a.objet).length;
    // Sur téléphone, les badges sont dans la barre du bas, qu'on fait glisser (demande d'Anthony, 31/12/2026).
    const petitEcran = matchMedia('(max-width: 700px), (max-height: 500px)').matches, vitrine = vitrineDe(code, badges);
    const hudHaut = h('div', { class: 'hud hud-haut' },
      h('div', { class: 'titre-village' }, h('h1', {}, 'Ma forêt'), h('span', {}, village.nom)),
      h('div', { class: 'compteurs' },
        h('div', { class: 'compteur feuilles', title: 'Tes feuilles' }, h('span', { class: 'icone' }, '🍃'), h('span', { class: 'gros' }, J.afficherFeuilles(solde))),
        h('div', { class: 'compteur', title: 'Tes végétaux' }, h('span', { class: 'icone' }, '🌳'), h('span', { class: 'gros' }, nbVegetaux)),
        h('div', { class: ['compteur', 'sante', sante.cle], title: sante.texte },
          h('span', { class: 'icone' }, sante.valeur >= 100 ? '💚' : sante.valeur >= 50 ? '💛' : '🍂'),
          h('span', { class: 'texte-sante' },
            h('span', { class: 'petit' }, sante.texte),
            h('span', { class: 'jauge', role: 'meter', 'aria-valuenow': sante.valeur, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Santé de la forêt' }, h('span', { style: `width:${sante.valeur}%` })))),
        petitEcran ? null : h('a', { class: 'compteur vitrine-village', href: '#/badges', title: 'Ma vitrine de badges' },
          vitrine.length ? vitrine.map(b => h('span', { html: medaille(b, 30) })) : h('span', { class: 'icone' }, '🏅'))));

    // ——— Alerte tempête : un document administratif est demandé ———
    const alerteTempete = demandes.length ? h('a', { class: 'hud alerte-tempete', href: '#/batiment/admin', role: 'alert' },
      h('span', { class: 'icone', 'aria-hidden': 'true' }, '⛈️'),
      h('span', {}, h('strong', {}, 'Tempête sur le village !'), h('br'),
        `Ton professeur te demande : ${demandes.map(d => `« ${d.document} »`).join(', ')}. Va vite au secrétariat pour la calmer.`)) : null;

    // ——— Agrandir la forêt : proposé quand elle est remplie au tiers, payant (un peu plus cher à chaque fois) ———
    let agrandir = null;
    if (z.proposable && !mode) {
      const manque = z.prix - solde;
      // Repliable : une fois repliée, il ne reste qu'une petite pastille « 🌳 Agrandir » sous les compteurs (mémorisé).
      let replie = false;
      try { replie = localStorage.getItem(`site.agrandirReplie.${code}`) === '1'; } catch { /* rien */ }
      const plier = v => { try { localStorage.setItem(`site.agrandirReplie.${code}`, v ? '1' : '0'); } catch { /* rien */ } rendre(); };
      agrandir = replie
        ? h('button', { type: 'button', class: 'hud pastille-agrandir', title: 'Agrandir ma forêt', onclick: () => plier(false) }, '🌳 Agrandir', h('span', { class: 'point-nouveau', 'aria-hidden': 'true' }))
        : h('div', { class: 'hud proposition-agrandir', role: 'status' },
          h('span', { class: 'icone', 'aria-hidden': 'true' }, '🌳'),
          h('span', {}, h('strong', {}, 'Ta forêt est bien remplie !'), h('br'),
            `Agrandis-la d'une rangée tout autour : ${z.taille + 2} × ${z.taille + 2} cases.`),
          h('button', { type: 'button', class: 'bouton', disabled: manque > 0, onclick: async () => {
            if (J.solde(code) < z.prix) { annoncer('Plus assez de feuilles 🍃'); return; }
            D.noterAction({ type: 'agrandissement', anneau: z.anneaux + 1, cout: z.prix });
            allerForet = true; await rendre();
          } }, manque > 0 ? `🍃 ${z.prix} · encore ${manque}` : `Agrandir · 🍃 ${z.prix}`),
          h('button', { type: 'button', class: 'replier', title: 'Replier', 'aria-label': 'Replier la proposition', onclick: () => plier(true) }, '▴'));
    }

    // ——— Le bas : les boutons ronds, comme dans un jeu ———
    const bouton = (nom, icone, texte, badge) => h('button', { type: 'button', class: ['bouton-rond', panneau === nom && 'actif'], 'aria-pressed': panneau === nom ? 'true' : 'false', onclick: () => ouvrir(nom) },
      h('span', { class: 'icone', 'aria-hidden': 'true' }, icone), h('span', { class: 'texte' }, texte), badge ? h('span', { class: 'badge' }, badge) : null);
    const hudBas = h('nav', { class: 'hud hud-bas', 'aria-label': 'Actions du village' },
      bouton('pepiniere', '🌳', 'Ma forêt'),
      bouton('afaire', '📋', 'À faire', (retards.length + prochains.length + (aReviser ? 1 : 0)) || null),
      h('a', { class: 'bouton-rond', href: '#/petanque' }, h('span', { class: 'icone', 'aria-hidden': 'true' }, '🎯'), h('span', { class: 'texte' }, 'Jouer')),
      h('a', { class: 'bouton-rond', href: '#/outils' }, h('span', { class: 'icone', 'aria-hidden': 'true' }, '🧰'), h('span', { class: 'texte' }, 'Outils')),
      bouton('batiments', '🏡', 'Bâtiments', demandes.length ? '!' : totalATravailler || null),
      h('a', { class: 'bouton-rond', href: '#/progression' }, h('span', { class: 'icone', 'aria-hidden': 'true' }, '📈'), h('span', { class: 'texte' }, 'Ma progression')),
      petitEcran ? h('a', { class: 'bouton-rond vitrine-village', href: '#/badges' }, vitrine.length ? h('span', { class: 'icone', 'aria-hidden': 'true', html: medaille(vitrine[0], 30) }) : h('span', { class: 'icone', 'aria-hidden': 'true' }, '🏅'), h('span', { class: 'texte' }, 'Mes badges')) : null,
      h('button', { type: 'button', class: 'bouton-rond aide-village', onclick: () => { panneau = null; rendre().then(() => lancerVisite('village', code, VISITE_VILLAGE, { toutLire: () => ouvrir('regles') })); } },
        h('span', { class: 'icone', 'aria-hidden': 'true' }, '❓'), h('span', { class: 'texte' }, 'Aide')),
      D.profRegarde() ? null : h('button', { type: 'button', class: 'bouton-rond', onclick: () => ouvrirCommentaire() },   // pas quand le professeur regarde
        h('span', { class: 'icone', 'aria-hidden': 'true' }, '💬'), h('span', { class: 'texte' }, 'Commentaire')));

    if (petitEcran) {
      const bord = () => hudBas.classList.toggle('suite', hudBas.scrollLeft + hudBas.clientWidth < hudBas.scrollWidth - 6);
      hudBas.addEventListener('scroll', bord, { passive: true }); requestAnimationFrame(() => requestAnimationFrame(bord));
    }

    // ——— Bandeau pendant une construction ———
    let bandeau = null;
    if (mode) {
      const annuler = h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { finirMode(); rendre(); } }, mode === 'deplacement' ? 'Annuler' : 'Terminer');
      const texte = mode === 'deplacement' ? `Touche sa nouvelle case : ${J.nomDe(cible.espece).toLowerCase()}.`
        : mode === 'allee' ? `Allée en ${J.MATIERES[choix].nom.toLowerCase()} (🍃 ${J.MATIERES[choix].prix} la case) : touche les cases une par une.${posees ? ` ${posees} case${posees > 1 ? 's' : ''} posée${posees > 1 ? 's' : ''}.` : ''} Il te reste 🍃 ${J.afficherFeuilles(solde)}.`
        : `${J.nomDe(choix)} (🍃 ${J.CATALOGUE[choix].prix}) : touche autant de cases libres que tu veux.${posees ? ` ${posees} ${mode === 'objet' ? 'posé' : 'planté'}${posees > 1 ? 's' : ''}.` : ''} Il te reste 🍃 ${J.afficherFeuilles(solde)}.`;
      bandeau = h('div', { class: 'hud bandeau-plantation', role: 'status' }, h('span', {}, texte), annuler);
    }

    // ——— Notification : le bilan de la semaine n'est pas encore fait (03/12/2026) ———
    // Pas pendant une tempête ni une construction (même place à l'écran).
    // Croix pour la fermer (demande d'Anthony, 03/12) : elle disparaît jusqu'à la prochaine ouverture du site,
    // puis revient tant que le bilan n'est pas fait.
    const alerteBilan = !alerteTempete && !bandeau && !bilanFermeIci && !bilanFait(code) ? h('div', { class: 'hud alerte-bilan', role: 'status' },
      h('a', { class: 'lien-bilan', href: '#/bilan-semaine' },
        h('span', { class: 'icone', 'aria-hidden': 'true' }, '🪞'),
        h('span', {}, h('strong', {}, 'Ton bilan de la semaine t’attend !'), h('br'),
          `Humeur, forces, objectif : 2 minutes. Fais-le et gagne ${FEUILLES_BILAN} 🍃 pour ta forêt.`)),
      h('button', { type: 'button', class: 'fermer-bilan', title: 'Fermer (elle reviendra à la prochaine ouverture)', 'aria-label': 'Fermer la notification du bilan',
        onclick: e => { bilanFermeIci = true; e.currentTarget.closest('.alerte-bilan')?.remove(); } }, '✕')) : null;

    const commandes = h('div', { class: 'commandes-vue', role: 'group', 'aria-label': 'Zoom' },
      h('button', { type: 'button', title: 'Zoomer', 'aria-label': 'Zoomer', onclick: () => vue.plus() }, '+'),
      h('button', { type: 'button', title: 'Dézoomer', 'aria-label': 'Dézoomer', onclick: () => vue.moins() }, '−'),
      h('button', { type: 'button', title: 'Aller à ma forêt', 'aria-label': 'Aller à ma forêt', onclick: () => vue.surForet() }, '🌳'),
      h('button', { type: 'button', title: 'Voir tout le village', 'aria-label': 'Voir tout le village', onclick: () => vue.recentrer() }, '⤢'));

    // ——— La pépinière, en onglets ———
    function carte(cle, e, apercu, prixTexte, surChoix) {
      const manque = e.prix - solde;
      return h('button', { type: 'button', class: 'espece', disabled: manque > 0, onclick: surChoix },
        h('span', { class: 'apercu-arbre', html: apercu }),
        h('strong', {}, e.nom), e.phrase ? h('span', { class: 'doux petit' }, e.phrase) : null,
        h('span', { class: ['prix', manque > 0 && 'manque'] }, manque > 0 ? `🍃 ${prixTexte} · encore ${manque}` : `🍃 ${prixTexte}`));
    }
    const choisir = (m, cle) => () => { mode = m; choix = cle; haieMere = null; panneau = null; allerForet = true; rendre(); };
    // Une liste de cartes dont certaines sont encore verrouillées (feuilles gagnées) : les 3 prochaines sont montrées grisées.
    function cartesAvecVerrous(liste, dessin, sorte) {
      const tri = [...liste].sort((a, b) => (a[1].debloque ?? 0) - (b[1].debloque ?? 0) || a[1].prix - b[1].prix);
      const ouvertes = tri.filter(([cle]) => J.estDebloque(cle, gagnees)), fermees = tri.filter(([cle]) => !J.estDebloque(cle, gagnees));
      return [...ouvertes.map(([cle, e]) => carte(cle, e, dessin(cle), e.prix, choisir(sorte, cle))),
        ...fermees.slice(0, 3).map(([cle, e]) => h('div', { class: 'espece verrouillee', 'aria-disabled': 'true' },
          h('span', { class: 'apercu-arbre', html: dessin(cle) }), h('strong', {}, `🔒 ${e.nom}`),
          h('span', { class: 'doux petit' }, `Se débloque à ${e.debloque} 🍃 gagnées`), h('span', { class: 'prix manque' }, `encore ${e.debloque - gagnees} à gagner`))),
        fermees.length > 3 ? h('div', { class: 'espece verrouillee surprise' }, h('span', { class: 'apercu-arbre gros' }, '🎁'), h('strong', {}, `+ ${fermees.length - 3} à découvrir`), h('span', { class: 'doux petit' }, 'Continue à travailler : des œuvres de plus en plus célèbres arrivent !')) : null];
    }
    const cadreVegetal = cle => J.ESPECES[cle].forme === 'haie' ? '-36 -56 72 76' : J.ESPECES[cle].categorie === 'arbres' ? '-41 -98 82 108' : '-27 -50 54 58';
    const dessinVegetal = cle => `<svg viewBox="${cadreVegetal(cle)}" aria-hidden="true">${dessinArbre(cle, 2, 0)}</svg>`;
    // Une haie : taillée ou souple ? Rien n'est choisi d'avance, le prix est le même.
    function contenuForme() {
      const e = J.ESPECES[haieMere];
      return [h('h2', {}, e.nom), h('p', {}, 'Quelle forme veux-tu ?'),
        h('div', { class: 'especes deux-formes' }, FORMES[haieMere].map(([cle, nom, phrase]) => carte(cle, { nom, phrase, prix: e.prix }, dessinVegetal(cle), e.prix, choisir('vegetal', cle)))),
        h('p', {}, h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { haieMere = null; rendre(); } }, 'Retour à la pépinière'))];
    }
    function contenuPepiniere() {
      if (haieMere) return contenuForme();
      let cartes;
      const avecBatiments = apparencesActives(code);
      if (onglet === 'batiments' && !avecBatiments) onglet = 'arbres';
      if (onglet === 'batiments') {
        cartes = null;
      } else if (onglet === 'allees') {
        cartes = Object.entries(J.MATIERES).map(([cle, m]) => carte(cle, m, `<svg viewBox="-36 -2 72 40" aria-hidden="true">${dessinerAllee(cle, 0, 0)}</svg>`, `${m.prix} / case`, choisir('allee', cle)));
      } else if (onglet === 'art') {
        cartes = cartesAvecVerrous(Object.entries(J.OBJETS).filter(([, o]) => o.categorie === 'art'), cle => `<svg viewBox="-30 -84 60 90" aria-hidden="true">${dessinObjet(cle, false)}</svg>`, 'objet');
      } else if (onglet === 'decor') {
        cartes = Object.entries(J.OBJETS).filter(([, o]) => o.categorie === 'decor').map(([cle, e]) => carte(cle, e, `<svg viewBox="-34 -58 68 66" aria-hidden="true">${dessinObjet(cle, false)}</svg>`, e.prix, choisir('objet', cle)));
      } else {
        const especes = Object.entries(J.ESPECES).filter(([, e]) => e.categorie === onglet && !e.choixDe).sort((a, b) => a[1].debloque - b[1].debloque || a[1].prix - b[1].prix);
        const ouvertes = especes.filter(([cle]) => J.estDebloque(cle, gagnees)), fermees = especes.filter(([cle]) => !J.estDebloque(cle, gagnees));
        const dessin = dessinVegetal;
        cartes = [...ouvertes.map(([cle, e]) => FORMES[cle]
          ? carte(cle, { ...e, phrase: 'Deux formes au choix.' }, dessin(cle), e.prix, () => { haieMere = cle; rendre(); })
          : carte(cle, e, dessin(cle), e.prix, choisir('vegetal', cle))),
          // Les 3 prochains à débloquer sont montrés (grisés) ; les autres restent une surprise.
          ...fermees.slice(0, 3).map(([cle, e]) => h('div', { class: 'espece verrouillee', 'aria-disabled': 'true' },
            h('span', { class: 'apercu-arbre', html: dessin(cle) }), h('strong', {}, `🔒 ${e.nom}`),
            h('span', { class: 'doux petit' }, `Se débloque à ${e.debloque} 🍃 gagnées`), h('span', { class: 'prix manque' }, `encore ${e.debloque - gagnees} à gagner`))),
          fermees.length > 3 ? h('div', { class: 'espece verrouillee surprise' }, h('span', { class: 'apercu-arbre gros' }, '🎁'), h('strong', {}, `+ ${fermees.length - 3} à découvrir`), h('span', { class: 'doux petit' }, 'Continue à travailler : de nouvelles espèces, de plus en plus colorées, arrivent !')) : null];
      }
      return [h('h2', {}, 'La pépinière'),
        h('div', { class: 'onglets', role: 'tablist' }, ONGLETS.filter(([cle]) => cle !== 'batiments' || avecBatiments).map(([cle, texte]) => h('button', { type: 'button', role: 'tab', class: ['onglet', onglet === cle && 'actif'], 'aria-selected': String(onglet === cle), onclick: () => { onglet = cle; rendre(); } }, texte))),
        onglet === 'batiments' ? ongletBatiments({ code, batiments: village.batiments, solde, refus: annoncer,
          fait: async (b, texte, achete) => {
            // Un achat se fête : le bâtiment se construit sous ses yeux, même en mode calme (choix d'Anthony, 31/12/2026 : c'est rare) ; le son, lui, reste coupé.
            const avant = achete ? [...main.querySelectorAll('a.batiment')].find(a => a.getAttribute('href') === lienBatiment(b))?.querySelector('.corps')?.innerHTML : null;
            panneau = null; voirBatiment = { b, texte, avant }; await rendre(); if (!avant) annoncer(texte, true);
          } })
          : h('div', { class: 'especes' }, cartes)];
    }

    const contenuPanneau = {
      pepiniere: contenuPepiniere,
      afaire: () => {
        const ligne = x => h('a', { class: ['ligne-a-faire', x.enRetard && 'retard'], href: `#/exercice/${x.cours.id}/${x.exercice.id}` },
          h('span', { class: 'quand' }, x.enRetard ? `En retard · ${dateCourte(x.date)}` : `Pour le ${dateCourte(x.date)}`),
          h('span', { class: 'quoi' }, x.exercice.titre), h('span', { class: 'doux petit' }, x.cours.titre));
        const revision = h('a', { class: 'ligne-a-faire revision', href: '#/leitner' },
          h('span', { class: 'quand' }, aReviser ? '🗃️ Aujourd’hui' : '🗃️ Révision'),
          h('span', { class: 'quoi' }, aReviser ? `${aReviser} carte${aReviser > 1 ? 's' : ''} à réviser` : 'Ma boîte à réviser'),
          h('span', { class: 'doux petit' }, aReviser ? 'Environ 5 minutes' : 'Rien à revoir aujourd’hui'));
        return [h('h2', {}, 'À faire'), revision,
          demandes.map(d => h('a', { class: ['ligne-a-faire', 'retard'], href: '#/batiment/admin' }, h('span', { class: 'quand' }, '⛈️ Document'), h('span', { class: 'quoi' }, d.document), h('span', { class: 'doux petit' }, 'Au secrétariat'))),
          retards.length || prochains.length ? [retards.map(ligne), prochains.map(ligne)] : (demandes.length ? null : h('p', { class: 'doux' }, 'Rien à faire pour l\'instant. Bravo !')),
          sante.retards ? h('p', { class: 'petit' }, `${sante.retards} exercice${sante.retards > 1 ? 's' : ''} en retard : rattrape-les pour soigner ta forêt.`) : null];
      },
      batiments: () => [h('h2', {}, 'Les bâtiments'),
        h('div', { class: 'liste-batiments' }, village.batiments.map(b => {
          const nb = coursListe.filter(c => c.mp === b.id).length;
          const nbDocs = (b.documents ?? []).filter(d => D.visiblePour(d)).length;   // seulement ceux que l'élève voit (idée 114)
          const avecDocs = nbDocs && b.id !== 'admin' ? ` · ${nbDocs} document${nbDocs > 1 ? 's' : ''}` : '';
          const n = aTravaillerPar[b.id] ?? 0;
          const detail = b.id === 'admin' ? (demandes.length ? '⛈️ Un document t\'attend !' : `${nbDocs} documents`) : b.id === 'jeux' ? 'Jeux à deux et classements'
            : n ? `${nb} cours · ${n} à travailler${avecDocs}` : `${nb} cours${avecDocs}`;
          const badge = (b.id === 'admin' && demandes.length) ? '!' : n || null;
          return h('a', { class: ['bouton-batiment', `style-${b.style}`, badge && 'a-travailler'], href: lienBatiment(b) },
            badge ? h('span', { class: 'badge-batiment', 'aria-label': b.id === 'admin' ? 'document demandé' : `${n} cours à travailler` }, badge) : null,
            h('strong', {}, b.code), h('span', {}, b.lieu), h('span', { class: ['petit', n || (b.id === 'admin' && demandes.length) ? 'a-faire-texte' : 'doux'] }, detail));
        }))],
      regles: () => [h('h2', {}, 'Comment ça marche ?'),
        h('ul', { class: 'liste-regles' },
          h('li', {}, 'Tu lis une partie du cours (« J\'ai compris ») : ', h('strong', {}, '+1 🍃')),
          h('li', {}, 'Un exercice atteint 50 %, puis 80 %, puis 100 % : ', h('strong', {}, '+2, +3, +2 🍃')),
          h('li', {}, 'Tu rends une évaluation : ', h('strong', {}, '+5 🍃'), ', et +5 de plus si tu as au moins 80 %.'),
          h('li', {}, 'Tu joues une partie à deux au terrain de pétanque : ', h('strong', {}, `+${J.FEUILLES_PAR_PARTIE} 🍃`), ` (${J.PARTIES_PAR_JOUR} parties par jour au plus).`),
          h('li', {}, 'Avec tes feuilles : des fleurs, des arbustes, des arbres, du décor (fontaines, bassin, statues grecques…) et des allées (prix par case).'),
          h('li', {}, 'Choisis un végétal, puis touche plusieurs cases : tu en plantes autant que tu veux (et que tu peux payer).'),
          plantationActive(code) ? h('li', {}, 'Tu plantes toi-même, avec les outils et les gestes du métier. La première plantation de la journée est complète ; ensuite, tu choisis : accélérée ou complète.') : null,
          h('li', {}, 'Clic droit (ou touche) sur un végétal : sa fiche (âge, taille, santé). Tu peux le déplacer gratuitement, ou le supprimer : ', h('strong', {}, 'la moitié de son prix'), ' t’est rendue.'),
          h('li', {}, 'Les arbres classiques sont là dès le début. En gagnant des feuilles, tu débloques de nouvelles espèces : arbres en fleurs, arbustes colorés…'),
          h('li', {}, 'Au début, ta forêt n\'est que de la terre : chaque végétal la fait verdir autour de lui.'),
          h('li', {}, `Quand ta forêt est remplie au tiers, tu peux l'agrandir d'une rangée tout autour : `, h('strong', {}, `🍃 ${[0, 1, 2, 3].map(J.prixAgrandissement).join(', ')}…`), ' (un peu plus cher à chaque fois). Elle peut devenir immense ! Ces feuilles-là ne sont pas rendues.'),
          apparencesActives(code) ? h('li', {}, 'Dans la pépinière, l’onglet « Bâtiments » change le dessin de ton village : ', h('strong', {}, 'de 100 à 200 🍃'), ' par bâtiment. Il reste à toi pour toujours, et ces feuilles ne sont pas rendues.') : null,
          h('li', {}, 'Plus ta forêt est riche, plus les animaux viennent : oiseaux, hérissons, libellules près des bassins entourés de plantes.'),
          h('li', {}, 'Un arbre grandit quand tu continues à gagner des feuilles : jeune arbre après 5 🍃, arbre adulte après 15 🍃.'),
          h('li', {}, 'Si tu es en retard sur un exercice, ta forêt jaunit et perd ses feuilles. Rattrape-le : elle reverdit !'),
          h('li', {}, 'Une tempête ? Ton professeur te demande un document : va au secrétariat et ouvre-le, le calme revient.'),
          h('li', {}, 'Pour te déplacer dans le village : fais glisser avec la souris ou le doigt ; zoome avec la molette, deux doigts ou les boutons + et −.'))],
    };
    const fenetre = panneau ? h('section', { class: 'panneau', role: 'dialog', 'aria-label': 'Panneau du village' },
      h('button', { type: 'button', class: 'fermer-panneau', 'aria-label': 'Fermer', onclick: () => ouvrir(panneau) }, '✕'),
      contenuPanneau[panneau]()) : null;
    // L'explication de la pépinière s'ouvre avec le « i » jaune (demande d'Anthony, 31/12/2026) : à droite du panneau,
    // dans l'espace vide ; sur un petit écran, sous le titre.
    let infoACote = null;
    if (panneau !== 'pepiniere') infoOuverte = false;
    else {
      const aCote = matchMedia('(min-width: 1240px)').matches;
      const info = h('div', { class: ['info-pepiniere', aCote && 'a-cote'], id: 'info-pepiniere', role: 'note' },
        // Une phrase par ligne (demande d'Anthony, 31/12/2026).
        [`Tu as 🍃 ${J.afficherFeuilles(solde)}.`, 'Choisis, puis touche une case de ta forêt.', 'Tu peux en planter plusieurs à la suite.',
          'Clic droit sur un élément : sa fiche (déplacer, supprimer).',
          `Ta forêt : ${z.taille} × ${z.taille} cases, remplie à ${Math.round(z.remplissage * 100)} %.`,
          z.pleine ? 'Elle a sa taille maximale.' : z.proposable ? `Tu peux l'agrandir (🍃 ${z.prix}).` : `Tu pourras l'agrandir quand elle sera remplie à ${Math.round(z.seuil * 100)} % (🍃 ${z.prix}).`,
        ].map(phrase => h('p', {}, phrase)));
      const bouton = h('button', { type: 'button', class: 'bouton-info', title: 'Explications', 'aria-label': 'Explications', 'aria-controls': 'info-pepiniere' }, 'i');
      const montrer = () => { info.hidden = !infoOuverte; bouton.setAttribute('aria-expanded', String(infoOuverte)); if (aCote) info.style.top = `${fenetre.offsetTop}px`; };
      bouton.addEventListener('click', () => { infoOuverte = !infoOuverte; montrer(); });
      fenetre.querySelector('.fermer-panneau').before(bouton);
      if (aCote) infoACote = info; else fenetre.querySelector('h2').after(info);
      montrer(); requestAnimationFrame(montrer);           // la 2e fois : le panneau est affiché, sa hauteur est connue
    }

    // ——— Compte de test du professeur : feuilles illimitées et boutons pour faire passer le temps ———
    let outilsTest = null;
    if (D.estCompteTest(code)) {
      const avecRendu = f => async () => { f(); await rendre(); };
      const temps = n => avecRendu(() => { D.noterAction({ type: 'test-temps', n, outilTest: true }); annoncer(`Le temps passe… (+${n} 🍃 gagnées : les arbres poussent)`); });
      // Replié d'abord sur un téléphone : il cachait la moitié du village.
      let outilsOuverts = innerWidth > 700; try { outilsOuverts = (localStorage.getItem('site.outilsTest') ?? (outilsOuverts ? '1' : '0')) === '1'; } catch { /* rien */ }
      outilsTest = h('div', { class: ['hud outils-test', !outilsOuverts && 'replie'], role: 'group', 'aria-label': 'Outils du compte de test' },
        h('button', { type: 'button', class: 'titre-test', 'aria-expanded': String(outilsOuverts), onclick: ev => {
          outilsOuverts = !outilsOuverts; outilsTest.classList.toggle('replie', !outilsOuverts); ev.currentTarget.setAttribute('aria-expanded', String(outilsOuverts));
          try { localStorage.setItem('site.outilsTest', outilsOuverts ? '1' : '0'); } catch { /* rien */ }
        } }, '🧪 Compte de test · 🍃 illimitées'),
        h('div', { class: 'boutons-test' },
          h('button', { type: 'button', onclick: temps(5), title: 'Comme si l\'élève gagnait 5 feuilles : les arbres plantés grandissent' }, '⏩ +1 séance'),
          h('button', { type: 'button', onclick: temps(15), title: 'Comme si l\'élève gagnait 15 feuilles : jeunes pousses → arbres adultes' }, '⏭ +1 mois'),
          h('button', { type: 'button', onclick: temps(50), title: 'Comme si l\'élève gagnait 50 feuilles : de nouveaux végétaux se débloquent' }, '⏭⏭ +1 trimestre'),
          // Idée 324 (31/12/2026) : agrandir la forêt d'une rangée, gratuitement, sans attendre qu'elle soit remplie
          z.pleine ? null : h('button', { type: 'button', title: `Agrandit la forêt d'une rangée tout autour, sans planter ni payer (${z.taille + 2} × ${z.taille + 2} cases)`,
            onclick: avecRendu(() => { D.noterAction({ type: 'agrandissement', anneau: z.anneaux + 1, cout: 0, outilTest: true }); allerForet = true; annoncer(`Forêt agrandie : ${z.taille + 2} × ${z.taille + 2} cases`); }) }, '🌳 Agrandir la forêt'),
          h('span', { class: 'gagnees-test' }, `🍃 gagnées : ${gagnees}`),
          // Idée 324 : l'exercice de plantation, éteint par défaut pour le professeur (planter à la suite)
          D.estToutDebloque(code) ? h('button', { type: 'button', 'aria-pressed': String(exerciceProfVoulu()), title: 'Allumé : chaque végétal se plante avec l\'exercice, comme les élèves. Éteint : il est planté tout de suite.',
            onclick: avecRendu(() => { const oui = !exerciceProfVoulu(); changerExerciceProf(oui); annoncer(oui ? 'Exercice de plantation allumé' : 'Exercice de plantation éteint : les végétaux se plantent tout de suite'); }) },
            exerciceProfVoulu() ? '🌱 Exercice de plantation : oui' : '🌱 Exercice de plantation : non') : null,
          h('button', { type: 'button', title: 'Fait tous les exercices à 100 % : la forêt reverdit', onclick: avecRendu(() => {
            for (const x of liste.filter(l => !l.fait)) D.noterAction({ type: 'exercice', cours: x.cours.id, exercice: x.exercice.id, score: 1, max: 1, details: [], test: true });
            annoncer('Exercices rattrapés : la forêt reverdit 💚');
          }) }, '💚 Rattraper les retards'),
          h('button', { type: 'button', title: 'Efface tout ce que le compte de test a fait', onclick: avecRendu(() => {
            if (!confirm('Effacer tout ce que le compte de test a fait (forêt, exercices) ?')) return;
            D.effacerActionsDe(code); tailleVue = null; annoncer('Compte de test remis à zéro');
          }) }, '↺ Repartir de zéro')));
    }

    if (agrandir) hudHaut.append(agrandir);   // sous les compteurs, dans le même bloc : jamais par-dessus
    // La tempête couvre TOUT l'écran (pas seulement l'île) : nuages qui filent, deux rideaux de pluie, éclairs, brume au sol.
    const ECLAIR = '<svg viewBox="0 0 60 200" preserveAspectRatio="xMidYMin meet"><path d="M34 0 L14 84 L30 84 L6 200 L50 70 L32 70 L48 0 Z"/></svg>';
    const orage = demandes.length ? h('div', { class: 'orage-ecran', 'aria-hidden': 'true' },
      h('div', { class: 'orage-voile' }), h('div', { class: 'orage-nuages' }),
      h('div', { class: 'orage-pluie loin' }), h('div', { class: 'orage-pluie pres' }),
      h('div', { class: 'orage-eclair e1', html: ECLAIR }), h('div', { class: 'orage-eclair e2', html: ECLAIR }),
      h('div', { class: 'orage-brume' }), h('div', { class: 'orage-flash' })) : null;
    // 🌙 Mode nuit : ciel étoilé, lune, lucioles (immobiles en mode calme).
    // La lune et les étoiles sont DERRIÈRE le village, les lucioles devant (Anthony, 01/01/2027).
    if (modeNuit()) scene.prepend(h('div', { class: 'nuit-ecran nuit-ciel', 'aria-hidden': 'true' }, h('div', { class: 'nuit-etoiles' }), h('div', { class: 'nuit-lune' })));
    const nuit = modeNuit() ? h('div', { class: 'nuit-ecran', 'aria-hidden': 'true' },
      modeCalme() ? null : Array.from({ length: 14 }, (_, i) => h('span', { class: 'luciole', style: `--x:${(i * 37) % 100}%;--y:${35 + ((i * 53) % 60)}%;--d:${6 + (i % 5) * 2}s;--r:-${i * 1.3}s` }))) : null;
    // Les blocs du haut se suivent, l'un sous l'autre : aucun ne peut en recouvrir un autre (31/12/2026).
    const haut = h('div', { class: 'hud haut-village' }, hudHaut, alerteTempete, bandeau, alerteBilan);
    scene.append(orage ?? '', nuit ?? '', haut, outilsTest ?? '', commandes, hudBas, fenetre ?? '', infoACote ?? '', fenetreBulle ?? '');
    // Redessiner le village ne doit pas faire sauter les animaux : on reprend le temps des animations là où il en était,
    // et l'animal sauvage en pleine traversée passe dans le nouveau dessin.
    const ancienSvg = main.querySelector('svg.village');
    const tempsAnimations = ancienSvg?.getCurrentTime?.() ?? 0;
    const enTraversee = ancienSvg ? [...ancienSvg.querySelectorAll('.visiteur')] : [];
    vider(main, scene);
    empiler(haut);
    const nouveauSvg = scene.querySelector('svg.village');
    if (nouveauSvg && tempsAnimations) {
      nouveauSvg.setCurrentTime(tempsAnimations);
      for (const g of enTraversee) {
        for (const an of g.querySelectorAll('animateMotion, animate[attributeName="opacity"]')) an.setAttribute('begin', `${g.dataset.debut}s`);
        (nouveauSvg.querySelector('.faune') ?? nouveauSvg).append(g);
      }
    }
    if (nouveauSvg && modeCalme()) nouveauSvg.pauseAnimations();     // 🧘 mode calme : les animaux s'arrêtent
    // Un nouveau badge ? On le fête (une seule fois).
    if (gagnesBadges.length) setTimeout(() => feterBadges(gagnesBadges), 700);
    nouveau = null;              // l'animation d'apparition ne se joue qu'une fois
    const vue = activerVue(scene, CADRE);
    // Des animaux sauvages traversent l'île de temps en temps (plus souvent quand la forêt est riche).
    demarrerVisiteurs(scene.querySelector('svg.village'), { N: tailleTerrain, vegetaux: nbVegetaux });
    if (voirBatiment) {
      const { b, texte, avant } = voirBatiment; voirBatiment = null;
      vue.surBatiment?.(lienBatiment(b));
      if (avant) scene.classList.add('en-chantier');      // les messages et les outils s'effacent : on voit tout le chantier
      if (avant) implanter(scene.querySelector('svg.village'), lienBatiment(b), { ancien: avant, hauteur: apparences[b.style]?.hauteur ?? 120, quandFete: () => annoncer(texte, true), quandFini: () => scene.classList.remove('en-chantier') });
    }
    if (allerForet) { allerForet = false; if (mode) vue.surCases(); else vue.surForet(); }

    // La forêt vient de s'agrandir ?
    const taille = Number(scene.querySelector('svg').dataset.tailleForet);
    if (tailleVue && taille > tailleVue) annoncer(`Ta forêt s'agrandit : ${taille} × ${taille} cases ! 🌳`);
    tailleVue = taille;
    // De nouveaux végétaux viennent d'être débloqués ?
    const debloques = J.especesDebloquees(code);
    if (debloquesVus?.code === code) {
      const neufs = debloques.filter(k => !debloquesVus.liste.includes(k)).map(J.nomDe);
      if (neufs.length) setTimeout(() => annoncer(`Nouveau à la pépinière : ${neufs.join(', ')} ! 🌸`), 1800);
    }
    debloquesVus = { code, liste: debloques };
    visiteSiPremiereFois('village', code, VISITE_VILLAGE);
    // Forêt en mauvaise santé : les animaux s'en vont (oiseaux qui s'envolent, hérissons qui se cachent) et on le dit.
    if (sante.valeur < 50 && fuiteAnnoncee !== code) {
      fuiteAnnoncee = code;
      setTimeout(() => annoncer('🍂 Ta forêt est en mauvaise santé : la biodiversité commence à fuir… Rattrape tes exercices pour la faire revenir.'), 1200);
    }
    if (sante.valeur >= 50) fuiteAnnoncee = null;
  }
  await rendre();
}
