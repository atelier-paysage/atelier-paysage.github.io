// Le terrain de pétanque : l'espace de jeu en commun. On y révise ensemble (de 2 à 8 élèves) ou seul pour
// s'entraîner, avec 8 jeux (liste dans jeux/liste-jeux.js).
// La page (idée 177, 09/12/2026, demande d'Anthony) : l'encadré d'accueil, puis une TUILE par jeu, puis tout en bas le
// CLASSEMENT. Un clic sur un jeu ouvre ses réglages :
//   1. Comment jouez-vous ? ENSEMBLE (l'équipe contre le jeu, ne compte PAS au classement), LES UNS CONTRE LES AUTRES
//      (la partie fait bouger le classement du module, façon Elo), ou SEUL (entraînement) ;
//   2. Où jouez-vous ? SUR CET ORDINATEUR, ou CHACUN SUR SON ORDINATEUR (partie en ligne de 4 lettres, jeux/salon.js) ;
//   3. Que révisez-vous ? le module et les chapitres (les questions viennent seulement des chapitres cochés) ;
//   puis, sur cet ordinateur, « Qui joue ? » : chaque camarade tape son code ET son mot de passe.
// La partie est rangée dans l'espace de CHAQUE joueur (badges, feuilles, progression) et, si elle compte, dans le
// classement commun de la classe (jeux/classement-commun.js) : tout le monde voit le même classement.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import * as J from '../jeu/regles.js';
import { dessinerBatiment } from '../jeu/batiments.js';
import { annoncer } from '../jeu/annonce.js';
import { categories, paquetDeChapitres, estDuModule, coursDuModule, questionsDuChapitre } from '../jeux/paquet.js';
import { assezPour } from '../jeux/seuils.js';
import { effacerTour } from '../jeux/tour-joueur.js';
import { chargerCarnet, pairesAvecPhoto } from '../jeux/photos-vegetaux.js';
import { nomAffiche, chargerPseudos } from '../pseudo.js';
import { apresPartieMulti, pointsDe, gainsSelonNiveaux } from '../jeux/elo.js';
import { dessinerClassement as vueClassement } from '../jeux/vue-classement.js';
import { rateesDeLaPartie, reussiesDeLaPartie, questionsARevoir, MAX_REVISION } from '../jeux/ratees.js';
import { NIVEAUX_COOP, aDesNiveaux, texteObjectif, optionsDuNiveau, objectifAtteint } from '../jeux/objectifs.js';
import { JEUX } from '../jeux/liste-jeux.js';
import { creerTable } from '../jeux/table.js';
import { partiesDeLaClasse, partagerPartie } from '../jeux/classement-commun.js';
import * as salon from '../jeux/salon.js';
import { bilanRecord, recordMemory } from '../jeux/record-memory.js';
import { rangApresPartie, texteRang } from '../jeux/rang-memory.js';
import { feuArtifice } from '../jeux/memory-fete.js';
import { son } from '../jeux/sons-jeux.js';
import { annoncerLancement } from '../jeux/lancement.js';
import { boutonGardeRobe } from '../jeux/duel-garde-robe.js';
import { avecNiveauxCartes, choixNiveauCartes, niveauCartes, NIVEAU_CARTES_DEFAUT } from '../jeux/niveaux-cartes.js';
import { lancerVisite, visiteSiPremiereFois } from '../visite.js';
import { lireTexte, arreterLecture, voixDisponible } from '../cours/voix.js';

const MAX_JOUEURS = 8;
// Les jeux qui commencent tout de suite : la petite page « Lancement de la partie » s'affiche devant (idée 335). Le Memory
// l'affiche lui-même, une fois ses cartes prêtes ; les autres commencent par un choix (nombre de manches, pions…).
// Duel : pendant le choix du temps, il pose un « p.carte » qui fait attendre ; il affiche ensuite lui-même la page (idée 336).
const LANCEMENT_DIRECT = ['duel', 'pendu', 'course', 'haie'];

const VISITE_JEUX = [
  { icone: '🎯', titre: 'Le terrain de pétanque', texte: 'Ici, tu révises en jouant : seul, ou jusqu’à 8 camarades.' },
  { icone: '🃏', titre: 'Choisis ton jeu', cible: '.tuiles-jeux', texte: 'Clique sur la tuile d’un jeu : Memory, duel, pendu, mot juste, course du jardinier, Qui est-ce, Horti’Jardi Poursuit ou la haie avant l’orage.' },
  { icone: '🤝', titre: 'Ensemble, contre ou seul', texte: 'Ensuite, choisis : Ensemble (toute l’équipe contre le jeu, sans classement), Les uns contre les autres (la partie compte pour le classement) ou Seul (pour t’entraîner).' },
  { icone: '💻', titre: 'Où jouez-vous ?', texte: 'Sur cet ordinateur : chaque camarade tape son code et son mot de passe. Chacun sur son ordinateur : l’un crée la partie, les autres la rejoignent avec ses 4 lettres.' },
  { icone: '🏆', titre: 'Le classement', cible: '.bloc-classement', texte: 'Tout en bas : le tournoi du mois (tous les modules, on ne perd jamais de points, le premier gagne un badge) et le classement de chaque module depuis le début. Ta ligne est en couleur.' },
  { icone: '🍃', titre: 'Des feuilles pour ta forêt', texte: `Chaque partie en groupe rapporte ${J.FEUILLES_PAR_PARTIE} feuilles à chacun, ${J.PARTIES_PAR_JOUR} parties par jour au plus — même si tu as joué sur l’ordinateur d’un camarade.` },
];

// Derniers choix (gardés pendant la visite). mode : coop | groupe | solo | null (pas encore choisi) ; ou : ici | enligne | null.
// niveau : objectif des jeux « Ensemble » (facile | moyen | difficile, idée 190).
let memo = { action: null, module: null, listeOuverte: false, categorie: 'RV', choixClassement: null, chapitres: [], jeu: 'memory', mode: null, ou: null, niveau: 'moyen', autres: [], niveauxCartes: {} };

// Un petit son à chaque clic et à chaque choix sur les pages du terrain de pétanque (Anthony, 01/01/2027). Pendant une
// partie (.zone-jeu), c'est le jeu qui s'en occupe. data-sans-clic : le bouton a déjà son propre son.
const avecClics = new WeakSet();
function sonsDesPages(main) {
  if (avecClics.has(main)) return;
  avecClics.add(main);
  main.addEventListener('click', e => {
    const b = e.target.closest?.('button, .case-chapitre input');
    if (!b || !location.hash.startsWith('#/petanque') || b.closest('.zone-jeu, [data-sans-clic]')) return;
    son(b.matches('[role="radio"], input') ? 'choix' : 'clic');
  }, true);
}

