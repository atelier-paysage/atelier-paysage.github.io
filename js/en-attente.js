// Ce qui est construit mais PAS publié (03/12/2026, demande d'Anthony). La boîte à outils garde en ligne : plante du
// jour, guide, calendrier du jardin, bilan de la semaine. Sécurité au chantier et calculs du métier sont à retravailler
// plus tard : visibles seulement sur l'ordinateur (maquette en localhost). En ligne, ils disparaissent de la boîte à
// outils, leurs adresses ramènent au village, et publier.mjs n'envoie pas leurs fichiers (liste EN_ATTENTE, à garder pareille).
export const PAGES_EN_ATTENTE = new Set(['securite', 'calculs-metier']);

export const surCetOrdinateur = () => ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
