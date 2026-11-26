// Outils partagés par tous les types d'exercices.

// Mélange une liste (sans toucher l'originale). Pour « remettre dans l'ordre », évite de rendre la liste déjà rangée.
export function melanger(liste, eviterOrdreInitial = false) {
  const copie = [...liste];
  for (let essai = 0; essai < 10; essai++) {
    for (let i = copie.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copie[i], copie[j]] = [copie[j], copie[i]]; }
    if (!eviterOrdreInitial || copie.length < 2 || copie.some((x, i) => x !== liste[i])) break;
  }
  return copie;
}

// Comparer deux réponses écrites sans tenir compte des majuscules, des accents ni des espaces en trop.
export const normaliser = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();

// Une réponse peut accepter plusieurs écritures : « tuteur|tuteurs ».
export const estJuste = (donne, attendu) => String(attendu).split('|').some(a => normaliser(a) === normaliser(donne));
export const premiereForme = attendu => String(attendu).split('|')[0];

// Couleurs des liens (paires) : bien différentes, chacune avec un numéro pour ne pas dépendre de la couleur.
export const COULEURS = ['#3f6b35', '#3a6f9a', '#c9932b', '#8a5a3b', '#6d4a78', '#b3412f', '#2f7f7a', '#7a7a2f', '#5a5f9a', '#9a4f73'];
