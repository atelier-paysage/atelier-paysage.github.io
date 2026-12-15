// MODE DÉMO (idée 218) — LE CONTENU DE LA VISITE : les étapes numérotées et l'explication de chaque élément observable.
// Pour modifier une étape : changer son texte ici (Anthony dit « étape 4, point 2 : … »).
//
// EXPLICATIONS : par page du site, la liste des éléments à expliquer. Chaque élément porte une pastille bleue
// numérotée sur la page ; un clic ouvre la bulle (lue à voix haute avec 🔊).
//   cible : 'sélecteur CSS' ou 'sélecteur CSS|texte contenu' (le premier élément visible qui correspond).
// ETAPES : la visite guidée, dans l'ordre. aller = l'adresse de la page ; avant = clics à faire en arrivant
// (ouvrir un panneau) ; intro = la bulle d'ouverture ; points = les éléments montrés un par un (leurs « id »).

export const ELEVE_NOM = 'Mésange curieuse';

export const ACCUEIL = {
  titre: 'Le site des élèves de l’Atelier Paysage',
  sousTitre: 'Démonstration · CAPa Jardinier paysagiste · lycée professionnel',
  textes: [
    'Vous allez parcourir le vrai site des élèves, comme le voit Mésange curieuse, une élève fictive. Toutes les données sont fictives et rien de ce que vous faites ne part sur Internet.',
    'Le site prolonge la classe : les cours du professeur, des exercices interactifs, des révisions, des jeux et les documents de la vie scolaire, dans un village où chaque bâtiment est un module du diplôme.',
    'Il a été pensé selon la conception universelle des apprentissages (CUA) : présenter le savoir de plusieurs façons, laisser l’élève agir et répondre de plusieurs façons, soutenir son engagement. L’accessibilité, la différenciation et l’autonomie sont présentes sur chaque page.',
  ],
  mots: ['CUA', 'Accessibilité', 'Différenciation', 'Autonomie', 'Compensation', 'Valorisation des réussites'],
};

