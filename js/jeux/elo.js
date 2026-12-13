// Le classement du terrain de pétanque, façon « Elo » des échecs.
// Chaque élève commence à 1000 points dans chaque classement (MP1, MP2, MP3, MP4, reconnaissance des végétaux).
// Après une partie, le gagnant prend des points au perdant : beaucoup s'il bat plus fort que lui, peu s'il bat
// plus faible. Tout est recalculé à partir de la liste des parties : rien n'est stocké à part. Cette liste est celle
// de toute la classe (jeux/classement-commun.js, idée 177) ; sans elle, celle de cet ordinateur.
import * as D from '../donnees.js';

export const DEPART = 1000;
const K = 32;                                  // vitesse d'évolution (comme aux échecs pour les débutants)

export const NIVEAUX = [
  { min: -Infinity, nom: 'Graine', icone: '🌰' },
  { min: 950, nom: 'Pousse', icone: '🌱' },
  { min: 1050, nom: 'Arbuste', icone: '🌿' },
  { min: 1150, nom: 'Arbre', icone: '🌳' },
  { min: 1250, nom: 'Chêne centenaire', icone: '🏆' },
];
export const niveau = points => NIVEAUX.filter(n => points >= n.min).at(-1);

// Chance de gagner de A contre B (0 à 1).
export const attendu = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));

// Points après une partie : resultat = 1 (A gagne), 0.5 (égalité), 0 (A perd).
export function apresPartie(a, b, resultat) {
  const ea = attendu(a, b);
  const delta = Math.round(K * (resultat - ea));
  return [a + delta, b - delta, delta];
}

// Points après une partie à plusieurs (jusqu'à 8) : chaque joueur est comparé à chacun des autres, comme autant de
// petits duels ; les gains sont divisés par le nombre d'adversaires pour qu'une partie à 8 ne compte pas 7 fois plus.
// ÉGALITÉ (idée 201, 11/12/2026, demande d'Anthony) : deux joueurs au même score (ex. 0 à 0) n'échangent AUCUN point,
// ni gain ni perte. Une partie où tout le monde est à égalité ne change donc rien.
export function apresPartieMulti(points, scores) {
  const n = points.length, deltas = points.map(() => 0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (scores[i] === scores[j]) continue;                  // égalité : 0 point gagné, 0 point perdu
    const res = scores[i] > scores[j] ? 1 : 0;
    const d = K * (res - attendu(points[i], points[j])) / (n - 1);
    deltas[i] += d; deltas[j] -= d;
  }
  return deltas.map(Math.round);
}

// Memory des végétaux (idée 205) : les points GAGNÉS sont multipliés selon le niveau des cartes choisi par le joueur
// (Facile ×1, Moyen ×1,5, Difficile ×2) ; les points perdus ne changent pas. niveaux : un par joueur, ou absent.
const FOIS = { facile: 1, moyen: 1.5, difficile: 2 };
export const gainsSelonNiveaux = (deltas, niveaux) => (Array.isArray(niveaux)
  ? deltas.map((d, i) => (d > 0 ? Math.round(d * (FOIS[niveaux[i]] ?? 1)) : d)) : deltas);

// Le classement d'une catégorie : [{ code, points, parties, victoires, defaites, egalites }], du meilleur au moins bon.
// À plusieurs : le premier compte une victoire, le dernier une défaite, les autres (et les ex æquo en tête) une égalité.
export function classement(categorie, codes, toutes = D.toutesLesParties()) {
  const ligne = c => ({ code: c, points: DEPART, parties: 0, victoires: 0, defaites: 0, egalites: 0 });
  const lignes = new Map(codes.map(c => [c, ligne(c)]));
  // Toujours dans le même ordre (date, puis numéro) : chaque ordinateur trouve exactement les mêmes points.
  const parties = toutes.filter(p => p.categorie === categorie)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)));
  for (const p of parties) {
    const joueurs = p.joueurs.map(c => lignes.get(c) ?? lignes.set(c, ligne(c)).get(c));
    const deltas = gainsSelonNiveaux(apresPartieMulti(joueurs.map(j => j.points), p.scores), p.niveaux);
    const max = Math.max(...p.scores), min = Math.min(...p.scores);
    joueurs.forEach((j, i) => {
      j.points += deltas[i]; j.parties++;
      const premiers = p.scores.filter(s => s === max).length;
      if (p.scores[i] === max && premiers === 1) j.victoires++;
      else if (p.scores[i] === min && max !== min) j.defaites++;
      else j.egalites++;
    });
  }
  return [...lignes.values()].sort((x, y) => y.points - x.points || y.parties - x.parties);
}

