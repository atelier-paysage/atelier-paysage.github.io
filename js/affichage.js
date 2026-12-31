// Les réglages d'affichage de l'élève (propositions 4, 13 et 15, d'après les GEVA-Sco et la formation déficience visuelle) :
//   - taille du texte (4 tailles, jusqu'à +40 % : au-delà on perd la vue d'ensemble), interligne aéré, police ;
//   - 🌙 mode nuit : le jardin passe la nuit (ciel étoilé, lune, lucioles), les cours passent sur des couleurs douces ;
//   - 🧘 mode calme : plus de musique, plus d'animaux ni d'animations : le site sans distraction.
// Proposés à TOUS, discrètement (sans étiquette « DYS » ou « malvoyant »). Gardés dans la fiche de réglages de l'élève
// (idée 250 : la même pour tous ses cours, et retrouvée sur les autres ordinateurs) : voir reglages-eleve.js.
// 📖 Aides à la lecture (à la manière de LireCouleur) : voir js/lecture/. Gras et police Luciole (malvoyants) dans Aa.
// Les boutons 🧘 🌙 Aa 📖 sont posés à côté du bouton de la musique 🎵.

import { etiquetage } from './lecture/colorier.js';
import { installerLecture } from './lecture/panneau-lecture.js';
import { lireReglages, changerReglages } from './reglages-eleve.js';

const DEFAUT = { taille: 1, aere: false, police: 'site', gras: false, nuit: false, calme: false, lc: 'non', arcs: false, muettes: false, bdpq: false, lignes: 'non' };
export const POLICES = { site: 'Police du site', arial: 'Arial', verdana: 'Verdana', luciole: 'Luciole', comic: 'Comic Sans' };

export function lireAffichage() {
  let p;
  try { p = { ...DEFAUT, ...lireReglages().affichage }; } catch { p = { ...DEFAUT }; }
  if (!POLICES[p.police]) p.police = 'luciole';     // ancienne police Tahoma → Luciole
  return p;
}
function ecrireAffichage(p) { changerReglages('affichage', p); }

export const modeCalme = () => document.documentElement.dataset.calme === 'oui';
export const modeNuit = () => document.documentElement.dataset.nuit === 'oui';

// Appliquer les réglages à la page (attributs sur <html>, lus par le CSS) et prévenir les pages ouvertes.
export function appliquerAffichage(p = lireAffichage()) {
  const r = document.documentElement;
  r.dataset.taille = String(p.taille);
  r.dataset.aere = p.aere ? 'oui' : 'non';
  r.dataset.police = p.police;
  r.dataset.nuit = p.nuit ? 'oui' : 'non';
  r.dataset.calme = p.calme ? 'oui' : 'non';
  r.dataset.gras = p.gras ? 'oui' : 'non';
  r.dataset.lc = p.lc; r.dataset.lignes = p.lignes;
  r.dataset.arcs = p.arcs ? 'oui' : 'non'; r.dataset.muettes = p.muettes ? 'oui' : 'non'; r.dataset.bdpq = p.bdpq ? 'oui' : 'non';
  // Les couleurs de lecture ont besoin des étiquettes sur chaque mot (seulement quand une aide est choisie).
  etiquetage(p.lc !== 'non' || p.arcs || p.muettes || p.bdpq);
  dispatchEvent(new CustomEvent('site:affichage', { detail: p }));
}
export function changerAffichage(modif) {
  const p = { ...lireAffichage(), ...modif };
  ecrireAffichage(p); appliquerAffichage(p);
  return p;
}