export const EXPLICATIONS = {
  // ---------- Le village (accueil de l'élève) ----------
  '': [
    { id: 'titre', cible: '.titre-village', titre: 'Le village de l’atelier', texte: 'L’accueil de l’élève est un village vu en perspective. Les repères ne bougent jamais : même place, mêmes couleurs, mêmes icônes. Cette stabilité rassure les élèves qui ont besoin de prévisibilité, par exemple avec un trouble du spectre de l’autisme.' },
    { id: 'batiments', cible: '.lien-etiquette|MP4', titre: 'Un bâtiment par module', texte: 'Chaque bâtiment est un lieu du métier : l’entreprise (MP1), l’atelier mécanique (MP2), le chantier (MP3), le hangar (MP4), la serre des végétaux. Le savoir est rangé dans l’espace : l’élève sait où il va et pourquoi.' },
    { id: 'tempete', cible: '.alerte-tempete', titre: 'La tempête sur le village', texte: 'Le professeur a demandé de lire un document important : une tempête souffle sur le village de l’élève (pluie, ciel sombre) et un message lui dit où aller. Elle se calme dès que le document est lu. Une façon concrète, sans reproche, d’apprendre à gérer ses démarches.' },
    { id: 'alerte', cible: '.alerte-batiment', titre: 'Le point d’exclamation', texte: 'Un « ! » signale un bâtiment où quelque chose de nouveau attend l’élève : un cours, un exercice, un document. C’est un repère visuel simple, sans texte à lire.' },
    { id: 'feuilles', cible: '.compteur|🍃', titre: 'Les feuilles gagnées', texte: 'Chaque travail rapporte des feuilles : lire une partie de cours, réussir un exercice, rendre une évaluation, jouer une partie. L’effort devient visible et la réussite est valorisée, même partielle.' },
    { id: 'sante', cible: '.texte-sante', titre: 'La santé de la forêt', texte: 'Quand un exercice est en retard, la forêt jaunit doucement. C’est un rappel bienveillant, pas une punition : rattraper l’exercice la soigne. Rien de ce que l’élève a gagné ne lui est retiré.' },
    { id: 'vitrine', cible: 'a.vitrine-village', titre: 'La vitrine de badges', texte: 'Un accès direct aux badges de l’élève : il choisit ceux qu’il montre. Les badges récompensent la régularité et les progrès, pas seulement la note.' },
    { id: 'bilan', cible: '.lien-bilan', titre: 'Le bilan de la semaine', texte: 'Deux minutes chaque semaine : l’élève dit son humeur, ce qu’il a réussi et se fixe un objectif. C’est un temps de métacognition et d’auto-évaluation qui l’aide à devenir acteur de ses apprentissages.' },
    { id: 'barre', cible: 'nav.hud', titre: 'La barre du village', texte: 'Les mêmes boutons, toujours au même endroit, avec une icône et un mot : ma forêt, à faire, jouer, outils, bâtiments, ma progression, aide, commentaire. Les grandes cibles facilitent l’usage pour les élèves qui ont des difficultés de motricité fine.' },
    { id: 'afaire', cible: '.bouton-rond|À faire', titre: 'À faire', texte: 'La liste de ce qui attend l’élève : révisions du jour, exercices, documents. Elle l’aide à planifier son travail et à s’organiser seul : un pas vers l’autonomie.' },
    { id: 'aide', cible: '.bouton-rond|Aide', titre: 'L’aide', texte: 'Une visite guidée en bulles, lue à voix haute si besoin, explique chaque espace. Elle se relance quand l’élève veut : l’étayage est disponible sans dépendre de l’adulte.' },
    { id: 'commentaire', cible: '.bouton-rond|Commentaire', titre: 'Écrire au professeur', texte: 'L’élève peut écrire ou dicter un message au professeur (un problème, une idée). Le lien reste ouvert en dehors de la classe.' },
    { id: 'reglages', cible: '.boutons-affichage', titre: 'Les réglages d’affichage', texte: 'Mode calme (sans animations), mode nuit, taille et police du texte, aides à la lecture : chaque élève adapte l’écran à ses besoins. Ce sont des aménagements que l’on retrouve dans un PAP ou un PPS.' },
    { id: 'zoom', cible: '.commandes-vue', titre: 'Se déplacer dans le village', texte: 'Zoomer, dézoomer, revenir à sa forêt : l’élève explore à son rythme, à la souris ou au doigt sur un téléphone.' },
    // — Le panneau « Ma forêt » —
    { id: 'pepiniere', cible: '.panneau .onglets', titre: 'La pépinière', texte: 'Avec ses feuilles, l’élève plante des fleurs, des arbustes, des arbres, et décore sa forêt. Il apprend au passage les noms des végétaux du métier.' },
    { id: 'espece', cible: '.panneau .espece', titre: 'Un végétal à planter', texte: 'Chaque végétal a un prix en feuilles et une phrase qui le décrit. Les plus colorés se débloquent petit à petit, en travaillant : la motivation est entretenue dans la durée.' },
    // — Le panneau « À faire » —
    { id: 'afaire-liste', cible: '.panneau|À faire', titre: 'Ce qui attend l’élève', texte: 'Les révisions du jour et le travail demandé, au même endroit. Quand tout est fait, le site le dit : « Bravo ! ».' },
  ],

  // ---------- Un bâtiment (module) ----------
  'batiment': [
    { id: 'entete', cible: '.entete-batiment', titre: 'L’entrée du bâtiment', texte: 'Le module, son lieu, une phrase d’accroche qui donne le sens du métier. L’élève sait pourquoi il apprend ce qu’il apprend.' },
    { id: 'carte', cible: '.carte-cours', titre: 'Un cours', texte: 'Chaque cours du professeur a sa carte : le nombre de parties, les exercices, et une barre qui montre où l’élève en est. Il reprend là où il s’était arrêté.' },
    { id: 'nouveau', cible: '.pastille-cours', titre: '« Nouveau ! »', texte: 'Une étiquette signale ce qui vient d’arriver. L’élève repère seul le travail nouveau.' },
    { id: 'retour', cible: 'a.retour', titre: 'Retour au village', texte: 'Le chemin du retour est toujours en haut à gauche : on ne se perd pas.' },
  ],

  // ---------- Le secrétariat ----------
  'batiment/admin': [
    { id: 'entete', cible: '.entete-batiment', titre: 'Le secrétariat', texte: 'Les documents de la vie scolaire et des stages (PFMP) : règlement intérieur, calendrier des stages, convention, fiche de suivi. Ils sont lisibles avec les mêmes aides que les cours.' },
    { id: 'document', cible: '.ligne-document|Calendrier', titre: 'Un document à lire', texte: 'Quand le professeur demande de lire un document important, une tempête souffle sur le village de l’élève. Elle se calme dès que le document est ouvert, et le professeur voit qu’il est lu.' },
    { id: 'a-rendre', cible: '.document-a-rendre', titre: 'Un document à rendre', texte: 'La convention de stage signée : l’élève la prend en photo avec son téléphone, page par page, et la dépose ici. Elle arrive dans sa fiche, chez le professeur.' },
    { id: 'deposer', cible: '.zone-depot .bouton', titre: 'Déposer', texte: 'L’élève apprend à gérer seul ses démarches : c’est une préparation directe à la vie professionnelle et à la PFMP, et un lien avec les familles.' },
  ],

  // ---------- Un cours ----------
  'cours': [
    { id: 'titre', cible: '.g-entete-web', titre: 'Le cours du professeur', texte: 'Le cours en ligne reprend exactement le cours fait en classe : mêmes parties, mêmes pictogrammes, mêmes images. L’élève le retrouve sur ordinateur, tablette ou téléphone, en classe ou à la maison.' },
    { id: 'niveaux', cible: '.selecteur-niveau', titre: 'Quatre niveaux de lecture', texte: 'Standard, Complété (les mots à trouver sont déjà écrits), Simplifié (phrases courtes), Imagé (surtout des images). Le professeur propose un niveau à chaque élève ; l’élève peut en changer quand il veut. C’est de la différenciation sans stigmatisation : tout le monde a le même cours.' },
    { id: 'ecouter', cible: '.bouton-ecouter', titre: 'Écouter', texte: 'Le texte est lu à voix haute, et le mot lu est surligné. C’est une compensation pour les élèves dyslexiques ou en difficulté de lecture. Le professeur choisit qui y a accès.' },
    { id: 'mots', cible: '.mot-a-completer', titre: 'Les mots à trouver', texte: 'Les mots importants sont cachés : l’élève cherche d’abord la réponse, puis vérifie. C’est une récupération active en mémoire, plus efficace qu’une simple relecture.' },
    { id: 'verifier', cible: '.verifier-mots .bouton', titre: 'Vérifier mes mots', texte: 'La correction est immédiate. L’erreur devient un moment d’apprentissage : l’élève peut recommencer.' },
    { id: 'encadre', cible: '.enc', titre: 'Les encadrés du professeur', texte: 'Objectifs, sécurité, EPI, activité : les mêmes encadrés et pictogrammes qu’en classe. Les consignes sont explicites et toujours présentées de la même façon.' },
    { id: 'sommaire', cible: '.sommaire-anthony', titre: 'Le sommaire', texte: 'Le cours avance partie par partie. Une partie s’ouvre quand la précédente est comprise : le parcours est guidé et l’élève voit le chemin qui reste.' },
    { id: 'controle', cible: '.controle-partie', titre: 'Je vérifie que j’ai compris', texte: 'À la fin de chaque partie, un court exercice vérifie la compréhension avant d’aller plus loin. Le site l’a préparé à partir du cours ; le professeur l’a validé.' },
    { id: 'consigne', cible: '.bouton-consigne', titre: '« Je n’ai pas compris la consigne »', texte: 'La consigne est reformulée, plus simplement, en plusieurs niveaux si besoin. On évalue la notion, pas la capacité à lire la consigne.' },
    { id: 'verrou', cible: '.partie-verrouillee', titre: 'Une partie fermée', texte: 'Le cadenas montre ce qui vient ensuite. Il s’ouvre quand la partie précédente est réussie : l’élève progresse par étapes, sans être noyé.' },
    { id: 'reglages', cible: '.boutons-affichage', titre: 'Les réglages d’affichage', texte: 'Sur toutes les pages, à droite : la musique, le mode calme (sans animations), le mode nuit, la taille et la police du texte (Aa). Chaque élève adapte l’écran à ses besoins, sans demander à l’adulte : c’est l’accessibilité au quotidien. Regardez : Mésange agrandit le texte, puis passe en mode nuit.' },
    { id: 'aides-lecture', cible: '.bouton-affichage.lecture', titre: 'Les aides à la lecture', texte: 'Le livre 📖 ouvre les aides à la lecture : syllabes en couleur, un mot sur deux, les sons, lettres muettes en gris, b d p q en couleur, une ligne sur deux surlignée. Elles s’appliquent à tout le cours, et l’élève les garde d’une fois sur l’autre. C’est une compensation pour les élèves dyslexiques. Regardez l’exemple.' },
    { id: 'aide-cours', cible: '.bouton-aide-cours|Aide', titre: 'L’aide du cours', texte: 'Une visite en bulles explique la page de cours, à relancer quand on veut.' },
  ],

  // ---------- Le terrain de pétanque ----------
  'petanque': [
    { id: 'entete', cible: '.entete-batiment', titre: 'Le terrain de pétanque', texte: 'L’espace des jeux de révision. Toutes les questions viennent des cours. On peut jouer ensemble (en coopération), les uns contre les autres, ou seul pour s’entraîner.' },
    { id: 'jeux', cible: '.tuiles-jeux', titre: 'Tous les jeux', texte: 'Memory, duel de questions, le pendu du jardinier, Qui est-ce ? (machines, outils, végétaux), Horti’Jardi Poursuit, la haie avant l’orage… Chaque jeu fait travailler les mêmes notions sous une autre forme.' },
    { id: 'memory', cible: '.tuile-jeu|Memory', titre: 'Un jeu', texte: 'Chaque tuile dit en une phrase comment on joue. Sur le même ordinateur chacun son tour, ou chacun sur son téléphone.' },
    { id: 'revoir', cible: '.bloc-revoir', titre: 'Les questions ratées', texte: 'Les questions ratées en jeu reviennent ici, pour être revues : le jeu nourrit la révision.' },
    { id: 'tournoi', cible: '.modes', titre: 'Le tournoi du mois', texte: 'Un tournoi par mois, des points pour chaque partie. Les élèves apparaissent par leur pseudo, jamais par leur nom.' },
    { id: 'classement', cible: 'table.classement', titre: 'Le classement', texte: 'Le classement valorise la participation : jouer rapporte des points, même sans gagner.' },
  ],

  // ---------- La boîte à outils ----------
  'outils': [
    { id: 'grille', cible: '.grille-outils', titre: 'La boîte à outils', texte: 'La plante du jour, le calendrier du jardin, les calculs du métier, la sécurité, le bilan de la semaine : de petits rituels courts, pour réviser un peu chaque jour.' },
    { id: 'plante', cible: '.grille-outils .carte', titre: 'Un outil', texte: 'Chaque outil indique s’il est « à faire cette semaine ». L’élève sait ce qui est attendu de lui.' },
  ],

  // ---------- Ma progression ----------
  'progression': [
    { id: 'vitrine', cible: 'a.bouton|vitrine', titre: 'Ma vitrine de badges', texte: 'Un accès aux badges depuis la progression.' },
    { id: 'regle', cible: 'main p.doux', titre: 'Acquis, en cours', texte: 'La règle est écrite clairement : acquis à partir de 80 % de réussite, en cours à partir de 50 %. L’élève comprend comment il est évalué.' },
    { id: 'carte', cible: 'main section.carte', titre: 'Un cours, en chiffres', texte: 'Parties lues, exercices faits, réussite moyenne : l’élève voit lui-même ses progrès. C’est un outil d’auto-évaluation, partagé avec le professeur.' },
  ],

  // ---------- Les badges ----------
  'badges': [
    { id: 'vitrine', cible: '.vitrine-badges', titre: 'La vitrine', texte: 'L’élève choisit les trois badges qu’il montre à ses camarades.' },
    { id: 'resume', cible: '.resume-badges', titre: 'Treize badges', texte: 'Treize familles de badges : travailleur, lecteur, botaniste, joueur, régulier… Ils récompensent l’effort et la régularité, pas seulement les notes.' },
    { id: 'badge', cible: '.carte-badge', titre: 'Un badge', texte: 'Chaque badge monte du bronze au diamant, avec une jauge qui montre ce qui reste. Un badge gagné ne se perd jamais.' },
  ],

  // ---------- L'espace professeur (aperçu fictif, dans la démonstration) ----------
  'prof': [
    { id: 'tableau', cible: '.demo-prof table', titre: 'Le suivi de la classe', texte: 'Le professeur voit le travail réel de chaque élève : parties lues, exercices réussis, niveau de lecture choisi, documents rendus. Les élèves sont nommés par leur pseudo.' },
    { id: 'niveau', cible: '.demo-prof td|Imagé', titre: 'Le niveau de lecture', texte: 'Il voit quelles adaptations chaque élève utilise vraiment. Ces observables nourrissent les bilans, l’équipe de suivi (ESS) et le GEVA-Sco.' },
    { id: 'attente', cible: '.demo-prof td|attente', titre: 'Les documents en attente', texte: 'Les conventions et fiches de stage pas encore rendues : le suivi administratif de la PFMP au même endroit.' },
    { id: 'questions', cible: '.demo-prof .questions', titre: 'Les questions souvent ratées', texte: 'Le professeur repère les questions que beaucoup ratent, pour reprendre la notion en classe. C’est une évaluation formative au service de la régulation.' },
  ],

  // ---------- Ce que la démarche mobilise (référentiel) ----------
  'referentiel': [
    { id: 'cappei', cible: '.demo-referentiel .domaine', titre: 'Le référentiel CAPPEI', texte: 'Chaque partie du site illustre des compétences de l’enseignant spécialisé (BO n° 7 du 16 février 2017) : exercer dans un dispositif d’éducation inclusive, analyser les besoins éducatifs particuliers, construire des réponses adaptées.' },
  ],
};

