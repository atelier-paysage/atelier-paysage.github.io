// Le paquet de cartes d'une catégorie : les cartes de « jeux.json » + les exercices des cours du module
// (paires, QCM à une seule bonne réponse, vrai ou faux). Le professeur n'a rien de plus à écrire.
import * as D from '../donnees.js';
import { appliquerChoix } from './banque-jeux.js';
import { questionsPourLesJeux } from './aide-question.js';

export const categories = async () => (await D.lireJSON('jeux.json')).categories;

// Les cours d'un module (pour choisir un cours précis à réviser).
// Un cours est dans un module de jeux si son bâtiment porte le même nom, ou fait partie de « batiments » du module
// (« RV », Reconnaissance des végétaux, rassemble les cours du bâtiment « VEG » : correction du 09/12/2026).
export const estDuModule = (c, cat) => !!c?.mp && (c.mp === cat?.id || (cat?.batiments ?? []).includes(c.mp));
export const coursDuModule = async categorieId => {
  const cat = (await categories()).find(x => x.id === categorieId) ?? { id: categorieId };
  return (await D.tousLesCours()).filter(c => estDuModule(c, cat));
};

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
    if (ex.type === 'qcm') ex.donnees.questions.forEach((q, n) => { if (q.bonnes?.length === 1) questions.push({ question: q.question, choix: q.choix, bonne: q.bonnes[0], cle: `exercice:${id}#${n}`, chapitre: c.id }); });
    if (ex.type === 'vraifaux') ex.donnees.affirmations.forEach((a, n) => questions.push({ question: `Vrai ou faux : ${a.texte}`, choix: ['Vrai', 'Faux'], bonne: a.vrai ? 0 : 1, explication: a.explication, cle: `exercice:${id}#${n}`, chapitre: c.id }));
  }
  // Les questions « Stop, vérifie ! » gardées par le professeur (confusions fréquentes), pour le module entier.
  if (!coursId) {
    let decisions = {};
    try { decisions = JSON.parse(localStorage.getItem('site.stopverifie')) ?? {}; } catch { /* rien */ }
    const stop = (await D.lireJSON('stop-verifie.json').catch(() => ({ questions: [] }))).questions;
    for (const q of stop) if (q.categorie === categorieId && decisions[q.id] === 'garder') questions.push({ question: `🛑 Stop, vérifie ! ${q.question}`, choix: q.choix, bonne: q.bonne, explication: q.explication, cle: `stop:${q.id}` });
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

// ——— Plusieurs chapitres à la fois (27/11/2026 : « tout le module » est retiré, trop difficile) ———
// Les questions simples écrites d'après les cours et VALIDÉES par Anthony : contenu/questions.json
// ({ chapitres: { coursId: { questions: [{ question, choix, bonne, explication }] } }, transversales: [...] }).
export async function banque() {
  const vide = { chapitres: {}, transversales: [] };
  // Sur l'ordinateur de Claude (localhost) seulement : les questions PROPOSÉES, pour les essayer avant validation.
  const essai = () => (location.hostname === 'localhost' ? fetch('_validation/questions-proposees.json').then(r => (r.ok ? r.json() : vide)).catch(() => vide) : vide);
  const b = await D.lireJSON('questions.json').catch(essai);
  // Les choix du professeur par cours (refusées, modifiées, ajoutées, ordre : idée 84, 09/12/2026).
  return appliquerChoix(b, await D.tousLesCours().catch(() => []));
}
// La banque telle qu'elle est écrite, sans les choix du professeur (pour le panneau « Questions des jeux »).
export const banqueBrute = () => D.lireJSON('questions.json').catch(() => ({ chapitres: {}, transversales: [] }));
// Le paquet de plusieurs cours : leurs exercices + leurs questions de la banque (+ les transversales si plusieurs cours).
export async function paquetDeChapitres(categorieId, coursIds) {
  const b = await banque();
  const paires = [], questions = [];
  for (const id of coursIds) {
    const p = await paquet(categorieId, id);
    paires.push(...p.paires); questions.push(...p.questions);
    questions.push(...questionsPourLesJeux(b.chapitres?.[id]?.questions, id));
    paires.push(...(b.chapitres?.[id]?.paires ?? []));
  }
  if (coursIds.length > 1) questions.push(...(b.transversales ?? []));
  const vues = new Set();
  return { paires: paires.filter(([a]) => !vues.has(a) && vues.add(a)), questions };
}
// Les questions d'UN chapitre (pour le Horti'Jardi Poursuit : une couleur par chapitre).
export async function questionsDuChapitre(coursId) {
  const b = await banque();
  const c = (await D.tousLesCours()).find(x => x.id === coursId);
  const p = c ? await paquet(c.mp, coursId) : { questions: [] };
  return [...p.questions, ...questionsPourLesJeux(b.chapitres?.[coursId]?.questions, coursId)];
}
