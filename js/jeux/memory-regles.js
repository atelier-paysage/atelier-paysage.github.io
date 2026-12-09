// COPIE des règles du Memory de l'Atelier Paysage (atelier-paysage/app/shared/memory-regles.js, 04/12/2026), pour que le
// Memory du site suive exactement les mêmes règles (idée 156, 09/12/2026). Si l'une change, changer l'autre aussi.
// Règles du Memory de reconnaissance (Anthony, 04/12/2026) — sans affichage, pour être testées.
//  - Deux cartes retournées (une identification + une photo) : « La paire est-elle juste ? »
//      Oui et la paire est juste      → +3 points, les cartes restent visibles, le même joueur rejoue ;
//      Oui mais la paire est fausse   → −1 point, les cartes se retournent, joueur suivant ;
//      Non                            → les cartes se retournent sans rien dire, joueur suivant.
//  - En équipes : les points vont à l'équipe ET à l'élève qui a joué ; dans chaque équipe, les élèves jouent à tour de rôle.
//  - En individuel : chaque élève présent joue à son tour ; les points sont par élève.
export const POINTS_JUSTE = 3, POINTS_FAUX = -1;

const melanger = (t, hasard) => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const nomEleve = e => [e.prenom, e.nom].filter(Boolean).join(' ');

// eleves : [{ id, prenom, nom }] (les présents) ; mode : 'equipes' | 'individuel'.
export function creerPartie({ mode = 'equipes', nbEquipes = 2, eleves = [], hasard = Math.random } = {}) {
  const joueurs = eleves.map(e => ({ id: e.id, nom: nomEleve(e), score: 0 }));
  if (mode === 'individuel') {
    if (!joueurs.length) throw new Error('Cochez au moins un élève.');
    return { mode, joueurs, equipes: null, tour: 0, rang: [0] };
  }
  const n = Math.max(1, Math.min(8, Number(nbEquipes) || 2));
  const equipes = Array.from({ length: n }, (_, i) => ({ nom: `Équipe ${i + 1}`, score: 0, membres: [] }));
  melanger(joueurs, hasard).forEach((j, i) => equipes[i % n].membres.push(j));
  return { mode, joueurs, equipes, tour: 0, rang: Array(n).fill(0) };   // rang : l'élève de chaque équipe dont c'est le tour
}

// À qui le tour : { titre: 'Équipe 1' | 'Prénom Nom', eleve: joueur | null, equipe: équipe | null }
export function auTourDe(p) {
  if (p.mode === 'individuel') { const j = p.joueurs[p.tour % p.joueurs.length]; return { titre: j.nom, eleve: j, equipe: null }; }
  const equipe = p.equipes[p.tour % p.equipes.length];
  const eleve = equipe.membres.length ? equipe.membres[p.rang[p.tour % p.equipes.length] % equipe.membres.length] : null;
  return { titre: equipe.nom, eleve, equipe };
}

// La réponse à « La paire est-elle juste ? » : dit = true (Oui) / false (Non) ; juste = la paire l'est vraiment.
export function repondre(p, { dit, juste }) {
  const qui = auTourDe(p);
  const points = dit ? (juste ? POINTS_JUSTE : POINTS_FAUX) : 0;
  if (points) { if (qui.equipe) qui.equipe.score += points; if (qui.eleve) qui.eleve.score += points; }
  const trouvee = dit && juste;
  if (!trouvee) {   // au suivant : l'élève suivant de cette équipe jouera la prochaine fois
    if (p.mode !== 'individuel') p.rang[p.tour % p.equipes.length]++;
    p.tour++;
  }
  return { points, trouvee, rejoue: trouvee };
}

// Classement : équipes puis élèves (ou élèves seuls), du meilleur au moins bon.
export function classement(p) {
  const tri = t => [...t].sort((a, b) => b.score - a.score || a.nom.localeCompare(b.nom, 'fr'));
  return { equipes: p.equipes ? tri(p.equipes) : null, eleves: tri(p.joueurs) };
}

// Affichage (Anthony, 04/12/2026) : les cartes les plus grandes possible, sans déborder. Pour n cartes dans une zone
// largeur × hauteur (pixels), on essaie chaque nombre de colonnes et on garde celui qui donne la plus grande carte
// (proportions d'une carte A6 : 105 × 148).
export function disposition(n, largeur, hauteur, ecart = 10, rapport = 148 / 105) {
  let meilleure = { colonnes: 1, lignes: Math.max(1, n), largeur: 0, hauteur: 0 };
  for (let colonnes = 1; colonnes <= Math.max(1, n); colonnes++) {
    const lignes = Math.ceil(n / colonnes);
    const l = Math.min((largeur - ecart * (colonnes - 1)) / colonnes, (hauteur - ecart * (lignes - 1)) / lignes / rapport);
    if (l > meilleure.largeur) meilleure = { colonnes, lignes, largeur: Math.floor(l), hauteur: Math.floor(l * rapport) };
  }
  return meilleure;
}

// Repère au dos des cartes (Anthony, 04/12/2026), pour se souvenir des cartes déjà vues : identifications A, B, C… (après Z :
// AA, AB…), photos 1, 2, 3… ; k = rang de la carte dans sa zone (0 = la première).
export function repereCarte(genre, k) {
  if (genre === 'photo') return String(k + 1);
  let n = k + 1, t = '';
  while (n > 0) { const r = (n - 1) % 26; t = String.fromCharCode(65 + r) + t; n = Math.floor((n - 1) / 26); }
  return t;
}