// Les compétences de l'enseignant spécialisé (CAPPEI, BO n° 7 du 16/02/2017) illustrées par le site.
export const REFERENTIEL = [
  { domaine: '1. Exercer dans le contexte d’un dispositif d’éducation inclusive', items: [
    ['1.2', 'Concevoir des séquences avec d’autres enseignants, co-intervenir', 'les cours, l’espace professeur'],
    ['1.3', 'Œuvrer à l’accessibilité des apprentissages', 'niveaux de lecture, écoute, aides à la lecture, réglages'],
    ['1.5', 'Coordonner des actions avec la communauté éducative', 'le secrétariat, les documents de stage'],
  ] },
  { domaine: '2. Analyser les besoins éducatifs particuliers et construire des réponses', items: [
    ['2.1', 'Prendre en compte la diversité des élèves', 'quatre niveaux de lecture, la forêt, les badges'],
    ['2.2', 'Favoriser l’autonomie de l’élève', 'À faire, la boîte à réviser, le bilan de la semaine'],
    ['2.4', 'Adapter les supports et les modalités', 'les exercices, « Je n’ai pas compris la consigne »'],
    ['2.5', 'Concevoir des situations d’apprentissage accessibles', 'le village, les repères stables, le mode calme'],
    ['2.6', 'Évaluer de façon formative et positive', 'correction immédiate, progression, questions ratées'],
  ] },
  { domaine: '3. Personne ressource', items: [
    ['3.2', 'Mutualiser les ressources et les outils', 'un seul cours, en classe et en ligne'],
    ['3.8', 'Promouvoir une culture de l’inclusion', 'le site entier, accessible à tous les élèves'],
  ] },
];

