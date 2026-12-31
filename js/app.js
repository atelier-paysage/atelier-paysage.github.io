// Le chef d'orchestre du site : lit l'adresse (#/cours/…), affiche la bonne page, tient l'en-tête à jour.
import { h, vider } from './dom.js';
import * as D from './donnees.js';
import { appliquerAffichage, installerAffichage } from './affichage.js';
import { PAGES_EN_ATTENTE, surCetOrdinateur } from './en-attente.js';
import { barreRegard, installerRegard } from './regard.js';
import { preparerVoix, arreterLecture } from './cours/voix.js';
import { pseudoDuCode, nomAffiche } from './pseudo.js';
import { installerPhrases } from './phrases.js';

appliquerAffichage();          // taille, police, mode nuit, mode calme : avant le premier affichage

const PAGES = {
  '':           { module: () => import('./pages/village.js'),     eleve: true,  nav: 'cours' },
  batiment:     { module: () => import('./pages/batiment.js'),    eleve: true,  nav: 'cours', zoom: true },
  petanque:     { module: () => import('./pages/petanque.js'),    eleve: true,  nav: 'cours', zoom: true },
  cours_liste:  { module: () => import('./pages/accueil.js'),     eleve: true,  nav: 'cours' },
  cours:        { module: () => import('./pages/cours.js'),       eleve: true,  nav: 'cours' },
  fiche:        { module: () => import('./pages/fiche.js'),       eleve: true,  nav: 'cours' },   // idée 245
  exercice:     { module: () => import('./pages/exercice.js'),    eleve: true,  nav: 'cours' },
  evaluation:   { module: () => import('./pages/evaluation.js'),  eleve: true,  nav: 'cours' },
  progression:  { module: () => import('./pages/progression.js'), eleve: true,  nav: 'progression' },
  reviser:      { module: () => import('./pages/reviser.js'),     eleve: true,  nav: 'cours' },
  leitner:      { module: () => import('./pages/leitner.js'),     eleve: true,  nav: 'cours' },
  badges:       { module: () => import('./pages/badges.js'),      eleve: true,  nav: 'progression' },
  entrainement: { module: () => import('./pages/entrainement.js'), eleve: true,  nav: 'cours' },
  outils:       { module: () => import('./pages/outils.js'),      eleve: true,  nav: 'cours' },
  securite:     { module: () => import('./pages/securite.js'),    eleve: true,  nav: 'cours' },
  'calculs-metier': { module: () => import('./pages/calculs-metier.js'), eleve: true, nav: 'cours' },
  'calendrier-jardin': { module: () => import('./pages/calendrier-jardin.js'), eleve: true, nav: 'cours' },
  'bilan-semaine': { module: () => import('./pages/bilan-semaine.js'), eleve: true, nav: 'cours' },
  'plante-du-jour': { module: () => import('./pages/plante-du-jour.js'), eleve: true, nav: 'cours' },
  'recherche-stage': { module: () => import('./pages/recherche-stage.js'), eleve: true, nav: 'cours' },   // idée 228
  guide:        { module: () => import('./pages/guide.js'), nav: 'cours' },
  connexion:    { module: () => import('./pages/connexion.js') },
  carte:        { module: () => import('./pages/carte.js') },
  'mot-de-passe': { module: () => import('./pages/mot-de-passe.js'), eleve: true, nav: 'progression' },
  pseudo:       { module: () => import('./pages/pseudo.js'),      eleve: true,  nav: 'progression' },
  prof:         { module: () => import('./pages/prof.js'),        nav: 'prof' },
  creer:        { module: () => import('./pages/createur.js'),    nav: 'prof' },
  proposer:     { module: () => import('./pages/propositions.js'), nav: 'prof' },
  'demo-textes': { module: () => import('./pages/demo-textes.js'), nav: 'prof' },   // idée 218 : les textes de la démonstration
  demandes:     { module: () => import('./pages/demandes.js'),    nav: 'prof' },
  'stop-verifie': { module: () => import('./pages/stop-verifie.js'), nav: 'prof' },
};

