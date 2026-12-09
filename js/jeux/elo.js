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
export function apresPartieMulti(points, scores) {
  const n = points.length, deltas = points.map(() => 0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const res = scores[i] > scores[j] ? 1 : scores[i] < scores[j] ? 0 : 0.5;
    const d = K * (res - attendu(points[i], points[j])) / (n - 1);
    deltas[i] += d; deltas[j] -= d;
  }
  return deltas.map(Math.round);
}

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
    const deltas = apresPartieMulti(joueurs.map(j => j.points), p.scores);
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
