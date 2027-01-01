// La MISE EN PAGE du Memory « Le grand face-à-face » (idée 337, Anthony, 01/01/2027) : les petites cartes sur les
// côtés, les deux cartes retournées en grand au milieu. Calculs seuls, sans affichage : testés.
export const RAPPORT = 148 / 105;   // une carte au format A6
const ECART = 8;

// Le nombre de colonnes qui donne les plus grandes cartes, pour n cartes dans une zone largeur × hauteur (pixels).
export function grille(n, largeur, hauteur, { rapport = RAPPORT, max = Infinity, ecart = ECART } = {}) {
  let m = { colonnes: 1, largeur: 0, hauteur: 0 };
  for (let c = 1; c <= Math.max(1, n); c++) {
    const l = Math.ceil(n / c);
    const w = Math.floor(Math.min((largeur - ecart * (c - 1)) / c, (hauteur - ecart * (l - 1)) / l / rapport, max));
    if (w > m.largeur) m = { colonnes: c, largeur: w, hauteur: Math.floor(w * rapport) };
  }
  return m;
}

// L : largeur du jeu ; H : hauteur de la zone des cartes (sous le bandeau) ; n : nombre de paires.
// Écran en largeur : côté | milieu | côté. Écran en hauteur (téléphone, tablette debout) : tout l'un sous l'autre.
// À plusieurs largeurs d'écran : si le milieu est assez large, le personnage se tient À CÔTÉ de la question (aCote) ; sinon dessous.
// Rend { debout, aCote, petite: { colonnes, largeur, hauteur }, grande: { largeur, hauteur }, scene } (scene : la hauteur du personnage).
export function dispositionFaceAFace(n, L, H) {
  const debout = L < 700 || L < H * 1.05;
  if (!debout) {
    // Sur un ordinateur, le milieu garde 436 pixels : la place de la bulle ET du personnage, bien visible, côte à côte.
    const zone = L >= 1150 ? Math.min(L * 0.33, (L - 24 - 436) / 2) : L * 0.33;
    const petite = grille(n, zone - 28, H - 58, { max: Math.min(150, L * 0.115) });
    const cote = petite.colonnes * petite.largeur + (petite.colonnes - 1) * ECART + 28;
    const milieu = L - 2 * cote - 24;
    const aCote = milieu >= 430;
    const pourCartes = aCote ? H - 12 - Math.max(125, H * 0.35) : (H - 120) * 0.66;
    const largeur = Math.floor(Math.min((milieu - 16) / 2, pourCartes / RAPPORT, 320));
    const hauteur = Math.floor(largeur * RAPPORT);
    const reste = H - hauteur - (aCote ? 12 : 130);
    return { debout, aCote, petite, grande: { largeur, hauteur }, scene: reste < 75 ? 0 : Math.floor(Math.min(reste, 260)) };   // trop peu de place (téléphone couché) : pas de décor
  }
  // En hauteur : la taille suit la largeur, sans dépasser ce que l'écran peut montrer.
  const u = Math.min(L, Math.max(330, H / 1.45));
  const [colonnes, part, rapport] = n <= 3 ? [3, 0.25, 1.1] : n <= 6 ? [3, 0.24, 0.92] : n <= 8 ? [4, 0.2, 1.1] : [6, 0.138, 1.25];
  const petite = Math.floor(u * part), grande = Math.floor(u * 0.35);
  return { debout, aCote: false, petite: { colonnes, largeur: petite, hauteur: Math.floor(petite * rapport) }, grande: { largeur: grande, hauteur: Math.floor(grande * 1.2) }, scene: Math.floor(u * 0.3) };
}

// La taille du texte d'une carte (part de sa largeur) : le mot le plus long tient toujours sur une ligne.
const plusLong = t => Math.max(1, ...String(t ?? '').split(/\s+/).map(m => m.length));
export const tailleTexte = (texte, max, lettre = 0.6) => +Math.min(max, 0.86 / (plusLong(texte) * lettre)).toFixed(3);
