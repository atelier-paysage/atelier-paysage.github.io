// Statistiques d'utilisation (idée 153, décision d'Anthony du 09/12/2026 : collecte activée pour la phase de test).
// Une VISITE = le temps passé sur le site d'une ouverture à la suivante mise de côté (onglet caché, page fermée).
// On ne compte que le temps ACTIF : page visible ET l'élève a bougé, cliqué, tapé ou fait défiler dans les 2 dernières
// minutes. Notée dans le journal comme une action (type « visite ») : partie avec les autres résultats vers l'Atelier.
// Rien d'autre : ni adresse IP, ni lieu, ni texte tapé ; seulement le code de l'élève et le type d'appareil.
import * as D from './donnees.js';

export const PAS = 15000;              // on regarde toutes les 15 secondes
export const INACTIF_APRES = 120000;   // 2 minutes sans geste : l'élève n'est plus là
export const MINIMUM = 30000;          // une visite de moins de 30 secondes actives n'est pas notée

// Le type d'appareil, d'après l'écran seulement (jamais le modèle ni le navigateur).
export function appareilDe({ tactile, largeur, hauteur }) {
  if (!tactile) return 'ordinateur';
  return Math.min(largeur, hauteur) < 600 ? 'telephone' : 'tablette';
}
// Les minutes actives à noter (arrondies à la minute, au moins 1), ou null si c'est trop court.
export const minutesANoter = ms => (ms >= MINIMUM ? Math.max(1, Math.round(ms / 60000)) : null);

let debut = null, actifMs = 0, pages = 0, dernierGeste = 0, minuteur = null;
const maintenant = () => Date.now();
const eleveIci = () => !!D.codeConnecte() && !D.profRegarde();

function demarrer() {
  if (debut) return;
  debut = new Date().toISOString(); actifMs = 0; pages = 1; dernierGeste = maintenant();
}
function terminer() {
  const minutes = minutesANoter(actifMs);
  if (debut && minutes && eleveIci()) {
    const appareil = appareilDe({ tactile: matchMedia?.('(pointer: coarse)').matches ?? false, largeur: screen.width, hauteur: screen.height });
    D.noterAction({ type: 'visite', debut, minutes, pages, appareil });
  }
  debut = null; actifMs = 0; pages = 0;
}

export function installerTempsActif() {
  if (minuteur || typeof window === 'undefined') return;
  const geste = () => { dernierGeste = maintenant(); if (eleveIci()) demarrer(); };
  for (const ev of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'wheel']) addEventListener(ev, geste, { passive: true, capture: true });
  addEventListener('hashchange', () => { if (debut) pages++; });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') terminer(); else geste(); });
  addEventListener('pagehide', terminer);
  minuteur = setInterval(() => {
    if (!debut || document.visibilityState !== 'visible') return;
    if (!eleveIci()) { debut = null; return; }      // déconnecté, ou le professeur regarde : on ne compte plus
    if (maintenant() - dernierGeste <= INACTIF_APRES) actifMs += PAS;
  }, PAS);
  if (eleveIci() && document.visibilityState === 'visible') demarrer();
}