export const pointsDe = (categorie, code, codes, toutes) => classement(categorie, codes, toutes).find(l => l.code === code)?.points ?? DEPART;

// ——— Le TOURNOI DU MOIS (idée 193, 09/12/2026 ; saisons d'1 MOIS au lieu de 2 semaines : Anthony, 13/12/2026) ———
// Un seul classement pour TOUS les modules, sur un mois du calendrier (du 1er au dernier jour du mois) ; ensuite tout
// le monde repart à 1000 points. On ne fait que GAGNER des points : le gain est celui du classement (battre un joueur
// mieux classé rapporte beaucoup), mais le perdant ne perd rien. Le ou les premiers d'un tournoi terminé (plus de
// 1000 points) gagnent le badge « Champion du tournoi » (podium, jeu/badges.js).
const jourNum = iso => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000);
const isoDe = n => new Date(n * 86400000).toISOString().slice(0, 10);
// Le lundi de la semaine d'une date, en « AAAA-MM-JJ » (heure de l'ordinateur).
export function lundiDe(date = new Date()) {
  const d = new Date(date); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// Le premier jour du tournoi (le 1er du mois) qui contient cette date (heure de l'ordinateur), et son dernier jour.
export function debutTournoi(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}
export const finTournoi = debut => isoDe(jourNum(`${+debut.slice(5, 7) === 12 ? +debut.slice(0, 4) + 1 : debut.slice(0, 4)}-${String(+debut.slice(5, 7) % 12 + 1).padStart(2, '0')}-01`) - 1);

// Le classement d'un tournoi : [{ code, points, parties, victoires }], du meilleur au moins bon.
export function classementTournoi(codes, toutes, debut = debutTournoi()) {
  const lignes = new Map(codes.map(c => [c, { code: c, points: DEPART, parties: 0, victoires: 0 }]));
  const parties = toutes.filter(p => debutTournoi(p.date) === debut)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)));
  for (const p of parties) {
    const joueurs = p.joueurs.map(c => lignes.get(c) ?? lignes.set(c, { code: c, points: DEPART, parties: 0, victoires: 0 }).get(c));
    const deltas = gainsSelonNiveaux(apresPartieMulti(joueurs.map(j => j.points), p.scores), p.niveaux);
    const max = Math.max(...p.scores), premiers = p.scores.filter(x => x === max).length;
    joueurs.forEach((j, i) => {
      j.points += Math.max(0, deltas[i]);        // jamais de points perdus
      j.parties++;
      if (p.scores[i] === max && premiers === 1) j.victoires++;
    });
  }
  return [...lignes.values()].sort((x, y) => y.points - x.points || y.victoires - x.victoires || y.parties - x.parties);
}
export const partiesDuTournoi = (toutes, debut = debutTournoi()) => toutes.filter(p => debutTournoi(p.date) === debut);

// Les champions des tournois TERMINÉS : [{ debut, fin, codes }], du plus ancien au plus récent.
export function champions(codes, toutes, aujourdhui = new Date()) {
  const enCours = debutTournoi(aujourdhui);
  const debuts = [...new Set(toutes.map(p => debutTournoi(p.date)))].filter(d => d < enCours).sort();
  const liste = [];
  for (const debut of debuts) {
    const lignes = classementTournoi(codes, toutes, debut).filter(l => l.parties > 0);
    const max = Math.max(...lignes.map(l => l.points));
    if (max > DEPART) liste.push({ debut, fin: finTournoi(debut), codes: lignes.filter(l => l.points === max).map(l => l.code) });
  }
  return liste;
}
