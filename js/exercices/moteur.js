// Le moteur d'exercices : la liste des types (inspirés de LearningApps) et une seule façon de les lancer.
// Chaque type reçoit une zone de la page et ses « donnees », et rend un objet { verifier(afficher) → { score, max, details } }.
import * as paires from './paires.js';
import * as trous from './trous.js';
import * as qcm from './qcm.js';
import * as ordre from './ordre.js';
import * as groupes from './groupes.js';
import * as vraifaux from './vraifaux.js';
import * as ouverte from './ouverte.js';
import * as schema from './schema.js';
import * as images from './images.js';
import { iconesExercice } from '../contester.js';

export const TYPES = {
  paires:   { nom: 'Relier par paires',        icone: '⇄', module: paires },
  trous:    { nom: 'Texte à trous',            icone: '▁', module: trous },
  qcm:      { nom: 'QCM (choix multiple)',     icone: '☑', module: qcm },
  ordre:    { nom: 'Remettre dans l\'ordre',   icone: '⇅', module: ordre },
  groupes:  { nom: 'Classer par groupes',      icone: '▤', module: groupes },
  vraifaux: { nom: 'Vrai ou faux',             icone: '✓✗', module: vraifaux },
  ouverte:  { nom: 'Question ouverte',         icone: '✎', module: ouverte },
  schema:   { nom: 'Compléter un schéma',      icone: '◉', module: schema },
  images:   { nom: 'Nommer des images',        icone: '🖼', module: images },
};

export function lancerExercice(zone, exercice) {
  const type = TYPES[exercice.type];
  if (!type) throw new Error(`Type d'exercice inconnu : ${exercice.type}`);
  const exo = type.module.creer(zone, exercice.donnees);
  try { iconesExercice(zone, exercice, zone.closest?.('.bloc-controle, .controle-partie') ? 'controle' : 'exercice'); } catch { /* sans icône */ }   // idée 301
  return exo;
}

// Un message d'encouragement selon la réussite.
export function appreciation(pct) {
  if (pct === 100) return 'Parfait, tout est juste !';
  if (pct >= 80) return 'Très bien !';
  if (pct >= 50) return 'C\'est en bonne voie. Regarde les corrections et recommence.';
  return 'Relis la partie du cours, puis recommence.';
}

// Le statut d'une capacité à partir d'un pourcentage (mêmes seuils partout).
export function statutCapacite(pct) {
  if (pct == null) return { cle: 'aucun', texte: 'Pas encore travaillé' };
  if (pct >= 80) return { cle: 'acquis', texte: 'Acquis' };
  if (pct >= 50) return { cle: 'en-cours', texte: 'En cours d\'acquisition' };
  return { cle: 'non-acquis', texte: 'À retravailler' };
}