// Les boutons, sur toutes les pages des élèves (à côté du 🎵).
export function installerAffichage() {
  if (document.querySelector('.boutons-affichage')) return;
  const boite = document.createElement('div');
  boite.className = 'boutons-affichage';
  const bouton = (classe, titre) => { const b = document.createElement('button'); b.type = 'button'; b.className = `bouton-affichage ${classe}`; b.title = titre; b.setAttribute('aria-label', titre); return b; };
  const calme = bouton('calme', 'Mode calme : sans musique ni animations');
  const nuit = bouton('nuit', 'Mode nuit');
  const texte = bouton('texte', 'Taille et police du texte');
  texte.textContent = 'Aa';
  const panneau = document.createElement('div');
  panneau.className = 'panneau-affichage'; panneau.hidden = true;
  panneau.innerHTML = `<strong>Aa · Mon affichage</strong>
    <div class="ligne-reglage"><span>Taille du texte</span><div class="tailles" role="radiogroup" aria-label="Taille du texte">
      ${[1, 2, 3, 4].map(n => `<button type="button" role="radio" data-taille="${n}" style="font-size:${0.8 + n * 0.18}rem">A</button>`).join('')}</div></div>
    <label class="ligne-reglage"><input type="checkbox" class="reglage-gras"> <b>Texte en gras</b></label>
    <label class="ligne-reglage"><input type="checkbox" class="reglage-aere"> Texte aéré <span class="doux petit">(plus d'espace entre les lignes, sans italique)</span></label>
    <label class="ligne-reglage"><span>Police</span><select class="reglage-police">${Object.entries(POLICES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
    <p class="exemple-texte">Le jardinier taille la haie au printemps.</p>
    <button type="button" class="reglage-defaut lien">Revenir aux réglages de départ</button>`;
  const maj = () => {
    const p = lireAffichage();
    calme.textContent = p.calme ? '🧘' : '🧘';
    calme.classList.toggle('actif', p.calme); calme.setAttribute('aria-pressed', String(p.calme));
    nuit.textContent = p.nuit ? '🌙' : '☀️';
    nuit.classList.toggle('actif', p.nuit); nuit.setAttribute('aria-pressed', String(p.nuit));
    nuit.title = p.nuit ? 'Mode nuit (cliquer pour le jour)' : 'Mode jour (cliquer pour la nuit)';
    panneau.querySelectorAll('[data-taille]').forEach(b => b.setAttribute('aria-checked', String(Number(b.dataset.taille) === p.taille)));
    panneau.querySelector('.reglage-aere').checked = p.aere;
    panneau.querySelector('.reglage-gras').checked = p.gras;
    panneau.querySelector('.reglage-police').value = p.police;
  };
  calme.addEventListener('click', e => { e.stopPropagation(); const p = changerAffichage({ calme: !lireAffichage().calme }); annoncerCourt(p.calme ? '🧘 Mode calme : sans musique ni animations' : 'Mode calme arrêté'); maj(); });
  nuit.addEventListener('click', e => { e.stopPropagation(); changerAffichage({ nuit: !lireAffichage().nuit }); maj(); });
  texte.addEventListener('click', e => { e.stopPropagation(); panneau.hidden = !panneau.hidden; document.querySelector('.panneau-lecture')?.setAttribute('hidden', ''); });
  panneau.addEventListener('click', e => {
    const t = e.target.closest('button[data-taille]');   // (pas <html data-taille> !)
    if (t) { changerAffichage({ taille: Number(t.dataset.taille) }); maj(); }
    if (e.target.closest('.reglage-defaut')) { changerAffichage({ taille: 1, aere: false, police: 'site', gras: false }); maj(); }
  });
  panneau.querySelector('.reglage-aere').addEventListener('change', e => { changerAffichage({ aere: e.target.checked }); maj(); });
  panneau.querySelector('.reglage-gras').addEventListener('change', e => { changerAffichage({ gras: e.target.checked }); maj(); });
  panneau.querySelector('.reglage-police').addEventListener('change', e => { changerAffichage({ police: e.target.value }); maj(); });
  document.addEventListener('click', e => { if (!panneau.hidden && !panneau.contains(e.target) && e.target !== texte) panneau.hidden = true; });
  // Les boutons ronds cachaient le bord droit du texte sur téléphone : ils sont rangés derrière un seul ⚙️ (idée 154, 09/12/2026).
  const reglages = bouton('reglages', 'Mes réglages : musique, mode calme, mode nuit, texte, aides à la lecture');
  reglages.innerHTML = '<span class="roue" aria-hidden="true">⚙️</span>'; reglages.setAttribute('aria-expanded', 'false');
  // Depuis le 31/12/2026 (demande d'Anthony) : sur tous les écrans, l'engrenage tourne et déplie une bande avec tous les réglages.
  const PANNEAUX = { musique: '.panneau-musique', texte: '.panneau-affichage', lecture: '.panneau-lecture' };
  const fermerPanneaux = sauf => Object.values(PANNEAUX).forEach(p => { if (p !== sauf) document.querySelector(p)?.setAttribute('hidden', ''); });
  const deplier = ouvert => {
    document.body.classList.toggle('reglages-ouverts', ouvert);
    reglages.setAttribute('aria-expanded', String(ouvert));
    if (!ouvert) fermerPanneaux();
  };
  const estOuvert = () => document.body.classList.contains('reglages-ouverts');
  reglages.addEventListener('click', () => deplier(!estOuvert()));
  const bande = document.createElement('div');
  bande.className = 'bande-reglages'; bande.setAttribute('role', 'group'); bande.setAttribute('aria-label', 'Mes réglages');
  // Une seule fenêtre de réglage à la fois.
  bande.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fermerPanneaux(b.classList.contains('bouton-musique') ? PANNEAUX.musique : b.classList.contains('texte') ? PANNEAUX.texte : b.classList.contains('lecture') ? PANNEAUX.lecture : null); }, true);
  // Fini ? On touche ailleurs (ou Échap, ou on change de page) : tout se replie.
  addEventListener('pointerdown', e => { if (estOuvert() && !e.target.closest?.('.boutons-affichage, .panneau-affichage, .panneau-lecture, .panneau-musique, .demo-bulle, .demo-barre')) deplier(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && estOuvert()) { const dedans = bande.contains(document.activeElement); deplier(false); if (dedans) reglages.focus(); } });
  addEventListener('hashchange', () => { if (estOuvert()) deplier(false); });
  const musique = document.querySelector('.bouton-musique');      // arrive parfois après : voir musique.js
  if (musique) bande.append(musique);
  bande.append(calme, nuit, texte);
  boite.append(reglages, bande);
  document.body.append(boite, panneau);
  installerLecture(bande);
  addEventListener('site:affichage', maj);
  maj();
  addEventListener('site:connexion', () => { appliquerAffichage(); maj(); });
  // Réglages retrouvés depuis un autre ordinateur (idée 250).
  addEventListener('site:reglages', e => { if (e.detail?.partie === 'tout') { appliquerAffichage(); maj(); } });
}

// Une petite bulle qui s'efface (sans dépendre des pages).
function annoncerCourt(texte) {
  const b = document.createElement('div');
  b.className = 'bulle-affichage'; b.setAttribute('role', 'status'); b.textContent = texte;
  document.body.append(b);
  setTimeout(() => b.remove(), 2200);
}
