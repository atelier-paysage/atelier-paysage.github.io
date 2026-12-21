// Les niveaux de lecture d'un cours (idée d'Anthony du 20/11/2026) :
//  - Standard : le cours tel quel ; les mots à trouver (en rouge dans ses cours) sont cachés : on touche pour vérifier ;
//  - Complété : les mots à trouver sont écrits et surlignés ;
//  - Simplifié : phrases courtes (version écrite par le professeur, sinon le Standard) ;
//  - Imagé : surtout des images et des pictogrammes (version écrite par le professeur, sinon le Simplifié).
// Le niveau proposé d'office vient de la classe (classe.json) ; l'élève peut changer à tout moment.
import { h } from '../dom.js';
import * as D from '../donnees.js';
import { lireReglages, changerReglages } from '../reglages-eleve.js';

export const NIVEAUX = [
  { id: 'standard', nom: 'Standard', icone: '📖' },
  { id: 'complete', nom: 'Complété', icone: '🖍️' },
  { id: 'simplifie', nom: 'Simplifié', icone: '✂️' },
  { id: 'image', nom: 'Imagé', icone: '🖼️' },
];

// Le niveau choisi par l'élève est dans sa fiche de réglages (idée 250 : le même pour tous ses cours).
export const niveauChoisi = code => lireReglages(code).niveau ?? null;
export async function niveauDe(code) {
  const choisi = niveauChoisi(code); if (choisi) return choisi;
  return (await D.infosEleve(code))?.niveau ?? 'standard';
}
export function choisirNiveau(code, niveau) {
  changerReglages('niveau', niveau, code);
  D.noterAction({ type: 'niveau', niveau });
}

// Le HTML d'une partie pour un niveau.
export function htmlPartie(partie, niveau) {
  if (niveau === 'image') return partie.niveaux?.image ?? partie.niveaux?.simplifie ?? partie.html;
  if (niveau === 'simplifie') return partie.niveaux?.simplifie ?? partie.html;
  return partie.html;
}

// Après l'affichage : les mots à trouver sont cachés (Standard, on touche pour vérifier) ou surlignés (Complété).
export function preparerMots(conteneur, niveau) {
  for (const mot of conteneur.querySelectorAll('.rep')) {
    if (niveau === 'complete') { mot.classList.add('rep-aide'); continue; }
    mot.classList.add('rep-cache');
    mot.setAttribute('role', 'button'); mot.setAttribute('tabindex', '0'); mot.setAttribute('aria-label', 'Mot à trouver : touche pour vérifier');
    const montrer = () => { mot.classList.remove('rep-cache'); mot.classList.add('rep-vu'); mot.removeAttribute('role'); mot.removeAttribute('aria-label'); };
    mot.addEventListener('click', montrer, { once: true });
    mot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); montrer(); } }, { once: true });
  }
}

// Le sélecteur de niveau (en haut du cours).
export function selecteurNiveau(actuel, surChoix) {
  return h('div', { class: 'selecteur-niveau', role: 'radiogroup', 'aria-label': 'Niveau de lecture' },
    h('span', { class: 'doux petit' }, 'Je lis le cours en version :'),
    NIVEAUX.map(n => h('button', { type: 'button', role: 'radio', 'aria-checked': n.id === actuel ? 'true' : 'false', class: ['niveau-lecture', n.id === actuel && 'actif'], onclick: () => surChoix(n.id) }, `${n.icone} ${n.nom}`)));
}
