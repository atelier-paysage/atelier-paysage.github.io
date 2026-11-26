// Les « tampons » valorisants (proposition 20, demande d'Anthony) : quand l'élève lit une partie, réussit un exercice,
// fait sa révision ou une évaluation d'entraînement, un tampon vient s'imprimer sur la page avec un mot qui valorise
// l'EFFORT et la MÉTHODE (jamais le « don », jamais de mot négatif). Il s'efface tout seul.
// Écoute les actions notées dans le journal (événement « site:action »).
import * as D from './donnees.js';

const MOTS = {
  lecture: ['Bien lu !', 'Lecteur attentif', 'Une partie de plus !', 'Tu avances bien', 'Bon travail de lecture'],
  excellent: ['Travail soigné !', 'Du travail de pro', 'C’est maîtrisé !', 'Excellent !', 'Jardinier confirmé'],
  bien: ['Bien joué !', 'En bonne voie', 'Ça pousse !', 'Tu progresses', 'Belle réussite'],
  effort: ['Tu t’accroches !', 'Persévérant !', 'Chaque essai compte', 'On continue !'],
  revision: ['Mémoire en forme !', 'Révision faite !', 'Ton cerveau te remercie'],
  evaluation: ['Prêt pour l’évaluation', 'Bel entraînement !', 'Courageux !'],
};
const COULEURS = { lecture: '#3a6f9a', excellent: '#2e7d32', bien: '#5f9a40', effort: '#c9932b', revision: '#7a55b0', evaluation: '#b3412f' };
const au = l => l[Math.floor(Math.random() * l.length)];
let dernier = 0;

export function tamponner(famille) {
  const maintenant = Date.now();
  if (maintenant - dernier < 1500) return;                 // pas deux tampons l'un sur l'autre
  dernier = maintenant;
  const t = document.createElement('div');
  t.className = 'tampon';
  t.setAttribute('role', 'status');
  t.style.setProperty('--c', COULEURS[famille]);
  t.style.setProperty('--r', `${-14 + Math.random() * 10}deg`);
  t.textContent = au(MOTS[famille]);
  document.body.append(t);
  setTimeout(() => t.classList.add('part'), 1900);
  setTimeout(() => t.remove(), 2600);
}

const pct = a => (a.max ? Math.round((a.score / a.max) * 100) : 0);
addEventListener('site:action', e => {
  const a = e.detail;
  if (!a || !D.codeConnecte()) return;
  if (a.type === 'lecture') {
    // seulement la première lecture de cette partie
    const avant = D.actionsDe(a.code).filter(x => x.type === 'lecture' && x.cours === a.cours && x.partie === a.partie);
    if (avant.length <= 1) tamponner('lecture');
  } else if (a.type === 'exercice' && a.max) {
    const p = pct(a);
    tamponner(p >= 80 ? 'excellent' : p >= 50 ? 'bien' : 'effort');
  } else if (a.type === 'leitner-seance') tamponner('revision');
  else if (a.type === 'entrainement-evaluation') tamponner('evaluation');
});
