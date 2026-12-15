// Le bouton « grand écran » (idée 225, 15/12/2026) : une petite icône en haut à droite d'un élément
// (class « zoomable ») l'affiche seul, en plein écran et en plus gros, pour le présenter au tableau.
// Échap ou un nouveau clic sur le bouton ramène la page normale.
// Si le navigateur refuse le plein écran, l'élément couvre au moins toute la fenêtre.
import { h } from './dom.js';

const ICONE_OUVRIR = '⛶', ICONE_FERMER = '✕';
const TITRE_OUVRIR = 'Afficher en grand écran (pour présenter)', TITRE_FERMER = 'Quitter le grand écran (Échap)';

function mettreAJour(bouton, enGrand) {
  bouton.textContent = enGrand ? ICONE_FERMER : ICONE_OUVRIR;
  bouton.title = enGrand ? TITRE_FERMER : TITRE_OUVRIR;
  bouton.setAttribute('aria-label', bouton.title);
  bouton.setAttribute('aria-pressed', enGrand ? 'true' : 'false');
}

// Le secours (sans plein écran du navigateur) : l'élément couvre la fenêtre, Échap le referme.
function secours(el, bouton) {
  const enGrand = el.classList.toggle('grand-ecran-secours');
  mettreAJour(bouton, enGrand);
  if (enGrand) {
    const echap = e => { if (e.key === 'Escape') { el.classList.remove('grand-ecran-secours'); mettreAJour(bouton, false); document.removeEventListener('keydown', echap); } };
    document.addEventListener('keydown', echap);
  }
}

export function boutonGrandEcran() {
  const bouton = h('button', { type: 'button', class: 'bouton-grand-ecran' });
  mettreAJour(bouton, false);
  bouton.addEventListener('click', () => {
    const el = bouton.closest('.zoomable');
    if (!el) return;
    if (document.fullscreenElement === el) { document.exitFullscreen?.(); return; }
    if (el.classList.contains('grand-ecran-secours') || !el.requestFullscreen) { secours(el, bouton); return; }
    // Certains navigateurs (ou fenêtres intégrées) ignorent la demande sans rien dire : on vérifie.
    let fait = false;
    const repli = () => { if (!fait) { fait = true; secours(el, bouton); } };
    el.requestFullscreen().then(() => { fait = true; }, repli);
    setTimeout(() => { if (document.fullscreenElement !== el) repli(); else fait = true; }, 600);
  });
  document.addEventListener('fullscreenchange', () => {
    if (!bouton.isConnected) return;
    mettreAJour(bouton, document.fullscreenElement === bouton.closest('.zoomable'));
  });
  return bouton;
}

// Raccourci : un bloc zoomable avec son bouton en haut à droite.
export const blocZoomable = (attrs, ...enfants) =>
  h('section', { ...attrs, class: ['zoomable', ...[].concat(attrs?.class ?? [])] }, boutonGrandEcran(), ...enfants);