export async function afficher(main, params = []) {
  sonsDesPages(main);
  const moi = D.codeConnecte();
  await chargerPseudos();   // les camarades se voient par leur pseudo, jamais par leur prénom (09/12/2026)
  const noms = liste => liste.map(nomAffiche).join(', ');
  const cats = await categories();
  const tous = (await D.classe()).eleves;
  const codes = tous.map(e => e.code);
  const codesClassement = tous.filter(e => !e.invite).map(e => e.code);   // les comptes invités (AESH, coordinatrice…) jouent, sans être classés
  const coursSite = await D.tousLesCours();
  memo.autres = memo.autres.filter(c => codes.includes(c) && c !== moi);
  const dessin = dessinerBatiment('petanque', 0, 0);
  const illustration = () => h('div', { class: 'illustration-batiment', html: `<svg viewBox="-110 -${dessin.hauteur + 40} 220 ${dessin.hauteur + 120}" aria-hidden="true">${dessin.svg}</svg>` });
  const enLigneOk = await import('../en-commun.js').then(m => m.enLignePossible()).catch(() => false);
  const nomModule = c => (c.id === 'RV' ? `${c.icone} Reconnaissance des végétaux` : `${c.icone} ${c.id}`);

  // Les parties du classement : d'abord celles de cet ordinateur, puis celles de toute la classe (lues en ligne).
  let parties = D.toutesLesParties();
  let communLu = null;          // null : en cours de lecture ; true : classement de la classe ; false : cet ordinateur seulement
  const lireClassement = async () => { const r = await partiesDeLaClasse(codes); parties = r.parties; communLu = r.commun; };

  // Les chapitres proposés : les cours ouverts du module (Horti’Jardi Poursuit : tous les cours du site + les thèmes
  // des cartes papier d'Anthony).
  // Seuls les chapitres qui ont ASSEZ de cartes pour ce jeu sont proposés (Anthony, 13/12/2026 ; seuils : jeux/seuils.js).
  async function chapitresProposes(cat) {
    const jeu = JEUX[memo.jeu];
    if (jeu.chapitres) {
      const { themes } = await D.lireJSON('trivial.json').catch(() => ({ themes: [] }));
      const cours = await filtrerAssez(coursSite.filter(c => c.mp), async c => ({ questions: (await questionsDuChapitre(c.id)).length }));
      return [...cours.map(c => ({ id: c.id, titre: c.titreCourt ?? c.titre, groupe: c.mp })),
        ...themes.filter(t => assezPour(memo.jeu, { questions: t.questions?.length ?? 0 })).map(t => ({ id: `theme:${t.id}`, titre: t.nom, groupe: 'Cartes du professeur' }))];
    }
    const cours = await filtrerAssez(coursSite.filter(c => estDuModule(c, cat)), async c => {
      const p = await paquetDeChapitres(cat.id, [c.id]);
      return { paires: memo.jeu === 'memory' && cat.id === 'RV' ? pairesAvecPhoto(p.paires, await chargerCarnet(await coursDuModule('RV'))).length : p.paires.length, questions: p.questions.length };
    });
    return cours.map(c => ({ id: c.id, titre: c.titreCourt ?? c.titre, groupe: cat.id }));
  }
  // Les comptes sont gardés en mémoire (par jeu et par chapitre) : la liste ne se recalcule pas à chaque clic.
  const comptes = new Map();
  async function filtrerAssez(liste, compter) {
    if (JEUX[memo.jeu].sansChapitre) return liste;
    const oui = await Promise.all(liste.map(async c => {
      // L'Horti'Jardi ne compte que les questions : son compte reste à part, sinon le pendu et le mot juste ouverts après
      // lui ne trouvent plus aucune paire (panne corrigée le 01/01/2027).
      const cle = `${memo.jeu === 'memory' || JEUX[memo.jeu].chapitres ? memo.jeu : 'q'}|${c.id}`;
      if (!comptes.has(cle)) comptes.set(cle, await compter(c).catch(() => ({})));
      return assezPour(memo.jeu, comptes.get(cle));
    }));
    return liste.filter((_, i) => oui[i]);
  }

  // Rejoindre la partie en ligne d'un camarade (4 lettres) : sur l'accueil et dans les réglages « chacun sur son ordinateur ».
  // Le niveau des cartes du Memory des végétaux de chaque élève (idée 205) : celui choisi, sinon Moyen.
  const niveauDe = c => memo.niveauxCartes[c] ?? null;   // aucun niveau présélectionné (Anthony, 13/12/2026)
  // Les niveaux de cartes d'une partie, un par joueur. SUR UN MÊME ORDINATEUR à plusieurs : Facile pour tout le monde,
  // sans choix (demande d'Anthony, 13/12/2026) ; seul ou en ligne : le niveau choisi par chacun.
  const niveauxDeLaPartie = (r, joueurs, cat) => (!avecNiveauxCartes(r.jeu, cat.id) ? null
    : !r.code && joueurs.length > 1 ? joueurs.map(() => 'facile') : joueurs.map(c => r.niveauxCartes?.[c] ?? NIVEAU_CARTES_DEFAUT));
  function blocRejoindre(retour) {
    const champ = h('input', { type: 'text', class: 'champ-salon', maxlength: 4, autocomplete: 'off', placeholder: 'K7QM', 'aria-label': 'Les 4 lettres de la partie' });
    const rejoindre = () => salon.rejoindre(main, String(champ.value).toUpperCase().trim(), { moi, lancer: s => explicationEnLigne(s), retour })
      .catch(err => retour(err.message));
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); rejoindre(); } });
    return h('div', { class: 'rejoindre-salon' }, h('span', {}, '🌐 Rejoindre la partie d’un camarade :'), champ, h('button', { type: 'button', class: 'bouton secondaire', onclick: rejoindre }, 'Rejoindre'));
  }

  // ——— Les questions ratées (idée 192) : reposées en duel, seul ———
  function blocRevoir() {
    const n = questionsARevoir(moi).length;
    return h('div', { class: 'bloc-revoir' },
      n ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => revoir() }, `🔁 Revoir mes questions ratées (${n})`)
        : h('span', { class: 'doux petit' }, '🔁 Aucune question ratée à revoir pour l’instant : bravo !'),
      n ? h('span', { class: 'doux petit' }, `${Math.min(n, MAX_REVISION)} question${Math.min(n, MAX_REVISION) > 1 ? 's' : ''} à la fois, seul. Une question réussie sort de la liste.`) : null);
  }
  function revoir() {
    const liste = questionsARevoir(moi).slice(0, MAX_REVISION);
    if (!liste.length) return accueil();
    son('lancement');
    partie({ jeu: 'duel', mode: 'solo', revision: true, categorie: cats[0]?.id, chapitres: [], titre: 'Mes questions ratées', joueurs: [moi],
      graine: Math.floor(Math.random() * 2 ** 31), paquet: { paires: [], questions: liste.map(({ question, choix, bonne, explication, cle }) => ({ question, choix, bonne, explication, ...(cle ? { cle } : {}) })) } });
  }
  // Ce qu'on range avec la partie : les questions ratées (et celles enfin réussies) de chaque joueur.
  // En ligne (id), chaque ordinateur ne note que son propre élève.
  function suiviQuestions(infos, joueurs, id) {
    const seulement = id ? moi : null;
    const ratees = rateesDeLaPartie(infos.reponses, joueurs, seulement), reussies = reussiesDeLaPartie(infos.reponses, joueurs, seulement);
    return { ...(ratees.length ? { ratees } : {}), ...(reussies.length ? { reussies } : {}) };
  }
  // Après la partie : les questions ratées, avec la bonne réponse, pour apprendre.
  function blocRatees(suivi, joueurs) {
    const liste = suivi.ratees ?? [];
    if (!liste.length) return null;
    return h('details', { class: 'questions-ratees', open: liste.length <= 4 },
      h('summary', {}, `📋 Les questions ratées (${liste.length}) : à revoir`),
      h('ul', {}, liste.map(q => h('li', {},
        joueurs.length > 1 ? h('span', { class: 'code' }, `${q.c} · `) : null,
        h('strong', {}, q.question), h('br'), h('span', { class: 'bonne-reponse' }, `✅ ${q.choix[q.bonne]}`),
        q.explication ? h('span', { class: 'doux petit' }, ` — ${q.explication}`) : null))),
      h('p', { class: 'doux petit' }, 'Elles t’attendent dans « 🔁 Revoir mes questions ratées » (terrain de pétanque) et dans ta boîte à réviser 🗃️ (boîte 1, dès ta prochaine séance).'));
  }

  const entete = () => [
    h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
    h('button', { type: 'button', class: 'bouton-aide-cours', onclick: () => lancerVisite('jeux', moi, VISITE_JEUX) }, '❓ Aide'),
    h('header', { class: ['entete-batiment', 'style-petanque'] }, illustration(),
      h('div', {}, h('p', { class: 'module' }, 'Jeux · Le terrain de pétanque'), h('h1', {}, 'Réviser ensemble'),
        h('p', {}, 'Défie tes camarades (jusqu’à 8), gagne des points dans le tournoi et des feuilles pour ta forêt.')))];

  // ——— L'accueil : l'encadré, les tuiles des jeux, le classement tout en bas ———
  function accueil(erreur = '') {
    const zoneClassement = h('section', { class: ['carte', 'bloc-classement'] });
    vider(main, ...entete(),
      h('section', { class: ['carte', 'bloc-jeux'] },
        h('h2', {}, '🎯 Choisis ton jeu'),
        h('div', { class: 'tuiles-jeux' }, Object.entries(JEUX).map(([cle, j]) => h('button', { type: 'button', class: 'tuile-jeu',
          onclick: () => { memo.jeu = cle; Object.assign(memo, { nbPaires: null, formule: null, etapesVues: 0, niveauxCartes: {}, action: null, mode: null, niveau: null, ou: null, module: null, chapitres: [], listeOuverte: false }); reglerJeu(); } },
          h('span', { class: 'icone', 'aria-hidden': 'true' }, j.icone), h('strong', {}, j.nom), h('span', { class: 'doux petit' }, j.phrase),
          h('span', { class: 'etiquettes-jeu' },
            j.coopSeul ? h('span', { class: 'etiquette-coop' }, '🤝 jeu d’équipe') : null,
            j.deux ? h('span', { class: 'etiquette-coop' }, '👥 à deux') : null,
            j.enLigne ? h('span', { class: 'etiquette-coop' }, '🌐 en ligne possible') : null)))),
        blocRevoir(),
        enLigneOk ? blocRejoindre(m => accueil(typeof m === 'string' ? m : '')) : null,
        erreur ? h('p', { class: 'erreur', role: 'alert' }, erreur) : null),
      zoneClassement);
    dessinerClassement(zoneClassement);
    lireClassement().then(() => { if (zoneClassement.isConnected) dessinerClassement(zoneClassement); }).catch(() => null);
    visiteSiPremiereFois('jeux', moi, VISITE_JEUX);
  }

  // Le classement (tournoi du mois, tous modules, ou depuis le début par module) : jeux/vue-classement.js.
  function dessinerClassement(zone) {
    vueClassement(zone, { cats, codes: codesClassement, moi, parties, communLu,
      choix: memo.choixClassement ??= { categorie: memo.categorie, periode: 'tournoi' } }, () => dessinerClassement(zone));
  }

  // ——— Les réglages d'un jeu : comment, où, quoi réviser ———
  // ——— Les réglages d'un jeu (idée 206, 13/12/2026 : proposition A choisie par Anthony, « escalier coloré ») ———
  // Les étapes apparaissent une à une, chacune avec sa couleur, son numéro et des logos ; le choix fait reste en couleur
  // pleine (on peut toujours en changer, les étapes suivantes se remettent à zéro) :
  //   1. Créer / Rejoindre (Rejoindre : page des 4 lettres) ; 2. Ensemble / Les uns contre les autres / Seul ;
  //   3. Sur cet ordinateur / Chacun son ordinateur (pas pour Seul) ; 4. le module (5 boutons) ;
  //   5. les chapitres, dans une liste déroulante, AUCUN coché au départ ; 6. Memory des végétaux : le niveau des cartes.
  async function reglerJeu(erreur = '') {
    const jeu = JEUX[memo.jeu];
    if (jeu.coopSeul && memo.mode === 'groupe') memo.mode = null;
    if (jeu.sansCoop && memo.mode === 'coop') memo.mode = null;
    if (memo.mode === 'solo') memo.ou = null;
    if (memo.mode && memo.mode !== 'solo' && !jeu.ici) memo.ou = 'enligne';
    if (memo.ou === 'enligne' && (!jeu.enLigne || !enLigneOk)) memo.ou = null;
    const avecModule = !jeu.chapitres && !jeu.sansChapitre;            // Horti’Jardi : chapitres de tous les modules
    const cat = cats.find(c => c.id === memo.module) ?? cats.find(c => c.id === memo.categorie) ?? cats[0];
    const proposes = jeu.sansChapitre || (avecModule && !memo.module) ? [] : await chapitresProposes(cat);
    memo.chapitres = memo.chapitres.filter(id => proposes.some(p => p.id === id));
    const [mini, maxi] = jeu.chapitres ?? [1, 99];

    // Un changement remet à zéro les étapes qui suivent.
    const suite = ['action', 'mode', 'ou', 'module', 'chapitres'];
    const changer = (cle, valeur) => {
      memo[cle] = valeur;
      memo.nbPaires = null;   // le nombre de paires se choisit à nouveau après tout changement
      memo.formule = null;    // Horti’Jardi : classique ou éclair, à choisir à nouveau
      if (cle === 'action' || cle === 'mode') memo.niveau = null;   // niveau « Ensemble » : jamais présélectionné
      for (const x of suite.slice(suite.indexOf(cle) + 1)) if (x === 'chapitres') memo.chapitres = []; else if (x !== 'module' || avecModule) memo[x] = null;
      if (cle === 'module') memo.categorie = valeur;
      if (cle === 'action' && valeur === 'rejoindre') return pageRejoindre();
      reglerJeu();
    };
    const gros = (actif, icone, titre, sous, onclick, desactive = false, aide = '') => h('button', { type: 'button', role: 'radio', 'aria-checked': actif ? 'true' : 'false',
      class: ['gros-choix', actif && 'actif'], disabled: desactive, title: aide, onclick },
      h('span', { class: 'logo-choix', 'aria-hidden': 'true' }, icone), h('strong', {}, titre), sous ? h('span', { class: 'petit sous-choix' }, sous) : null);
    let n = 0;
    const vues = memo.etapesVues ?? 0;   // seule une étape qui vient d'apparaître glisse en douceur (pas de clignotement)
    const etape = (couleur, titre, ...contenu) => h('section', { class: ['etape-reglage', `etape-${couleur}`, n >= vues && 'nouvelle'] },
      h('h2', { class: 'titre-etape' }, h('span', { class: 'numero-etape' }, ++n), titre), ...contenu);
    // Dégradé (Anthony, 13/12/2026) : dans une étape, les cases vont du plus clair au plus foncé dans la couleur du numéro.
    const ligne = (aria, ...boutons) => {
      const cases = boutons.flat().filter(Boolean);
      cases.forEach((b, i) => { const t = cases.length > 1 ? i / (cases.length - 1) : 0.5; b.style.setProperty('--teinte', `${Math.round(22 + t * 78)}%`); if (t > 0.45) b.classList.add('case-foncee'); });
      return h('div', { class: ['gros-choix-ligne', 'degrade', cases.some(b => b.classList.contains('actif')) && 'deja-choisi'], role: 'radiogroup', 'aria-label': aria }, cases);
    };

    const etapes = [etape('action', 'Que veux-tu faire ?', ligne('Que veux-tu faire ?',
      gros(memo.action === 'creer', '🎲', 'Créer une partie', 'Tu choisis comment jouer et quoi réviser.', () => changer('action', 'creer')),
      gros(memo.action === 'rejoindre', '🔑', 'Rejoindre une partie', 'Un camarade t’a donné 4 lettres.', () => changer('action', 'rejoindre'),
        !jeu.enLigne || !enLigneOk, !enLigneOk ? 'Rejoindre demande Internet.' : '')),
      // Duel seulement : habiller ses animaux, sur la ligne en dessous (Anthony, 01/01/2027).
      memo.jeu === 'duel' ? boutonGardeRobe(main, () => reglerJeu()) : null)];
    if (memo.action === 'creer') {
      etapes.push(etape('mode', 'Comment jouez-vous ?', ligne('Comment jouez-vous ?',
        jeu.sansCoop ? null : gros(memo.mode === 'coop', '🤝', 'Ensemble', 'Toute l’équipe contre le jeu. Ne compte pas pour le classement.', () => changer('mode', 'coop')),
        jeu.coopSeul ? null : gros(memo.mode === 'groupe', '⚔️', jeu.deux ? 'À deux' : 'Les uns contre les autres', 'Compte pour le tournoi et le classement.', () => changer('mode', 'groupe')),
        gros(memo.mode === 'solo', '🙋', 'Seul', jeu.deux ? 'Contre l’ordinateur.' : 'Pour t’entraîner. Ne compte pas pour le classement.', () => changer('mode', 'solo'))),
        memo.mode === 'coop' && aDesNiveaux(memo.jeu) ? [
          h('h3', { class: 'titre-niveau' }, memo.niveau ? '🎯 Le niveau de l’objectif d’équipe' : '🎯 Choisis le niveau de l’objectif d’équipe pour continuer'),
          ligne('Niveau de l’objectif', ...NIVEAUX_COOP.map(nv => gros(memo.niveau === nv.cle, nv.icone, nv.nom, texteObjectif(memo.jeu, nv.cle).replace('Ensemble : ', ''), () => { memo.niveau = nv.cle; reglerJeu(); })))] : null));
    }
    // Ensemble : il faut d'abord choisir le niveau de l'objectif (aucun n'est présélectionné, demande d'Anthony).
    const niveauOk = memo.mode !== 'coop' || !aDesNiveaux(memo.jeu) || !!memo.niveau;
    if (memo.action === 'creer' && memo.mode && memo.mode !== 'solo' && niveauOk) {
      etapes.push(etape('ou', 'Où jouez-vous ?', ligne('Où jouez-vous ?',
        gros(memo.ou === 'ici', '💻', 'Sur cet ordinateur', 'Chacun son tour sur le même écran.', () => changer('ou', 'ici'),
          !jeu.ici, jeu.ici ? '' : 'Ce jeu n’a pas de sens sur un seul écran (on verrait la carte de l’autre).'),
        gros(memo.ou === 'enligne', '🌐', 'Chacun son ordinateur', enLigneOk ? 'Tes camarades rejoignent avec 4 lettres.' : 'Demande Internet.', () => changer('ou', 'enligne'),
          !jeu.enLigne || !enLigneOk, !enLigneOk ? 'Le jeu en ligne demande Internet.' : ''))));
    }
    const modeOk = memo.action === 'creer' && niveauOk && (memo.mode === 'solo' || (memo.mode && memo.ou));
    if (modeOk && avecModule) {
      etapes.push(etape('module', 'Quel module ?', ligne('Quel module ?',
        ...cats.map(c => gros(memo.module === c.id, c.icone, c.id === 'RV' ? 'Végétaux' : c.id, c.id === 'RV' ? 'Reconnaissance' : c.nom?.replace(/^MP\d\s*[:·–-]?\s*/, '') ?? '', () => changer('module', c.id))))));
    }
    const moduleOk = modeOk && (!avecModule || memo.module);
    if (moduleOk && !jeu.sansChapitre) {
      const cocher = (id, oui) => { memo.nbPaires = null; memo.chapitres = oui ? [...new Set([...memo.chapitres, id])] : memo.chapitres.filter(x => x !== id); memo.listeOuverte = true; reglerJeu(); };
      const titres = memo.chapitres.map(id => proposes.find(p => p.id === id)?.titre ?? id);
      const groupes = [...new Set(proposes.map(p => p.groupe))];
      const liste = h('details', { class: 'liste-chapitres', open: memo.listeOuverte ? true : null, ontoggle: e => { memo.listeOuverte = e.target.open; } },
        h('summary', {}, h('span', { class: 'logo-liste', 'aria-hidden': 'true' }, '📖'),
          h('span', {}, memo.chapitres.length ? `${memo.chapitres.length} chapitre${memo.chapitres.length > 1 ? 's' : ''} : ${titres.join(' · ')}` : (jeu.chapitres ? `Choisis de ${mini} à ${maxi} chapitres…` : 'Choisis un ou plusieurs chapitres…'))),
        proposes.length ? groupes.map(g => h('div', { class: 'groupe-chapitres' },
          groupes.length > 1 ? h('p', { class: 'doux petit' }, g) : null,
          proposes.filter(p => p.groupe === g).map(p => h('label', { class: 'case-chapitre' },
            h('input', { type: 'checkbox', checked: memo.chapitres.includes(p.id), disabled: !memo.chapitres.includes(p.id) && memo.chapitres.length >= maxi, onchange: e => cocher(p.id, e.target.checked) }),
            ` ${p.titre}`)))) : h('p', { class: 'doux' }, 'Pas encore de chapitre avec assez de questions pour ce jeu dans ce module : choisis un autre module ou un autre jeu.'));
      etapes.push(etape('chapitres', jeu.chapitres ? `Quels chapitres ? (${mini} à ${maxi})` : 'Quels chapitres ?', liste));
    }
    const chapitresOkAvant = moduleOk && (jeu.sansChapitre || memo.chapitres.length >= mini);
    // Memory : COMBIEN DE PAIRES ? de 1 à 12 au plus (Anthony, 01/01/2027), ou moins si les chapitres ont moins de cartes ; 8 à 10 conseillé ; rien de
    // présélectionné (Anthony, 13/12/2026).
    let pairesOk = true;
    if (chapitresOkAvant && memo.jeu === 'memory') {
      const max = Math.min(12, (await cartesDuChoix(cat)).paires.length);
      if (memo.nbPaires > max) memo.nbPaires = null;
      pairesOk = !!memo.nbPaires;
      const conseil = n => n >= 8 && n <= 10;
      etapes.push(etape('paires', 'Combien de paires ?', max ? [
        h('div', { class: 'choix-nombre', role: 'radiogroup', 'aria-label': 'Combien de paires ?' },
          Array.from({ length: max }, (_, i) => i + 1).map(n => h('button', { type: 'button', role: 'radio', 'aria-checked': memo.nbPaires === n ? 'true' : 'false',
            class: ['nombre-paires', memo.nbPaires === n && 'actif', conseil(n) && 'conseille'], title: conseil(n) ? 'Conseillé' : null,
            style: `--teinte:${Math.round(22 + (max > 1 ? (n - 1) / (max - 1) : 0.5) * 78)}%`, onclick: () => { memo.nbPaires = n; reglerJeu(); } }, n))),
        h('p', { class: 'conseil-paires' }, max >= 8 ? `⭐ Conseillé : entre 8 et ${Math.min(10, max)} paires.` : `⭐ Ces chapitres donnent ${max} paire${max > 1 ? 's' : ''} au plus.`, ` Maximum : ${max}.`)]
        : h('p', { class: 'doux' }, 'Pas encore de paires dans ces chapitres : choisis-en d’autres.')));
    }
    // Horti’Jardi Poursuit : PARTIE CLASSIQUE (le plateau) ou PARTIE ÉCLAIR (sans plateau) ; rien de présélectionné
    // (Anthony, 13/12/2026).
    let formuleOk = true;
    if (chapitresOkAvant && pairesOk && jeu.formules) {
      formuleOk = !!memo.formule;
      etapes.push(etape('paires', 'Quelle partie ?', ligne('Quelle partie ?',
        ...jeu.formules.map(f => gros(memo.formule === f.cle, f.icone, f.nom, f.sous, () => { memo.formule = f.cle; reglerJeu(); })))));
    }
    const chapitresOk = chapitresOkAvant && pairesOk && formuleOk;
    if (chapitresOk && avecNiveauxCartes(memo.jeu, cat.id)) {
      etapes.push(memo.ou === 'ici'
        ? etape('niveau', 'Niveau des cartes', h('p', { class: 'niveau-impose' }, '🌱 Facile pour tout le monde : nom français + nom latin (sur un même ordinateur, le niveau ne se choisit pas).'))
        : etape('niveau', !niveauDe(moi) ? 'Choisis ton niveau de cartes' : memo.mode === 'solo' ? 'Ton niveau de cartes' : 'Ton niveau de cartes (chacun choisit le sien)',
          choixNiveauCartes(niveauDe(moi), cle => { memo.niveauxCartes[moi] = cle; reglerJeu(); })));
    }

    const niveauCartesOk = !chapitresOk || !avecNiveauxCartes(memo.jeu, cat.id) || memo.ou === 'ici' || !!niveauDe(moi);
    const continuer = () => (memo.mode === 'solo' ? explication(cat, [moi], null) : quiJoue());
    const creerEnLigne = async () => {
      const reglages = await reglagesPartie(cat);
      salon.creer(main, { ...reglages, hote: moi, joueurs: [moi], niveauxCartes: { [moi]: niveauDe(moi) } }, { moi, deux: !!jeu.deux, lancer: s => explicationEnLigne(s), retour: m => reglerJeu(typeof m === 'string' ? m : '') })
        .catch(err => reglerJeu(err.message));
    };
    memo.etapesVues = n;
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => accueil() }, '← Retour aux jeux'),
      h('section', { class: ['carte', 'reglages-jeu'] },
        h('header', { class: 'titre-reglages' }, h('span', { class: 'icone', 'aria-hidden': 'true' }, jeu.icone),
          h('div', {}, h('h1', {}, jeu.nom), h('p', { class: 'doux' }, jeu.phrase))),
        etapes,
        erreur ? h('p', { class: 'erreur', role: 'alert' }, erreur) : null,
        chapitresOk && niveauCartesOk ? (memo.mode === 'solo' || memo.ou === 'ici'
          ? h('button', { type: 'button', class: 'bouton principal large bouton-lancer', onclick: continuer }, memo.mode === 'solo' ? `${jeu.icone} Lancer la partie` : '➡️ Continuer : qui joue ?')
          : h('button', { type: 'button', class: 'bouton principal large bouton-lancer', onclick: creerEnLigne }, '🌐 Créer la partie en ligne')) : null));
    if (n > 1) main.querySelector('.etape-reglage:last-of-type')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // « Rejoindre une partie » : la page des 4 lettres (idée 206).
  function pageRejoindre(erreur = '') {
    const champ = h('input', { type: 'text', class: 'champ-salon grand', maxlength: 4, autocomplete: 'off', placeholder: 'K7QM', 'aria-label': 'Les 4 lettres de la partie' });
    const retour = m => pageRejoindre(typeof m === 'string' ? m : '');
    const rejoindre = () => salon.rejoindre(main, String(champ.value).toUpperCase().trim(), { moi, lancer: s => explicationEnLigne(s), retour })
      .catch(err => pageRejoindre(err.message));
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); rejoindre(); } });
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => { memo.action = null; reglerJeu(); } }, '← Retour'),
      h('section', { class: ['carte', 'reglages-jeu', 'page-rejoindre'] },
        h('span', { class: 'logo-choix grand', 'aria-hidden': 'true' }, '🔑'),
        h('h1', {}, 'Rejoindre une partie'),
        h('p', {}, 'Tape les 4 lettres que ton camarade voit sur son écran.'),
        champ,
        erreur ? h('p', { class: 'erreur', role: 'alert' }, erreur) : null,
        h('button', { type: 'button', class: 'bouton principal large', onclick: rejoindre }, '🔑 Rejoindre')));
    champ.focus();
  }

  // ——— Sur cet ordinateur : qui joue ? Chaque camarade prouve que c'est bien lui (code + mot de passe) ———
  function quiJoue(erreur = '') {
    const jeu = JEUX[memo.jeu];
    const cat = cats.find(c => c.id === memo.categorie) ?? cats[0];
    const niveaux = avecNiveauxCartes(memo.jeu, cat.id);   // Memory des végétaux : Facile pour tous sur cet ordinateur
    const champCode = h('input', { type: 'text', id: 'adversaire', autocomplete: 'off', maxlength: 8, placeholder: 'Code', 'aria-label': 'Code du camarade' });
    const champMdp = h('input', { type: 'password', id: 'adversaire-mdp', autocomplete: 'off', maxlength: 12, placeholder: 'Mot de passe', 'aria-label': 'Mot de passe du camarade' });
    const ajouter = async () => {
      const autre = String(champCode.value).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!autre) return quiJoue('Tape le code du camarade.');
      if (autre === moi) return quiJoue('C’est ton propre code : ajoute un camarade.');
      if (memo.autres.includes(autre)) return quiJoue('Ce joueur est déjà inscrit.');
      if (memo.autres.length >= MAX_JOUEURS - 1) return quiJoue(`${MAX_JOUEURS} joueurs au plus.`);
      const r = await D.verifierMotDePasse(autre, champMdp.value);
      if (r.erreur === 'code') return quiJoue('Ce code n’existe pas dans la classe.');
      if (r.erreur) return quiJoue(`Le mot de passe de ${autre} n’est pas le bon.`);
      const commun = await import('../en-commun.js');
      commun.ajouterCoequipier(autre, await commun.cleEspace(autre, champMdp.value));
      memo.autres.push(autre); quiJoue();
      document.getElementById('adversaire')?.focus();
    };
    for (const c of [champCode, champMdp]) c.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ajouter(); } });
    const lancer = async () => {
      if (champCode.value.trim()) return ajouter();
      if (!memo.autres.length && memo.mode === 'groupe') return quiJoue('Ajoute au moins un camarade (son code et son mot de passe) pour jouer les uns contre les autres.');
      explication(cat, [moi, ...memo.autres], null);
    };
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => reglerJeu() }, '← Retour aux réglages'),
      h('section', { class: ['carte', 'reglages-jeu', 'qui-joue'] },
        h('header', { class: 'titre-reglages' }, h('span', { class: 'icone', 'aria-hidden': 'true' }, jeu.icone),
          h('div', {}, h('h1', {}, `${jeu.nom} · Qui joue ?`),
            h('p', { class: 'doux' }, memo.mode === 'groupe' ? '👥 Les uns contre les autres : la partie compte pour le classement de chaque joueur.' : '🤝 Ensemble : toute l’équipe contre le jeu.'))),
        h('div', { class: 'champ-adversaire' },
          h('label', { for: 'adversaire' }, 'Chaque camarade tape son code et son mot de passe (c’est la preuve que c’est bien lui) :'),
          h('div', { class: 'ligne-ajout' }, champCode, champMdp, h('button', { type: 'button', class: 'bouton secondaire', onclick: ajouter, disabled: memo.autres.length >= MAX_JOUEURS - 1 }, '+ Ajouter')),
          h('ul', { class: 'liste-joueurs', 'aria-label': 'Les joueurs' },
            h('li', { class: 'moi' }, `${moi} (toi, déjà connecté)`),
            memo.autres.map(c => h('li', {}, `✅ ${nomAffiche(c)}`, h('button', { type: 'button', class: 'retirer-joueur', 'aria-label': `Retirer ${nomAffiche(c)}`, onclick: () => { memo.autres = memo.autres.filter(x => x !== c); quiJoue(); } }, '✕')))),
          niveaux ? h('p', { class: 'niveau-impose' }, '🌱 Cartes en niveau Facile pour tout le monde (nom français + nom latin).') : null,
          h('span', { class: 'doux petit' }, `${memo.autres.length + 1} joueur${memo.autres.length ? 's' : ''} sur ${MAX_JOUEURS} · chacun son tour sur cet écran. La partie compte pour chaque joueur (badges, feuilles).`)),
        erreur ? h('p', { class: 'erreur', role: 'alert' }, erreur) : null,
        h('button', { type: 'button', class: 'bouton principal large', onclick: lancer }, `${jeu.icone} Lancer la partie`)));
    champCode.focus();
  }


  // Les réglages d'une partie (les mêmes pour tous les ordinateurs d'une partie en ligne).
  // Les cartes des chapitres choisis (gardées en mémoire tant que le choix ne change pas).
  let cartesEnCache = null;
  async function cartesDuChoix(cat) {
    const cle = `${memo.jeu}|${cat.id}|${memo.chapitres.join(',')}`;
    if (cartesEnCache?.cle === cle) return structuredClone(cartesEnCache.cartes);
    const cartes = JEUX[memo.jeu].sansChapitre ? { paires: [], questions: [] } : await paquetDeChapitres(cat.id, memo.chapitres.filter(id => !id.startsWith('theme:')));
    // Memory des végétaux : une photo d'un côté, le nom français + le nom latin de l'autre (idée 200).
    if (memo.jeu === 'memory' && cat.id === 'RV') cartes.paires = pairesAvecPhoto(cartes.paires, await chargerCarnet(await coursDuModule('RV')));
    cartesEnCache = { cle, cartes: alleger(cartes) };
    return structuredClone(cartesEnCache.cartes);
  }
  async function reglagesPartie(cat) {
    const proposes = await chapitresProposes(cat);
    const titres = memo.chapitres.map(id => proposes.find(p => p.id === id)?.titre ?? id);
    return { jeu: memo.jeu, mode: memo.mode, niveau: memo.niveau, niveauxCartes: { ...memo.niveauxCartes }, nbPaires: memo.nbPaires ?? null, formule: memo.formule ?? null, categorie: cat.id, chapitres: memo.chapitres, titre: titres.join(' · ') || cat.nom,
      graine: Math.floor(Math.random() * 2 ** 31), paquet: await cartesDuChoix(cat) };
  }
  // Une partie en ligne garde un paquet de taille raisonnable (Firebase : 1 Mo par document au plus).
  const alleger = p => ({ paires: p.paires.slice(0, 80), questions: p.questions.slice(0, 200).map(({ question, choix, bonne, explication, chapitre, cle }) => ({ question, choix, bonne, explication: explication ?? null, chapitre: chapitre ?? null, ...(cle ? { cle } : {}) })) });

  // Le petit temps d'explication avant chaque partie : les règles en 4 phrases, à lire (ou écouter) ensemble.
  function explication(cat, joueurs, enLigne) {
    const jeu = JEUX[memo.jeu];
    const regles = ((enLigne?.formule ?? memo.formule) === 'eclair' && jeu.reglesEclair) || jeu.regles;
    const texteOral = `${jeu.nom}. ${regles.join(' ')}`;
    const lancer = async () => { arreterLecture(); son('lancement'); partie(enLigne ?? { ...(await reglagesPartie(cat)), joueurs }); };
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => { arreterLecture(); if (enLigne) accueil(); else reglerJeu(); } }, '← Retour'),
      h('section', { class: 'carte regles-jeu' },
        h('p', { class: 'icone-regles', 'aria-hidden': 'true' }, jeu.icone),
        h('h1', {}, `Comment on joue ? · ${jeu.nom}`),
        h('ol', { class: 'liste-regles' }, regles.map(r => h('li', {}, r))),
        memo.mode === 'coop' && aDesNiveaux(memo.jeu) ? h('p', { class: 'objectif-coop' }, `🤝 ${texteObjectif(memo.jeu, enLigne?.niveau ?? memo.niveau).replace(/\.$/, '')} (niveau ${NIVEAUX_COOP.find(n => n.cle === (enLigne?.niveau ?? memo.niveau))?.nom ?? 'Moyen'}). La partie ne compte pas pour le classement.`) : null,
        h('p', { class: 'doux' }, joueurs.length > 1
          ? `${joueurs.length} joueurs : ${noms(joueurs)}. ${enLigne ? 'Chacun joue sur son ordinateur.' : 'Vous jouez sur le même écran, chacun son tour — passez-vous la souris ou la tablette.'}`
          : memo.mode === 'coop' ? 'Tu joues seul contre le jeu : atteins l’objectif !' : 'Tu joues seul : c’est un entraînement, il ne compte pas pour le classement.'),
        h('div', { class: 'actions-village' },
          voixDisponible() ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => lireTexte(texteOral) }, '🔊 Écouter les règles') : null,
          h('button', { type: 'button', class: 'bouton principal', 'data-sans-clic': '', onclick: lancer }, '▶️ C’est parti !'))));
    main.querySelector('.regles-jeu .principal')?.focus();
  }
  function explicationEnLigne(s) {
    memo.jeu = s.jeu; memo.mode = s.mode; memo.niveau = s.niveau ?? 'moyen'; memo.formule = s.formule ?? null;
    const cat = cats.find(c => c.id === s.categorie) ?? cats[0];
    explication(cat, s.joueurs, s);
  }

  // Une partie. r : réglages (+ code du salon si en ligne).
  function partie(r) {
    const cat = cats.find(c => c.id === r.categorie) ?? cats[0];
    const jeu = JEUX[r.jeu];
    const enLigne = r.code ? { code: r.code, moi } : null;
    const joueurs = r.joueurs;
    const table = creerTable({ joueurs, salon: enLigne, graine: r.graine });
    const zone = h('div', { class: 'zone-jeu' });
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => { table.fermer(); accueil(); } }, '← Quitter la partie'),
      jeu.titrePropre ? null : h('h1', {}, `${jeu.icone} ${jeu.nom}${jeu.sansChapitre ? '' : ` · ${r.titre}`}`),
      enLigne ? h('p', { class: 'doux petit' }, `🌐 Partie en ligne ${r.code} · ${noms(joueurs)}`) : null,
      zone);
    const coop = r.mode === 'coop';
    if (r.jeu === 'memory' && r.paquet.paires.length < 1) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de cartes dans ces chapitres.')); return; }
    const options = r.jeu === 'memory' ? { nbPaires: r.nbPaires ?? (joueurs.length > 4 ? 10 : joueurs.length > 2 ? 8 : 6) } : r.jeu === 'trivial' ? { formule: r.formule ?? 'classique' } : r.jeu === 'duel' ? { parJoueur: r.revision ? r.paquet.questions.length : joueurs.length > 4 ? 3 : joueurs.length > 2 ? 4 : 5 } : {};
    const contexte = { paires: Math.min(options.nbPaires ?? 0, r.paquet.paires.length), questions: (options.parJoueur ?? 5) * joueurs.length };
    const idPartie = enLigne ? `partie-${r.code}-${r.graine}` : null;
    const finir = (scores, infos = {}) => { table.fermer(); son('fin'); effacerTour(zone); (coop ? resultatCoop : resultat)(r, cat, joueurs, scores, infos, contexte, idPartie); };
    jeu.module.jouer(zone, { paquet: r.paquet, joueurs: joueurs.map(nomAffiche), table, ...options, ...(coop ? optionsDuNiveau(r.jeu, r.niveau) : {}), coop, solo: r.mode === 'solo', categorie: cat.id, chapitres: r.chapitres, fin: finir,
      niveaux: niveauxDeLaPartie(r, joueurs, cat) });
    if (LANCEMENT_DIRECT.includes(r.jeu) && !zone.querySelector(':scope > p.carte')) annoncerLancement(zone, { joueurs: joueurs.map(nomAffiche), qui: 0, table });
    table.demarrer();
  }

  // La partie est notée pour CHAQUE joueur : sur cet ordinateur (journal) et dans l'espace en ligne de chacun.
  // En ligne, chaque ordinateur note la partie de son élève, avec le même numéro (jamais comptée deux fois).
  const noter = (action, joueurs, id) => D.noterAction(id ? { ...action, id } : action, { codes: id ? [moi] : joueurs });
  const boutonsFin = r => h('div', { class: 'actions-village' },
    r.revision ? (questionsARevoir(moi).length ? h('button', { type: 'button', class: 'bouton principal', onclick: () => revoir() }, '🔁 Revoir les questions qui restent') : null)
      : r.code ? null : h('button', { type: 'button', class: 'bouton principal', 'data-sans-clic': '', onclick: async () => { son('lancement'); partie({ ...r, graine: Math.floor(Math.random() * 2 ** 31) }); } }, '🔁 Rejouer'),
    r.code && r.hote === moi ? h('button', { type: 'button', class: 'bouton principal', onclick: () => salon.rejouer(r.code).catch(() => null) }, '🔁 Rejouer (même partie en ligne)') : null,
    r.code && r.hote !== moi ? h('p', { class: 'doux petit' }, `Pour rejouer, ${nomAffiche(r.hote)} relance la partie.`) : null,
    h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { salon.arreterAttente(); accueil(); } }, 'Choisir un autre jeu'),
    h('a', { class: 'bouton secondaire', href: '#/', onclick: () => salon.arreterAttente() }, 'Retour au village'));
  // En ligne : quand l'hôte relance, tous les ordinateurs repartent ensemble.
  const attendreRelance = r => { if (r.code) salon.attendreRelance(r.code, r.graine, s => partie({ ...s, code: r.code })); };

  function resultatCoop(r, cat, joueurs, scores, infos, ctx, id) {
    const gagne = objectifAtteint(r.jeu, r.niveau, scores, infos, ctx);
    const avant = J.feuillesGagnees(moi);
    const suivi = suiviQuestions(infos, joueurs, id);
    noter({ type: 'partie-coop', jeu: r.jeu, niveau: r.niveau ?? 'moyen', categorie: cat.id, joueurs, gagne, score: scores.reduce((a, b) => a + b, 0), ...suivi }, joueurs, id);
    const gain = J.feuillesGagnees(moi) - avant;
    if (gain > 0) setTimeout(() => annoncer(`+${gain} 🍃 pour ta forêt !`), 400);
    vider(main, h('section', { class: ['carte', 'resultat-partie', 'resultat-coop', gagne ? 'gagne' : 'perdu'] },
      h('p', { class: 'icone-regles', 'aria-hidden': 'true' }, gagne ? '🏆' : '🌱'),
      h('h2', {}, gagne ? (joueurs.length > 1 ? 'Bravo l’équipe : objectif atteint !' : 'Bravo : objectif atteint !') : 'Pas cette fois… mais on y était presque !'),
      h('p', {}, texteObjectif(r.jeu, r.niveau) || (JEUX[r.jeu].objectif ?? '')),
      infos.detail ? h('p', { class: 'score-final' }, infos.detail) : null,
      joueurs.length > 1 ? h('p', { class: 'doux' }, `Merci à ${noms(joueurs)} : vous avez joué ensemble. ${gagne ? 'Chacun gagne des feuilles pour sa forêt.' : 'On réessaie ? Chaque partie fait progresser.'}`) : null,
      h('p', { class: 'doux petit' }, 'Partie en équipe : elle ne compte pas pour le classement.'),
      blocRatees(suivi, joueurs),
      boutonsFin(r)));
    attendreRelance(r);
  }

  function resultat(r, cat, joueurs, scores, infos, ctx, id) {
    let bilan;
    const suivi = suiviQuestions(infos, joueurs, id);
    if (joueurs.length >= 2) {
      const avantPts = joueurs.map(c => pointsDe(cat.id, c, codes, parties));
      // Memory des végétaux : le niveau de cartes de chacun, noté avec la partie (gains au classement, idée 205).
      const niveaux = niveauxDeLaPartie(r, joueurs, cat);
      const deltas = gainsSelonNiveaux(apresPartieMulti(avantPts, scores), niveaux);
      const avant = J.feuillesGagnees(moi);
      const entree = noter({ type: 'partie', jeu: r.jeu, categorie: cat.id, joueurs, scores, ...(niveaux ? { niveaux } : {}), ...suivi }, joueurs, id);
      // Le classement commun de la classe (idée 177) : la partie y est rangée tout de suite (sinon au prochain passage).
      if (!entree.bloquee) { partagerPartie(entree, codes); parties = [...parties.filter(p => p.id !== entree.id), entree]; }
      const gain = J.feuillesGagnees(moi) - avant;
      if (gain > 0) setTimeout(() => annoncer(`+${gain} 🍃 pour ta forêt !`), 400);
      const ordre = joueurs.map((j, i) => i).sort((a, b) => scores[b] - scores[a]);
      const max = scores[ordre[0]], premiers = ordre.filter(i => scores[i] === max);
      // Égalités (idée 201) : un message clair ; entre ex æquo, aucun point n'est gagné ni perdu.
      const toutEgal = premiers.length === joueurs.length, desEgalites = new Set(scores).size < scores.length;
      const messageEgalite = toutEgal ? h('p', { class: 'message-egalite' }, `🤝 Égalité parfaite (${scores.join(' à ')}) : personne ne gagne ni ne perd de points.`)
        : desEgalites ? h('p', { class: 'message-egalite' }, '🤝 Entre joueurs à égalité, aucun point n’est gagné ni perdu.') : null;
      const titre = toutEgal ? 'Égalité ! 🤝' : premiers.length > 1 ? `Égalité en tête : ${noms(premiers.map(i => joueurs[i]))} !` : `${nomAffiche(joueurs[premiers[0]])} gagne ! 🏆`;
      const medaille = rg => ['🥇', '🥈', '🥉'][rg] ?? `${rg + 1}.`;
      bilan = [h('h2', {}, titre), infos.detail ? h('p', { class: 'score-final' }, infos.detail) : null, messageEgalite,
        h('table', { class: 'classement resultat-groupe' },
          h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Joueur'), h('th', {}, r.jeu === 'course' ? 'Case' : 'Score'), h('th', {}, 'Points'))),
          h('tbody', {}, ordre.map(i => h('tr', { class: joueurs[i] === moi ? 'moi' : null },
            h('td', {}, medaille(scores.filter(s => s > scores[i]).length)),
            h('td', { class: 'code' }, nomAffiche(joueurs[i]), niveaux ? h('span', { class: 'doux petit' }, ` · ${niveauCartes(niveaux[i]).icone} ${niveauCartes(niveaux[i]).nom} (${niveauCartes(niveaux[i]).texteFois})`) : null), h('td', {}, scores[i]),
            h('td', {}, deltas[i] === 0 && toutEgal ? `${avantPts[i]} (= 0, égalité)` : `${avantPts[i]} → ${avantPts[i] + deltas[i]} (${deltas[i] >= 0 ? '+' : ''}${deltas[i]})`)))))];
    } else {
      if (r.revision) {
        D.noterAction({ type: 'revision-jeux', jeu: 'duel', score: scores[0], sur: r.paquet.questions.length, ...suivi });
        const restent = questionsARevoir(moi).length;
        bilan = [h('h2', {}, scores[0] === r.paquet.questions.length ? 'Bravo : toutes retenues ! 🎉' : 'Révision terminée'),
          h('p', { class: 'score-final' }, `${scores[0]} question${scores[0] > 1 ? 's' : ''} réussie${scores[0] > 1 ? 's' : ''} sur ${r.paquet.questions.length}`),
          h('p', { class: 'doux' }, restent ? `Il reste ${restent} question${restent > 1 ? 's' : ''} à revoir : ${restent > 1 ? 'elles reviendront' : 'elle reviendra'}.` : 'Plus aucune question à revoir.')];
        vider(main, h('section', { class: 'carte resultat-partie' }, bilan, blocRatees(suivi, joueurs), boutonsFin(r)));
        return;
      }
      // Memory seul : le record de coups (Anthony, 13/12/2026), à conditions égales (module, paires, niveau des cartes).
      // Deux records : l'absolu du module (toutes parties confondues) et celui du (des) chapitre(s) joué(s).
      const records = r.jeu === 'memory' && Number.isFinite(infos.coups) ? (() => {
        const actions = D.actionsDe(moi), chap = r.chapitres?.length ? r.chapitres : null, paires = infos.paires ?? null;
        const aPaires = paires ? ` à ${paires} paire${paires > 1 ? 's' : ''}` : '';
        const nomModule = (cat.id === 'RV' ? 'des végétaux' : `du module ${cat.id}`) + aPaires;
        return [{ icone: '🏆', ...bilanRecord(infos.coups, recordMemory(actions, { categorie: cat.id, paires }), nomModule) },
          chap ? { icone: '📖', ...bilanRecord(infos.coups, recordMemory(actions, { categorie: cat.id, chapitres: chap, paires }), (chap.length > 1 ? 'de ces chapitres' : `du chapitre « ${r.titre} »`) + aPaires) } : null].filter(Boolean);
      })() : null;
      D.noterAction({ type: 'entrainement', jeu: r.jeu, categorie: cat.id, score: scores[0], coups: infos.coups ?? null, ...(records ? { paires: infos.paires ?? null, chapitres: r.chapitres ?? [] } : {}), ...suivi });
      if (records?.some(x => x.nouveau)) setTimeout(() => feuArtifice(null, 6), 300);
      // Le classement CACHÉ (Anthony, 13/12/2026) : seulement la place de l'élève, jamais la liste.
      const zoneRang = records && codesClassement.includes(moi) ? h('p', { class: 'rang-memory doux', role: 'status' }, '⏳ Je compare avec ta classe…') : null;
      if (zoneRang) {
        const paires = infos.paires ?? null, quoi = `au Memory ${cat.id === 'RV' ? 'des végétaux' : `du module ${cat.id}`} à ${paires} paire${paires > 1 ? 's' : ''}`;
        rangApresPartie({ code: moi, coups: infos.coups, categorie: cat.id, paires, codes: codesClassement, partager: !D.estCompteTest(moi) && !D.lectureSeule() })
          .then(rg => { if (!rg) { zoneRang.remove(); return; } zoneRang.textContent = texteRang(rg, quoi); zoneRang.classList.remove('doux'); if (rg.rang === 1) zoneRang.classList.add('premier'); })
          .catch(() => zoneRang.remove());
      }
      const texte = infos.detail ?? (r.jeu === 'memory' ? `Toutes les paires en ${infos.coups} coups` : r.jeu === 'course' ? `Arrivé à la case ${scores[0]}` : `${scores[0]} point${scores[0] > 1 ? 's' : ''}`);
      bilan = [h('h2', {}, 'Bravo, entraînement terminé !'), h('p', { class: 'score-final' }, texte),
        records ? records.map(x => h('p', { class: ['record-memory', x.nouveau && 'nouveau'] }, `${x.icone} ${x.texte}`)) : null,
        zoneRang,
        h('p', { class: 'doux' }, 'L\'entraînement ne compte pas pour le classement : défie tes camarades pour gagner des points.')];
    }
    vider(main, h('section', { class: 'carte resultat-partie' }, bilan, blocRatees(suivi, joueurs), boutonsFin(r)));
    attendreRelance(r);
  }

  // #/petanque/K7QM : rejoindre directement une partie en ligne.
  if (params[0] && /^[A-Z0-9]{4}$/i.test(params[0])) salon.rejoindre(main, params[0].toUpperCase(), { moi, lancer: s => explicationEnLigne(s), retour: () => accueil() }).catch(err => accueil(err.message));
  else accueil();
}
