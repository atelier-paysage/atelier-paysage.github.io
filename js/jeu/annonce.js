// Petite annonce flottante (« +3 🍃 », « Chêne planté ! ») et gain de feuilles autour d'une action.
import { h } from '../dom.js';
import { feuillesGagnees } from './regles.js';
import { lectureSeule } from '../donnees.js';

// fait : l'action a vraiment eu lieu (compte de test) → on l'annonce même en consultation.
export function annoncer(texte, fait = false) {
  if (lectureSeule() && !fait) return;   // consultation du professeur : rien ne s'est passé, donc rien à annoncer (03/12/2026)
  const el = h('div', { class: 'annonce-jeu', role: 'status' }, texte);
  document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}

// Exécute action() (qui note une action dans le journal) et annonce les feuilles gagnées, s'il y en a.
export function avecGain(code, action) {
  const avant = feuillesGagnees(code);
  const resultat = action();
  const gain = feuillesGagnees(code) - avant;
  if (gain > 0) annoncer(`+${gain} 🍃 feuille${gain > 1 ? 's' : ''} !`);
  return gain;
}