const main = document.getElementById('page');
const entete = document.getElementById('entete');

function dessinerEntete(nav, surLeVillage = false) {
  const code = D.codeConnecte();
  // Le bouton « Commentaire » : sur le village il reste dans la barre du bas ; ailleurs, en haut à droite (03/12/2026).
  const commentaire = surLeVillage || D.profRegarde() ? null : h('button', { type: 'button', class: 'bouton-commentaire-entete', title: 'Écrire ou dire quelque chose à ton professeur (un problème, une idée)',
    onclick: () => import('./commentaire.js').then(m => m.ouvrirCommentaire()) }, h('span', { 'aria-hidden': 'true' }, '💬'), ' Commentaire');
  const lien = (cle, href, texte) => h('a', { href, class: ['nav-lien', nav === cle && 'actif'], 'aria-current': nav === cle ? 'page' : null }, texte);
  vider(entete,
    h('a', { class: 'marque', href: '#/' }, h('img', { src: 'logo.svg', alt: '', width: 32, height: 32 }), h('span', {}, 'Atelier Paysage')),
    code && nav && nav !== 'prof' ? h('nav', { class: 'nav', 'aria-label': 'Navigation' },
      lien('cours', '#/', 'Mon village'), lien('progression', '#/progression', 'Ma progression'),
      D.profRegarde() ? barreRegard(code) : [
        h('a', { class: 'code-eleve', href: '#/mot-de-passe', title: 'Ton code et ton pseudo · changer ton mot de passe' }, pseudoDuCode(code) ? `${nomAffiche(code)} · ${code}` : code),
        h('a', { class: 'nav-lien', href: '#/connexion', onclick: () => D.deconnecter() }, 'Quitter')], commentaire) : null,
    nav === 'prof' ? h('nav', { class: 'nav' }, h('span', { class: 'code-eleve prof' }, 'Professeur'), h('a', { class: 'nav-lien lien-voir-site', href: '#/', title: 'Voir le site, tout débloqué', onclick: () => D.ouvrirModeProf() }, h('span', { class: 'icone-voir-site', 'aria-hidden': 'true' }), 'Voir le site'), h('a', { class: 'nav-lien', href: '#/demandes' }, '⛈️ Documents demandés'), h('a', { class: 'nav-lien', href: '#/connexion', onclick: () => { try { sessionStorage.removeItem('site.prof'); } catch { /* rien */ } if (D.codeConnecte() === D.CODE_PROF) D.deconnecter(); } }, 'Fermer l\'espace professeur')) : null);
}

