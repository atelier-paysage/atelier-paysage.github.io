// Guide de l'élève (idée M5, 30/11/2026) : se connecter, à quoi sert chaque bouton, faire un devoir. Une page à lire,
// et à imprimer (bouton « Imprimer ») pour la distribuer en début d'année, avec le QR code de l'adresse du site.
// Page ouverte à tous (même sans être connecté) : on peut l'imprimer depuis l'espace professeur.
import { h, vider } from '../dom.js';

const ADRESSE = 'atelier-paysage.github.io';
const ETAPES = [
  ['🔑', 'Me connecter', ['J’ouvre le site : ' + ADRESSE + ' (ou je scanne le QR code).', 'Je tape mon code élève, puis mon mot de passe (sur ma carte).', 'Avec la carte « connexion directe », je scanne simplement son QR code.', 'Je peux changer mon mot de passe : je touche mon code en haut de l’écran.']],
  ['🏡', 'Le village', ['Chaque bâtiment est un module : l’entreprise (MP1), l’atelier mécanique (MP2), le chantier (MP3), le hangar (MP4), la serre (végétaux).', 'Le terrain de pétanque : les jeux pour réviser à plusieurs.', 'Le secrétariat : les documents (règlement, stages…). ⛈️ Une tempête = un document demandé.']],
  ['📖', 'Faire un cours', ['J’ouvre le cours dans son bâtiment.', 'Je choisis ma version : Standard, Complété, Simplifié ou Imagé. 🔊 lit le texte à voix haute.', 'À la fin de chaque partie, je réponds au petit contrôle : la suite se débloque.', 'Ensuite : les exercices, puis le mode évaluation pour m’entraîner.']],
  ['🍃', 'Gagner des feuilles', ['Lire une partie, réussir un exercice, rendre une évaluation, jouer à deux : je gagne des feuilles 🍃.', 'Avec mes feuilles, je plante ma forêt : arbres, fleurs, allées, décor.', 'Si je suis en retard sur un exercice, ma forêt jaunit : je rattrape et elle reverdit.']],
  ['🗃️', 'Réviser', ['Ma boîte à réviser : quelques cartes chaque jour, 5 minutes.', 'Ma progression : ce que je maîtrise, ce qui reste à travailler.', 'La boîte à outils : la plante du jour, le calendrier du jardin, et mon bilan de la semaine (il rapporte des feuilles 🍃).']],
  ['💬', 'Demander de l’aide', ['❓ Aide : l’explication de la page.', '💬 Commentaire : j’écris ou je dis à mon professeur ce qui ne marche pas, ou une idée.', 'Mon travail est gardé : sur un autre ordinateur, je me reconnecte et je le retrouve.']],
];

export async function afficher(main) {
  vider(main,
    h('a', { class: 'retour pas-imprime', href: '#/outils' }, '← La boîte à outils'),
    h('article', { class: 'guide-eleve' },
      h('header', { class: 'entete-guide' },
        h('div', {}, h('h1', {}, '🌿 Mon guide du site Atelier Paysage'), h('p', {}, 'Tout ce qu’il faut savoir pour bien utiliser le site.'), h('p', { class: 'adresse-guide' }, ADRESSE)),
        h('img', { src: 'images/qr-site.svg', alt: `QR code vers ${ADRESSE}`, class: 'qr-guide', width: 110, height: 110 })),
      h('div', { class: 'grille-guide' }, ETAPES.map(([icone, titre, lignes]) =>
        h('section', { class: 'carte etape-guide' }, h('h2', {}, `${icone} ${titre}`), h('ul', {}, lignes.map(l => h('li', {}, l))))))),
    h('div', { class: 'actions-exercice pas-imprime' }, h('button', { type: 'button', class: 'bouton principal', onclick: () => print() }, '🖨️ Imprimer le guide')));
}
