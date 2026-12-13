// Le PLATEAU de l'Horti’Jardi Poursuit (refait le 13/12/2026, demandes d'Anthony) : un rectangle de 11 × 7 cases,
// dans l'esprit du plateau papier d'Anthony (cadre doré, cases de couleur), mais rectangulaire :
//   - un TOUR de 32 cases ;
//   - au centre, le DÉPART : un grand médaillon de 3 × 3 cases ;
//   - 4 ALLÉES qui partent du milieu de chaque côté vers le DÉPART, au centre ;
//   - les CARREFOURS (là où une allée rejoint le tour, et le centre) : le joueur choisit sa direction ;
//   - 8 cases RACCOURCI ✦ (les 4 coins et les 4 carrefours du tour) : tomber pile dessus fait traverser le plateau
//     jusqu'au raccourci d'en face ;
//   - des cases RELANCE 🎲 : on relance le dé, sans question ;
//   - le DÉPART (centre) : tomber pile dessus, c'est le JOKER : on choisit soi-même le chapitre de la question.
// Les autres cases ont la couleur d'un chapitre : elle donne le chapitre de la question.
export const COL = 11, LIG = 7, CENTRE = 'c';
const id = (x, y) => `${x},${y}`;

const BOUCLE = [];
for (let x = 0; x < COL; x++) BOUCLE.push([x, 0]);
for (let y = 1; y < LIG; y++) BOUCLE.push([COL - 1, y]);
for (let x = COL - 2; x >= 0; x--) BOUCLE.push([x, LIG - 1]);
for (let y = LIG - 2; y >= 1; y--) BOUCLE.push([0, y]);
// Les allées, du centre vers le tour.
// Le Départ occupe 3 × 3 cases au centre (colonnes 4 à 6, lignes 2 à 4) : les allées partent de son bord.
const ALLEES = [[[7, 3], [8, 3], [9, 3]], [[3, 3], [2, 3], [1, 3]], [[5, 1]], [[5, 5]]];
const BOUTS = [[10, 3], [0, 3], [5, 0], [5, 6]];   // la case du tour au bout de chaque allée
const RACCOURCIS = new Set(['0,0', '10,0', '10,6', '0,6', '5,0', '5,6', '0,3', '10,3']);
const RELANCES = new Set(['2,0', '8,0', '10,2', '10,4', '8,6', '2,6', '0,4', '0,2']);

// Le plateau pour n chapitres : { cases: Map(id → { id, x, y, genre, chap }), voisins(id), enFace(id) }.
// genre : 'chapitre' | 'raccourci' | 'relance' | 'centre' ; chap : numéro du chapitre (couleur de la case).
export function construirePlateau(n) {
  const cases = new Map(), liens = new Map();
  const lier = (a, b) => { for (const [u, v] of [[a, b], [b, a]]) { if (!liens.has(u)) liens.set(u, []); if (!liens.get(u).includes(v)) liens.get(u).push(v); } };
  let k = 0;
  BOUCLE.forEach(([x, y], i) => {
    const c = id(x, y), genre = RACCOURCIS.has(c) ? 'raccourci' : RELANCES.has(c) ? 'relance' : 'chapitre';
    cases.set(c, { id: c, x, y, genre, chap: genre === 'relance' ? null : k++ % n });
    lier(c, id(...BOUCLE[(i + 1) % BOUCLE.length]));
  });
  cases.set(CENTRE, { id: CENTRE, x: 5, y: 3, genre: 'centre', chap: null });
  ALLEES.forEach((allee, a) => {
    let avant = CENTRE;
    allee.forEach(([x, y], j) => { const c = id(x, y); cases.set(c, { id: c, x, y, genre: 'chapitre', chap: (a + j + 1) % n }); lier(avant, c); avant = c; });
    lier(avant, id(...BOUTS[a]));
  });
  return {
    cases,
    voisins: c => liens.get(c) ?? [],
    // Le raccourci d'en face (symétrique par rapport au centre du plateau).
    enFace: c => { const { x, y } = cases.get(c); return id(COL - 1 - x, LIG - 1 - y); },
  };
}

// Les directions possibles pour le pas suivant : toutes les cases voisines, sauf celle d'où l'on vient (on ne fait
// pas demi-tour). Plus d'une possibilité : c'est un carrefour, le joueur choisit.
export const directions = (plateau, ici, venant) => plateau.voisins(ici).filter(v => v !== venant);

// Où mettre une case (en % du plateau).
export const place = (x, y) => ({ left: `${(x / COL) * 100 + 0.45}%`, top: `${(y / LIG) * 100 + 0.7}%`, width: `${100 / COL - 0.9}%`, height: `${100 / LIG - 1.4}%` });
