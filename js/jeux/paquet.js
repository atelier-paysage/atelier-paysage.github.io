// Le paquet de cartes d'une catégorie : les cartes de « jeux.json » + les exercices des cours du module
// (paires, QCM à une seule bonne réponse, vrai ou faux). Le professeur n'a rien de plus à écrire.
import * as D from '../donnees.js';

export const categories = async () => (await D.lireJSON('jeux.json')).categories;

// Les cours d'un module (pour choisir un cours précis à réviser).
export const coursDuModule = async categorieId => (await D.tousLesCours()).filter(c => c.mp === categorieId);

// Tous les exercices d'un cours : ceux de la liste, les contrôles de fin de partie et l'entraînement à l'évaluation.
const exercicesDu = c => [...new Set([...(c.exercices ?? []), ...(c.blocs ?? []).filter(b => b.type === 'controle' && b.exercice).map(b => b.exercice),
  ...(c.entrainement_evaluation?.questions ?? []).map(q => q.exercice)])];

// coursId : un seul cours (ses exercices seulement) ; sinon tout le module (cartes de jeux.json + tous ses cours).
export async function paquet(categorieId, coursId = null) {
  const cat = (await categories()).find(c => c.id === categorieId);
  const paires = coursId ? [] : [...(cat?.paires ?? [])], questions = coursId ? [] : [...(cat?.questions ?? [])];
  const cours = (await coursDuModule(categorieId)).filter(c => !coursId || c.id === coursId);
  for (const c of cours) for (const id of exercicesDu(c)) {
    const ex = await D.exercice(id).catch(() => null);
    if (!ex) continue;
    if (ex.type === 'paires') paires.push(...ex.donnees.paires);
    if (ex.type === 'qcm') for (const q of ex.donnees.questions) if (q.bonnes?.length === 1) questions.push({ question: q.question, choix: q.choix, bonne: q.bonnes[0] });
    if (ex.type === 'vraifaux') for (const a of ex.donnees.affirmations) questions.push({ question: `Vrai ou faux : ${a.texte}`, choix: ['Vrai', 'Faux'], bonne: a.vrai ? 0 : 1, explication: a.explication });
  }
  // Les questions « Stop, vérifie ! » gardées par le professeur (confusions fréquentes), pour le module entier.
  if (!coursId) {
    let decisions = {};
    try { decisions = JSON.parse(localStorage.getItem('site.stopverifie')) ?? {}; } catch { /* rien */ }
    const stop = (await D.lireJSON('stop-verifie.json').catch(() => ({ questions: [] }))).questions;
    for (const q of stop) if (q.categorie === categorieId && decisions[q.id] === 'garder') questions.push({ question: `🛑 Stop, vérifie ! ${q.question}`, choix: q.choix, bonne: q.bonne, explication: q.explication });
  }
  // Éviter deux paires qui commencent par la même carte (le memory serait ambigu).
  const vues = new Set();
  return { categorie: cat, paires: paires.filter(([a]) => !vues.has(a) && vues.add(a)), questions };
}

export function melanger(liste) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