// La visite guidée, étape par étape. Entre deux grandes parties, la souris ramène au village puis montre le chemin
// (les éléments { souris } sont joués tout seuls). La tempête n'arrive qu'à l'étape 3 ; ailleurs, le beau temps.
const COURS = '#/cours/a387-la-taille-des-arbres-et-des-arbustes';
export const MEMORY_CHAPITRE = 'a588-arbre-1-les-arbres-du-lycee';
const AIDES = [
  'reglages',
  { souris: '.bouton-affichage.texte', dire: 'Aa : mon affichage' },
  { souris: '.panneau-affichage [data-taille="3"]', dire: 'Un texte plus grand', pause: 1800 },
  { fermer: true, dire: 'Le cours, en plus grand', pause: 2200 },
  { souris: '.bouton-affichage.texte', dire: 'Aa : mon affichage' },
  { souris: '.panneau-affichage .reglage-defaut', dire: 'Retour à la taille de départ', pause: 900 },
  { fermer: true, pause: 300 },
  { souris: '.bouton-affichage.nuit', dire: 'Le mode nuit', pause: 2200 },
  { souris: '.bouton-affichage.nuit', dire: 'Retour au jour', pause: 900 },
  'aides-lecture',
  { souris: '.bouton-affichage.lecture', dire: '📖 Les aides à la lecture', pause: 1000 },
  { souris: '.panneau-lecture [data-lc="syl2"]', dire: 'Les syllabes en deux couleurs', pause: 900 },
  { fermer: true, dire: 'Le cours, syllabe par syllabe', pause: 2800 },
  { souris: '.bouton-affichage.lecture', dire: '📖 Les aides à la lecture', pause: 700 },
  { souris: '.panneau-lecture [data-lignes="jaune"]', dire: 'Une ligne sur deux surlignée', pause: 900 },
  { fermer: true, dire: 'Les deux aides ensemble', pause: 2800 },
  { souris: '.bouton-affichage.lecture', dire: '📖 Les aides à la lecture', pause: 700 },
  { souris: '.panneau-lecture .lecture-defaut', dire: 'Tout enlever', pause: 900 },
  { fermer: true, dire: 'Retour au texte de départ', pause: 1500 },
  { bulle: { titre: 'Activer, désactiver', texte: 'Un clic pour mettre une aide, un clic pour l’enlever : l’élève essaie, compare et garde ce qui l’aide vraiment. Personne d’autre ne voit ses réglages : pas de stigmatisation.' } },
];

