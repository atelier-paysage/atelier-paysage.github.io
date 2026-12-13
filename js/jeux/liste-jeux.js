// La liste des jeux du terrain de pétanque : nom, règles, objectif d'équipe, et où ils se jouent (27/11/2026) :
//   ici : sur le même ordinateur (chacun son tour) ; enLigne : chacun sur son ordinateur (salon Firebase).
import * as J from '../jeu/regles.js';
import * as memory from './memory.js';
import * as duel from './duel.js';
import * as pendu from './pendu.js';
import * as motJuste from './mot-juste.js';
import * as course from './course.js';
import * as quiEstCe from './qui-est-ce.js';
import * as trivial from './trivial.js';
import * as haie from './haie.js';

export const JEUX = {
  // Memory : mêmes règles que dans l'Atelier (idée 156, 09/12/2026 ; voir memory.js et memory-regles.js).
  memory: { nom: 'Memory', icone: '🃏', phrase: 'Une carte à gauche, une carte à droite : la paire est-elle juste ?', module: memory, ici: true, enLigne: true,
    objectif: 'Ensemble : trouvez toutes les paires en peu de coups (2 fois et demie le nombre de paires au plus).',
    regles: ['À gauche les mots (ou les noms des végétaux), à droite leurs définitions (ou leurs photos). Une lettre ou un numéro au dos aide à se souvenir des cartes.', 'À ton tour, retourne une carte à gauche et une carte à droite, puis dis si la paire est juste : Oui ou Non.', 'Oui et la paire est juste : +3 points, les cartes restent visibles et tu rejoues. Oui mais elle est fausse : −1 point. Non : les cartes se retournent.', 'Après une erreur ou un Non, c’est au suivant. Le joueur qui a le plus de points à la fin gagne.', 'Tout seul pour t’entraîner : après deux cartes, choisis « C’est ça » ou « Ce n’est pas ça ». Ce n’est pas ça : la paire se referme. C’est ça et c’est juste : feu d’artifice ! Essaie de tout trouver en le moins de coups possible pour battre ton record.'] },
  duel: { nom: 'Duel de questions', icone: '⚔️', phrase: 'Chacun son tour, une question. Le plus de bonnes réponses gagne.', module: duel, ici: true, enLigne: true,
    objectif: 'Ensemble : l’équipe doit réussir au moins 7 questions sur 10.',
    regles: ['Chacun son tour, une question s’affiche avec plusieurs réponses.', 'Lis bien la question, puis clique sur la bonne réponse.', 'Bonne réponse : 1 point. La bonne réponse s’affiche toujours, pour apprendre.', 'Le joueur qui a le plus de points à la fin gagne.'] },
  pendu: { nom: 'Le pendu du jardinier', icone: '🌳', phrase: 'Devine le mot caché, lettre par lettre, avant que l’arbre n’ait plus de feuilles.', module: pendu, ici: true, enLigne: true,
    objectif: 'Ensemble : trouvez au moins 2 mots sur 3.',
    regles: ['Un mot est caché. Un indice apparaît après 4 erreurs.', 'À ton tour, choisis une lettre. Bonne lettre : 1 point par lettre trouvée, et tu rejoues.', 'Mauvaise lettre : l’arbre perd des feuilles et c’est au suivant. Trouvez le mot avant que l’arbre n’ait plus de feuilles (8 erreurs).', 'Celui qui trouve la dernière lettre gagne 3 points de plus.'] },
  motjuste: { nom: 'Le mot juste', icone: '✏️', phrase: 'Lis la définition et écris le mot. Attention à l’orthographe !', module: motJuste, ici: true, enLigne: true,
    objectif: 'Ensemble : gagnez au moins 60 % des points possibles.',
    regles: ['Une définition s’affiche : écris le mot qui correspond.', 'Les accents et les majuscules ne comptent pas, mais l’orthographe oui.', 'Juste du premier coup : 2 points (1 avec l’indice). Faux : la question passe au joueur suivant, qui gagne la moitié des points s’il trouve.', 'Vous choisissez le nombre de manches ; « Fin de partie » arrête le jeu et compte les points.'] },
  course: { nom: 'La course du jardinier', icone: '🎲', phrase: 'Lance le dé, réponds juste et avance jusqu’au portail.', module: course, ici: true, enLigne: true,
    objectif: 'Ensemble : en moyenne, vos pions doivent dépasser la case 20 à la fin des 10 tours.',
    regles: ['Chaque joueur a un pion de couleur, au départ 🏡.', 'À ton tour, lance le dé puis réponds à la question. Bonne réponse : tu avances du nombre du dé. Mauvaise : tu restes sur place.', 'Case 🌱 : tu avances encore de 2. Case 🐌 : tu recules de 2.', 'Le premier au portail 🚪 gagne. Sinon, après 8 tours, le plus avancé gagne.'] },
  // « Qui est-ce ? » à deux : chacun sur son ordinateur seulement (sur un seul écran, on verrait la carte de l'autre).
  quiestce: { nom: 'Qui est-ce ?', icone: '🤔', phrase: 'Machines, outils ou végétaux : trouve la carte secrète de ton adversaire.', module: quiEstCe, ici: false, enLigne: true, deux: true, sansChapitre: true, sansCoop: true,
    regles: ['Chaque joueur choisit en secret une carte parmi toutes les cartes du paquet.', 'Chacun son tour, pose une question (réponse oui ou non) : l’autre répond sur son ordinateur.', 'Retourne les cartes qui ne correspondent plus. Quand tu penses savoir, propose une carte.', 'Le jeu vérifie tout seul : juste, tu gagnes la manche ; faux, le tour passe.'] },
  trivial: { nom: 'Horti’Jardi Poursuit', icone: '🧀', phrase: 'Avance sur le plateau et remplis ton camembert : 3 bonnes réponses par chapitre.', module: trivial, ici: true, enLigne: true, chapitres: [3, 6],
    objectif: 'Ensemble : remplissez le camembert de l’équipe (3 bonnes réponses par chapitre) en 40 questions au plus.',
    regles: ['Choisissez de 3 à 6 chapitres : chacun a sa couleur sur le plateau et dans le camembert.', 'À ton tour, lance le dé et avance ton pion : la couleur de la case donne le chapitre de la question.', 'Bonne réponse : un morceau de ton camembert se remplit (3 morceaux par chapitre) et tu rejoues.', 'Le premier qui a rempli tout son camembert gagne.'] },
  haie: { nom: 'La haie avant l’orage', icone: '⛈️', phrase: 'Jeu d’équipe : plantez 10 arbustes avant que l’orage arrive.', module: haie, coopSeul: true, ici: true, enLigne: true,
    objectif: 'Ensemble : 10 arbustes dans la haie avant 5 erreurs.',
    regles: ['C’est un jeu d’équipe : vous gagnez ou vous perdez tous ensemble.', 'Chacun son tour répond à une question du cours.', 'Bonne réponse : un arbuste est planté dans la haie. Mauvaise réponse : l’orage avance.', 'Plantez les 10 arbustes avant que l’orage arrive (5 erreurs) !'] },
};
export { J };
