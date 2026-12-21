// Idée 289 — Version Imagé des cours : l'Atelier écrit <span class="picto-signe" data-picto="secateur">✂️</span>.
// Ici, l'émoji de secours est remplacé par le dessin de la base « maison » (copie dans ../pictos/). Si l'identifiant
// est inconnu (ancienne copie de la base), l'émoji reste : rien ne casse.
import { estPicto, svgPicto, nomPicto } from '../pictos/base.js';

export function remplacerPictos(racine) {
  for (const span of racine.querySelectorAll('span.picto-signe[data-picto]')) {
    const id = span.dataset.picto;
    if (!/^[a-z0-9_]{1,40}$/.test(id) || !estPicto(id) || span.dataset.dessine) continue;
    span.innerHTML = svgPicto(id, { titre: false, taille: '1.15em' });   // dessin de l'Atelier, sans script ; taille du texte
    span.dataset.dessine = '1';
    span.setAttribute('role', 'img');
    span.setAttribute('aria-label', nomPicto(id));
  }
}