// Une partie courte de Memory, en exemple : les choix de l'élève (rien n'est choisi d'avance), le mode « Ensemble »,
// la liste « Arbre 1 », 3 paires, Hérisson rusé qui rejoint Mésange sur le même écran, et les aides du jeu.
const b = (cible, titre, texte, place) => ({ bulle: { cible, titre, texte, place } });
const MEMORY = [
  { souris: '.tuile-jeu|Memory', dire: 'Mésange choisit le Memory' },
  b('.etape-action', 'Rien n’est choisi d’avance', 'Les réglages arrivent un par un, chacun avec son numéro et sa couleur. Aucune case n’est cochée à l’avance : l’élève décide lui-même comment il joue et ce qu’il révise. C’est lui qui organise sa révision.'),
  { souris: '.gros-choix|Créer une partie', dire: 'Créer une partie' },
  b('.etape-mode', 'Trois façons de jouer', 'Ensemble : toute l’équipe contre le jeu, sans classement (coopération). Les uns contre les autres : la partie compte pour le tournoi. Seul : un entraînement, pour battre son propre record. Chacun choisit la façon qui lui convient, sans pression.'),
  { souris: '.gros-choix|Ensemble', dire: 'Mésange choisit : Ensemble' },
  b('.etape-mode .titre-niveau', 'Un objectif d’équipe, à trois niveaux', 'Facile, Moyen ou Difficile : l’équipe choisit son défi (trouver toutes les paires en peu de coups). L’objectif est différencié et reste atteignable.'),
  { souris: '.gros-choix|Facile', dire: 'Objectif : Facile' },
  b('.etape-ou', 'Sur le même écran ou chacun le sien', 'On joue chacun son tour sur le même ordinateur, ou chacun sur son ordinateur avec un code de 4 lettres.'),
  { souris: '.gros-choix|Sur cet ordinateur', dire: 'Sur cet ordinateur' },
  { souris: '.gros-choix|Végétaux', dire: 'Le module : Végétaux' },
  { souris: '.liste-chapitres summary', dire: 'La liste des chapitres' },
  { souris: '.case-chapitre|Arbre 1', dire: 'Arbre 1 : les arbres du lycée', pause: 1200 },
  b('.etape-chapitres', 'Réviser le chapitre du cours', 'Les cartes viennent des cours du professeur : ici la liste « Arbre 1 », les arbres du lycée vus en classe. Le jeu révise exactement ce qui a été appris.'),
  b('.etape-paires', 'Combien de paires ?', 'De 1 jusqu’au maximum. Les étoiles montrent le conseil (8 à 10 paires), mais l’élève adapte la longueur de la partie à son temps et à sa fatigue. Pour l’exemple : 3 paires.'),
  { souris: '.nombre-paires|3', dire: '3 paires' },
  b('.etape-niveau', 'Le niveau des cartes', 'Trois niveaux de cartes : nom français + nom latin, nom français seul, nom latin seul. Sur un même écran, tout le monde joue en Facile ; chacun sur son ordinateur, chaque élève choisit le sien. Une même partie, des exigences différentes.'),
  { souris: '.bouton-lancer', dire: 'Qui joue ?' },
  b('.champ-adversaire', 'Chaque joueur prouve que c’est lui', 'Le camarade tape son code et son mot de passe. Ainsi, les feuilles et les badges gagnés vont au bon élève, même sur l’ordinateur d’un autre.'),
  { taper: '#adversaire', texte: 'TR4WZ9', dire: 'Hérisson tape son code' },
  { taper: '#adversaire-mdp', texte: 'herisson', dire: '… puis son mot de passe' },
  { souris: '.ligne-ajout .bouton|Ajouter', dire: 'Ajouter Hérisson rusé', pause: 1200 },
  { souris: '.qui-joue .bouton.principal', dire: 'Lancer la partie' },
  b('.liste-regles', 'Les règles, avant de jouer', 'Quelques phrases courtes, toujours au même endroit, à lire ensemble avant chaque partie.'),
  b('.objectif-coop', 'L’objectif de l’équipe', 'Rappelé en clair : l’équipe sait ce qu’elle doit réussir.'),
  b('.regles-jeu .bouton.secondaire', 'Écouter les règles', 'Les règles peuvent être lues à voix haute : l’élève qui lit difficilement joue comme les autres.'),
  { souris: '.regles-jeu .bouton.principal', dire: 'C’est parti !', pause: 2200 },
  b('.mem-annonce', 'À qui le tour ?', 'Avant chaque tour, en grand : le nom du joueur, dans sa couleur, et les scores. Chacun sait quand c’est à lui.'),
  { souris: '.mem-annonce .bouton.principal', dire: 'C’est parti !', pause: 900 },
  b('.mem-zones', 'Deux côtés, des repères', 'À gauche le nom de l’arbre (nom français et nom latin), à droite sa photo. On retourne une carte de chaque côté. Au dos, une lettre (A, B, C) ou un numéro (1, 2, 3) aide à retenir où sont les cartes : une aide pour la mémoire de travail.'),
  { memory: 'faux', dire: 'Mésange retourne une carte' },
  b('.mem-question', 'La paire est-elle juste ?', 'C’est l’élève qui juge : Oui ou Non. Il compare la photo et le nom, il s’auto-évalue. Dire « Non » ne coûte rien : on peut douter sans être pénalisé.', 'coin'),
  { souris: '.mem-question .bouton|Non', dire: 'Mésange : « Non »', pause: 1500 },
  b('.mem-annonce', 'Le tour passe', 'Au tour de Hérisson rusé : le cadre du jeu prend sa couleur, et une étiquette « À toi de jouer » sautille au-dessus des cartes.'),
  { souris: '.mem-annonce .bouton.principal', dire: 'C’est parti !', pause: 900 },
  { memory: 'juste', dire: 'Hérisson retourne une carte' },
  { souris: '.mem-question .bouton|Oui', dire: 'Hérisson : « Oui »', pause: 1500 },
  b('.mem-annonce', 'Paire juste : +3 points', 'Des confettis, les cartes restent visibles, et Hérisson rejoue. La réussite est tout de suite valorisée.'),
  { souris: '.mem-annonce .bouton.principal', dire: 'Continuer', pause: 900 },
  { memory: 'faux', dire: 'Hérisson retourne une carte' },
  { souris: '.mem-question .bouton|Oui', dire: 'Hérisson : « Oui »… mais elle est fausse', pause: 1500 },
  b('.mem-annonce', 'Une erreur : −1 point', 'Hérisson avait déjà 3 points, mais il s’est trompé en disant « Oui » : il perd 1 point et le tour passe. L’erreur a une conséquence légère, jamais une exclusion : il garde ses points et rejouera. Les cartes se referment, chacun peut retenir où elles sont : l’erreur aide aussi les autres.'),
  { souris: '.mem-annonce .bouton.principal', dire: 'C’est parti !', pause: 900 },
  { memory: 'juste', dire: 'Mésange retourne une carte' },
  { souris: '.mem-question .bouton|Oui', dire: 'Mésange : « Oui »', pause: 1500 },
  { souris: '.mem-annonce .bouton.principal', dire: 'Continuer', pause: 900 },
  { memory: 'juste', dire: 'La dernière paire' },
  { souris: '.mem-question .bouton|Oui', dire: 'Mésange : « Oui »', pause: 2500 },
  b('.resultat-partie', 'Le bilan de la partie', 'Toutes les paires sont trouvées : l’équipe voit si elle a atteint son objectif, et chaque joueur gagne des feuilles pour sa forêt. Rejouer, choisir un autre jeu ou revenir au village : l’élève décide de la suite.'),
];

