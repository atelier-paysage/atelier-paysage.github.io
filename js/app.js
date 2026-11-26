// Le chef d'orchestre du site : lit l'adresse (#/cours/…), affiche la bonne page, tient l'en-tête à jour.
import { h, vider } from './dom.js';
import * as D from './donnees.js';
import { appliquerAffichage, installerAffichage } from './affichage.js';

appliquerAffichage();          // taille, police, mode nuit, mode calme : avant le premier affichage

const PAGES = {
  '':           { module: () => import('./pages/village.js'),     eleve: true,  nav: 'cours' },
  batiment:     { module: () => import('./pages/batiment.js'),    eleve: true,  nav: 'cours', zoom: true },
  petanque:     { module: () => import('./pages/petanque.js'),    eleve: true,  nav: 'cours', zoom: true },
  cours_liste:  { module: () => import('./pages/accueil.js'),     eleve: true,  nav: 'cours' },
  cours:        { module: () => import('./pages/cours.js'),       eleve: true,  nav: 'cours' },
  exercice:     { module: () => import('./pages/exercice.js'),    eleve: true,  nav: 'cours' },
  evaluation:   { module: () => import('./pages/evaluation.js'),  eleve: true,  nav: 'cours' },
  progression:  { module: () => import('./pages/progression.js'), eleve: true,  nav: 'progression' },
  reviser:      { module: () => import('./pages/reviser.js'),     eleve: true,  nav: 'cours' },
  leitner:      { module: () => import('./pages/leitner.js'),     eleve: true,  nav: 'cours' },
  badges:       { module: () => import('./pages/badges.js'),      eleve: true,  nav: 'progression' },
  entrainement: { module: () => import('./pages/entrainement.js'), eleve: true,  nav: 'cours' },
  connexion:    { module: () => import('./pages/connexion.js') },
  prof:         { module: () => import('./pages/prof.js'),        nav: 'prof' },
  creer:        { module: () => import('./pages/createur.js'),    nav: 'prof' },
  proposer:     { module: () => import('./pages/propositions.js'), nav: 'prof' },
  demandes:     { module: () => import('./pages/demandes.js'),    nav: 'prof' },
  'stop-verifie': { module: () => import('./pages/stop-verifie.js'), nav: 'prof' },
};

const main = document.getElementById('page');
const entete = document.getElementById('entete');

function dessinerEntete(nav) {
  const code = D.codeConnecte();
  const lien = (cle, href, texte) => h('a', { href, class: ['nav-lien', nav === cle && 'actif'], 'aria-current': nav === cle ? 'page' : null }, texte);
  vider(entete,
    h('a', { class: 'marque', href: '#/' }, h('img', { src: 'logo.svg', alt: '', width: 32, height: 32 }), h('span', {}, 'Atelier Paysage')),
    code && nav && nav !== 'prof' ? h('nav', { class: 'nav', 'aria-label': 'Navigation' },
      lien('cours', '#/', 'Mon village'), lien('progression', '#/progression', 'Ma progression'),
      h('span', { class: 'code-eleve', title: 'Ton code' }, code),
      h('a', { class: 'nav-lien', href: '#/connexion', onclick: () => D.deconnecter() }, 'Quitter')) : null,
    nav === 'prof' ? h('nav', { class: 'nav' }, h('span', { class: 'code-eleve prof' }, 'Professeur'), h('a', { class: 'nav-lien', href: '#/demandes' }, '⛈️ Documents demandés'), h('a', { class: 'nav-lien', href: '#/connexion', onclick: () => { try { sessionStorage.removeItem('site.prof'); } catch { /* rien */ } } }, 'Fermer l\'espace professeur')) : null);
}

async function router() {
  const [nom = '', ...params] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  let page = PAGES[nom] ?? PAGES[''];
  if (page.eleve && !D.codeConnecte()) { if (nom !== 'connexion') history.replaceState(null, '', '#/connexion'); page = PAGES.connexion; }
  dessinerEntete(page.nav);
  document.body.classList.remove('immersif');          // seul le village le remet (plein écran)
  main.classList.remove('entree-zoom'); void main.offsetWidth;
  if (page.zoom) main.classList.add('entree-zoom');   // on « entre » dans un bâtiment avec un petit zoom
  main.setAttribute('aria-busy', 'true');
  try {
    if (page.nav === 'prof') {
      const acces = await import('./pages/prof-acces.js');
      if (!acces.profOuvert()) { await acces.afficher(main, router); return; }
    }
    const m = await page.module();
    await m.afficher(main, params);
    if (!location.hash.includes('evaluation')) scrollTo(0, 0);
  } catch (e) {
    console.error(e);
    vider(main, h('section', { class: 'carte' }, h('h1', {}, 'Oups'), h('p', {}, 'Cette page n\'a pas pu s\'afficher.'), h('p', { class: 'doux petit' }, e.message), h('a', { class: 'bouton secondaire', href: '#/' }, 'Revenir à l\'accueil')));
  } finally { main.removeAttribute('aria-busy'); main.focus({ preventScroll: true }); }
}

addEventListener('hashchange', router);
router();

// Envoi automatique des résultats (idée 19) : ne fait RIEN tant que contenu/en-ligne.json n'est pas activé.
const envoyer = () => import('./en-ligne.js').then(m => m.envoyerEnAttente()).catch(() => {});
let minuteurEnvoi;
addEventListener('site:action', () => { clearTimeout(minuteurEnvoi); minuteurEnvoi = setTimeout(envoyer, 3000); });
addEventListener('online', envoyer);
envoyer();

// La musique d'ambiance (bouton 🎵 en haut à droite) : elle ne démarre qu'au premier clic de l'élève.
import('./musique.js').then(m => m.installerMusique()).catch(() => {});
// Les réglages d'affichage (🧘 mode calme, 🌙 mode nuit, Aa taille et police), à côté du bouton de la musique.
installerAffichage();
// Les tampons valorisants (« Bien lu ! », « Travail soigné ! »…) quand l'élève lit, réussit, révise.
import('./tampon.js').catch(() => {});
