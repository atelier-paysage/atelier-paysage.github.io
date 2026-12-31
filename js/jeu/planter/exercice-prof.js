// Idée 324 (31/12/2026, Anthony) : dans le mode professeur, l'exercice de plantation n'est PAS proposé à chaque végétal,
// pour planter à la suite et tester la forêt (place centrale, croissance…). Un bouton du panneau « Compte de test »
// le rallume. Les élèves ne sont pas concernés. Réglage gardé sur cet appareil.
import { estToutDebloque, codeConnecte } from '../../donnees.js';

const CLE = 'site.prof.exercice-plantation';
export const exerciceProfVoulu = () => { try { return localStorage.getItem(CLE) === '1'; } catch { return false; } };
export const changerExerciceProf = oui => { try { if (oui) localStorage.setItem(CLE, '1'); else localStorage.removeItem(CLE); } catch { /* rien */ } };
// Vrai quand le professeur (mode « tout débloqué ») a laissé l'exercice éteint : le végétal est planté tout de suite.
export const sauterExercice = () => estToutDebloque(codeConnecte()) && !exerciceProfVoulu();