export const ETAPES = [
  { titre: 'Le village', intro: 'Voici l’accueil de Mésange curieuse : son village. Chaque bâtiment est un module du diplôme ; au centre, sa forêt grandit avec son travail.',
    points: ['titre', 'batiments', 'alerte', 'feuilles', 'sante', 'vitrine', 'bilan', 'barre', 'afaire', 'aide', 'commentaire', 'zoom'] },
  { titre: 'La forêt et les feuilles', intro: 'Avec les feuilles gagnées en travaillant, l’élève plante et décore sa propre forêt : l’effort devient visible.',
    points: [{ souris: '.bouton-rond|Ma forêt', dire: 'Mésange ouvre sa forêt' }, 'pepiniere', 'espece'] },
  { titre: 'La tempête et le secrétariat', intro: 'Le professeur demande à Mésange de lire le calendrier des stages. Regardez le ciel du village…',
    points: [
      { tempete: true, pause: 900 },
      'tempete',
      { souris: '.alerte-tempete', dire: 'Mésange touche le message' },
      'entete', 'document',
      { souris: '.ligne-document|Calendrier', dire: 'Mésange ouvre le calendrier', pause: 1600 },
      { bulle: { cible: '.ligne-document|Calendrier', titre: 'Document lu : la tempête se calme', texte: 'Le document est ouvert : il est marqué « Lu » et le professeur le voit dans son suivi. Pas de reproche, pas de relance : l’élève a réglé la situation seul.' } },
      'a-rendre', 'deposer',
      { souris: 'a.retour', dire: 'Retour au village', sinon: '#/' },
      { bulle: { titre: 'Le beau temps est revenu ☀️', texte: 'Le village retrouve le soleil. La tempête rend visible une démarche à faire, et sa disparition valorise l’élève qui l’a faite.' } },
    ] },
  { titre: 'Un bâtiment : le hangar (MP4)', intro: 'En touchant un bâtiment, l’élève entre dans le module : ici le hangar, les travaux d’entretien du jardin.',
    points: [{ souris: '.lien-etiquette|MP4', dire: 'Mésange entre dans le hangar', sinon: '#/batiment/MP4' }, 'entete', 'carte', 'nouveau', 'retour'] },
  { titre: 'Un cours en ligne', retour: false, page: '#/batiment/MP4', intro: 'Le cours fait en classe, retrouvé en ligne, avec ses adaptations : niveaux de lecture, réglages, aides à la lecture, écoute, mots à trouver.',
    points: [{ souris: '.carte-cours|arbustes', dire: 'Mésange ouvre le cours', sinon: COURS }, 'titre', 'niveaux', ...AIDES, 'ecouter', 'encadre', 'mots', 'verifier', 'sommaire'] },
  { titre: 'Vérifier sa compréhension', retour: false, page: COURS, intro: 'À la fin de chaque partie, l’élève vérifie qu’il a compris avant d’avancer.', points: ['controle', 'consigne', 'verrou'] },
  { titre: 'Le terrain de pétanque : réviser en jouant', intro: 'Les jeux de révision, seul ou à plusieurs, avec un tournoi par mois.',
    points: [{ souris: '.lien-etiquette|Jeux', dire: 'Mésange va au terrain de pétanque', sinon: '#/petanque' }, 'entete', 'jeux', 'memory', 'revoir', 'tournoi', 'classement'] },
  { titre: 'Une partie de Memory', retour: false, recharger: true, page: '#/petanque', intro: 'Une partie courte en exemple : 3 paires de la liste « Arbre 1 », en équipe avec Hérisson rusé, sur le même écran. Regardez les choix de Mésange et les aides du jeu.', points: MEMORY },
  { titre: 'La boîte à outils', intro: 'Des rituels courts pour réviser un peu chaque jour.',
    points: [{ souris: '.bouton-rond|Outils', dire: 'Mésange ouvre la boîte à outils', sinon: '#/outils' }, 'grille', 'plante'] },
  { titre: 'Ma progression', intro: 'L’élève suit lui-même ses progrès, cours par cours.',
    points: [{ souris: '.bouton-rond|Ma progression', dire: 'Mésange regarde sa progression', sinon: '#/progression' }, 'regle', 'carte', 'vitrine'] },
  { titre: 'Les badges', intro: 'Des récompenses qui valorisent l’effort et la régularité.',
    points: [{ souris: 'a.vitrine-village', dire: 'Mésange ouvre sa vitrine de badges', sinon: '#/badges' }, 'vitrine', 'resume', 'badge'] },
  { titre: 'L’espace professeur (aperçu)', special: 'prof', intro: 'Ce que le professeur reçoit : un aperçu avec une classe fictive.', points: ['tableau', 'niveau', 'attente', 'questions'] },
  { titre: 'Ce que la démarche mobilise', special: 'referentiel', intro: 'Les compétences de l’enseignant spécialisé illustrées par le site.', points: ['cappei'] },
];
