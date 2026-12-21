// COPIE de l'Atelier (app/shared/pictos/element.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 — Afficher un pictogramme dans une page (Atelier ou site) : un dessin de la base si l'identifiant existe,
// sinon le texte tel quel (un émoji choisi autrefois par Anthony reste affiché, rien ne se perd).
import { estPicto, svgPicto, nomPicto } from './base.js';

export function elementPicto(valeur, { classe = 'picto-base', tuile = true } = {}) {
  const span = document.createElement('span');
  span.className = classe;
  if (estPicto(valeur)) {
    span.innerHTML = svgPicto(valeur, { tuile });     // dessin de l'Atelier, sans script : sans risque
    span.dataset.picto = valeur;
    span.title = nomPicto(valeur);
  } else span.textContent = valeur ?? '';
  return span;
}