let navigation = 0;
async function router() {
  const numero = ++navigation;
  const [nom = '', ...params] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  let page = PAGES[nom] ?? PAGES[''];
  // Boîte à outils pas publiée (à retravailler) : en ligne, son adresse ramène au village.
  if (PAGES_EN_ATTENTE.has(nom) && !surCetOrdinateur()) { history.replaceState(null, '', '#/'); page = PAGES['']; }
  // Mode professeur sans l'espace professeur ouvert (onglet fermé, code recopié…) : on le referme, il faut se reconnecter.
  if (D.codeConnecte() === D.CODE_PROF && !D.estToutDebloque(D.CODE_PROF)) { D.deconnecter(); history.replaceState(null, '', '#/prof'); page = PAGES.prof; }
  // En revenant à l'espace professeur, on sort de l'espace de l'élève regardé (03/12/2026).
  if (page.nav === 'prof' && D.regard()) D.fermerRegard();
  document.body.classList.toggle('consultation', D.lectureSeule());
  if (page.eleve && !D.codeConnecte()) { if (nom !== 'connexion') history.replaceState(null, '', '#/connexion'); page = PAGES.connexion; }
  // Pas encore de pseudo (demande d'Anthony, 09/12/2026) : on le choisit d'abord (pas pour le professeur ni en consultation).
  else if (page.eleve && nom !== 'pseudo' && D.codeConnecte() !== D.CODE_PROF && !D.lectureSeule() && !pseudoDuCode(D.codeConnecte())) { history.replaceState(null, '', '#/pseudo'); page = PAGES.pseudo; }
  dessinerEntete(page.nav, page === PAGES['']);
  document.body.classList.remove('immersif');          // seul le village le remet (plein écran)
  main.classList.remove('entree-zoom'); void main.offsetWidth;
  if (page.zoom) main.classList.add('entree-zoom');   // on « entre » dans un bâtiment avec un petit zoom
  main.setAttribute('aria-busy', 'true');
  try {
    if (page.nav === 'prof') {
      const acces = await import('./pages/prof-acces.js');
      if (!acces.profOuvert()) { await acces.afficher(main, router); return; }
    }
    arreterLecture();                                  // on change de page : la lecture à voix haute s'arrête
    await preparerVoix(D.codeConnecte());              // le bouton « Écouter » : selon le choix du professeur (idée 115)
    const m = await page.module();
    await m.afficher(main, params);
    if (!location.hash.includes('evaluation')) scrollTo(0, 0);
    // Le village bloque le défilement (plein écran) : si l'élève est déjà reparti ailleurs pendant qu'il se dessinait,
    // on enlève ce blocage : seule la page qui montre vraiment le village le garde (idée 154).
    if (numero === navigation) document.body.classList.toggle('immersif', !!main.querySelector('.scene'));
  } catch (e) {
    console.error(e);
    vider(main, h('section', { class: 'carte' }, h('h1', {}, 'Oups'), h('p', {}, 'Cette page n\'a pas pu s\'afficher.'), h('p', { class: 'doux petit' }, e.message), h('a', { class: 'bouton secondaire', href: '#/' }, 'Revenir à l\'accueil')));
  } finally { main.removeAttribute('aria-busy'); main.focus({ preventScroll: true }); }
}

installerPhrases();            // une phrase par ligne dans les explications (sauf les cours)
addEventListener('hashchange', router);
router();

// Envoi automatique des résultats (idée 19) : ne fait RIEN tant que contenu/en-ligne.json n'est pas activé.
const envoyer = () => import('./en-ligne.js').then(m => m.envoyerEnAttente()).catch(() => {});
let minuteurEnvoi;
addEventListener('site:action', () => { clearTimeout(minuteurEnvoi); minuteurEnvoi = setTimeout(envoyer, 3000); });
addEventListener('online', envoyer);
envoyer();
// Le temps actif de chaque visite (statistiques, idée 153) : noté dans le journal quand l'élève quitte ou cache la page.
import('./temps-actif.js').then(m => m.installerTempsActif()).catch(() => {});
// Le travail fait sur les autres ordinateurs (espace en ligne de l'élève, 27/11/2026) : rapatrié à l'ouverture du site.
if (D.codeConnecte()) import('./en-commun.js').then(m => m.rapatrier(D.codeConnecte())).catch(() => {});
// Le professeur regarde (03/12/2026) : messages de la consultation ; interventions pas encore parties, réessayées.
installerRegard();
import('./en-commun.js').then(m => m.reessayerInterventions()).catch(() => {});

// La musique d'ambiance (bouton 🎵 en haut à droite) : elle ne démarre qu'au premier clic de l'élève.
import('./musique.js').then(m => m.installerMusique()).catch(() => {});
// Les réglages d'affichage (🧘 mode calme, 🌙 mode nuit, Aa taille et police), à côté du bouton de la musique.
installerAffichage();
// Les tampons valorisants (« Bien lu ! », « Travail soigné ! »…) quand l'élève lit, réussit, révise.
import('./tampon.js').catch(() => {});
