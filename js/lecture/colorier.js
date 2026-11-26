// Aide à la lecture (à la manière de LireCouleur) : on entoure chaque mot du texte de petites étiquettes
// (mot, syllabe, lettre) ; c'est le CSS (css/lecture.css) qui choisit quoi colorer selon les réglages de l'élève.
// Le texte n'est jamais modifié : on peut tout enlever (le mot redevient du texte simple).
import { syllabes, sons, muettes, morceaux, estMot } from './syllabes.js';

// Là où on ne touche à rien : les boutons, les champs, les jeux (lettres du pendu…), les dessins, nos propres panneaux.
const EXCLUS = 'button, input, textarea, select, option, svg, script, style, code, pre, kbd, [contenteditable], .lc-mot, .sans-lc, '
  + '.boutons-affichage, .panneau-affichage, .panneau-lecture, .zone-jeu, .plateau, .touche-pendu, .mot-pendu, .village, .scene, .tampon, .bulle-affichage';
const BDPQ = { b: 'b', d: 'd', p: 'p', q: 'q' };

let actif = false, observateur = null, compteurSyl = 0, compteurMot = 0;

function etiqueterMot(mot) {
  const el = document.createElement('span');
  el.className = `lc-mot lc-m${compteurMot++ % 2}`;
  const { famille, groupe } = sons(mot);
  const mu = muettes(mot);
  let pos = 0;
  for (const syl of syllabes(mot)) {
    const s = document.createElement('span');
    s.className = `lc-syl lc-s2-${compteurSyl % 2} lc-s3-${compteurSyl % 3}`;
    compteurSyl++;
    // Les lettres de la syllabe, regroupées quand elles ont le même rôle (un son « ou », une lettre muette…).
    let i = 0;
    while (i < syl.length) {
      const k = pos + i, cle = l => (mu[l] ? 'm' : '') + (famille[l] ? `f${groupe[l]}` : '') + (BDPQ[mot[l]] ? `x${l}` : '');
      let j = i + 1;
      while (j < syl.length && cle(pos + j) === cle(k) && !BDPQ[mot[pos + j]]) j++;
      const morceau = syl.slice(i, j);
      if (!cle(k)) s.append(morceau);
      else {
        const l = document.createElement('span');
        l.className = [mu[k] ? 'lc-muette' : '', famille[k] ? `lc-son lc-son-${famille[k]}` : '', BDPQ[mot[k]] ? `lc-${mot[k]}` : ''].filter(Boolean).join(' ');
        l.textContent = morceau; s.append(l);
      }
      i = j;
    }
    pos += syl.length;
    el.append(s);
  }
  return el;
}

function traiterTexte(noeud) {
  const texte = noeud.nodeValue;
  if (!texte || !/[A-Za-zÀ-ÿœŒ]/.test(texte)) return;
  const parent = noeud.parentElement;
  if (!parent || parent.closest(EXCLUS)) return;
  const frag = document.createDocumentFragment();
  for (const m of morceaux(texte)) frag.append(estMot(m) ? etiqueterMot(m) : document.createTextNode(m));
  noeud.replaceWith(frag);
}

function traiter(racine) {
  if (racine.nodeType === Node.TEXT_NODE) { traiterTexte(racine); return; }
  if (racine.nodeType !== Node.ELEMENT_NODE || racine.closest?.(EXCLUS)) return;
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  const liste = [];
  while (marcheur.nextNode()) liste.push(marcheur.currentNode);
  compteurSyl = 0; compteurMot = 0;
  liste.forEach(traiterTexte);
}

// Remettre le texte comme avant (chaque mot redevient du texte simple).
function nettoyer(racine) {
  racine.querySelectorAll('.lc-mot').forEach(m => m.replaceWith(document.createTextNode(m.textContent)));
  racine.normalize();
}

// Allumer / éteindre l'étiquetage du texte de la page (#page) ; les pages qui s'affichent ensuite sont traitées aussi.
export function etiquetage(allumer) {
  const page = document.getElementById('page');
  if (!page) return;
  if (allumer === actif) return;
  actif = allumer;
  if (!allumer) { observateur?.disconnect(); observateur = null; nettoyer(page); return; }
  traiter(page);
  let enAttente = new Set(), prevu = false;
  observateur = new MutationObserver(liste => {
    for (const m of liste) for (const n of m.addedNodes) {
      if (n.nodeType === Node.ELEMENT_NODE && n.classList?.contains('lc-mot')) continue;
      if (n.nodeType === Node.TEXT_NODE && n.parentElement?.classList.contains('lc-syl')) continue;
      enAttente.add(n);
    }
    if (enAttente.size && !prevu) {
      prevu = true;
      requestAnimationFrame(() => {
        prevu = false;
        const lot = enAttente; enAttente = new Set();
        observateur?.disconnect();
        for (const n of lot) if (n.isConnected) traiter(n);
        observateur?.observe(page, { childList: true, subtree: true });
      });
    }
  });
  observateur.observe(page, { childList: true, subtree: true });
}
