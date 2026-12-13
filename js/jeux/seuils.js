// Combien de cartes il faut dans UN chapitre pour qu'un jeu fonctionne (demande d'Anthony, 13/12/2026) :
// un chapitre trop pauvre n'est même pas proposé aux élèves. Le même tableau sert à l'espace professeur et à l'Atelier,
// pour signaler les chapitres à compléter.
//   - paires : les paires (mot ↔ définition, photo ↔ nom) ; questions : les QCM à une bonne réponse et les vrai ou faux.
export const SEUILS = {
  memory: { paires: 4 },        // au moins 4 paires pour une petite partie (8 à 10 conseillées)
  pendu: { paires: 5 },         // 5 mots à deviner
  motjuste: { paires: 5 },
  duel: { questions: 6 },       // une partie à deux sans revoir la même question
  course: { questions: 10 },    // 10 tours au plus
  haie: { questions: 10 },      // 10 arbustes à planter
  trivial: { questions: 8 },    // une couleur du plateau : 3 morceaux à gagner, des questions qui ne reviennent pas trop vite
};
// Le contenu d'un chapitre ({ paires, questions } : des nombres) suffit-il pour ce jeu ? Un jeu sans seuil : toujours oui.
export function assezPour(jeu, { paires = 0, questions = 0 } = {}) {
  const s = SEUILS[jeu];
  return !s || ((s.paires ?? 0) <= paires && (s.questions ?? 0) <= questions);
}
// Ce qui manque, en mots simples (« 3 questions de plus »), ou null si le chapitre suffit.
export function manque(jeu, { paires = 0, questions = 0 } = {}) {
  const s = SEUILS[jeu];
  if (!s) return null;
  const morceaux = [];
  if (s.paires > paires) morceaux.push(`${s.paires - paires} paire${s.paires - paires > 1 ? 's' : ''}`);
  if (s.questions > questions) morceaux.push(`${s.questions - questions} question${s.questions - questions > 1 ? 's' : ''}`);
  return morceaux.length ? `il manque ${morceaux.join(' et ')}` : null;
}
