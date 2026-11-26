// Le terrain de pétanque : l'espace de jeu en commun. On y révise ensemble (de 2 à 8 élèves) ou seul pour
// s'entraîner, avec 8 jeux : memory, duel, pendu, mot juste, course du jardinier, Qui est-ce ?, Horti’Jardi Poursuit et
// la haie avant l'orage. Trois façons de jouer (au choix des élèves) :
//   - ENSEMBLE (coopération, par défaut) : l'équipe contre le jeu, un objectif commun ; ne compte PAS au classement ;
//   - LES UNS CONTRE LES AUTRES : la partie fait bouger le classement du module (façon Elo, comparé deux à deux) ;
//   - SEUL : entraînement.
// (Les formations d'Anthony déconseillent la compétition comme seule façon de jouer : la coopération est proposée d'abord.)
//
// MAQUETTE : les élèves jouent sur le même écran, chacun son tour (les autres tapent leur code). Les parties sont
// notées dans le journal de ce navigateur. Pour jouer chacun sur son téléphone, il faudra un endroit commun en ligne
// (Firebase, offre gratuite) : prévu dans le plan du site, rien à changer dans ces jeux.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import * as J from '../jeu/regles.js';
import { dessinerBatiment } from '../jeu/batiments.js';
import { annoncer } from '../jeu/annonce.js';
import { categories, paquet, coursDuModule } from '../jeux/paquet.js';
import { classement, niveau, apresPartieMulti, pointsDe, DEPART } from '../jeux/elo.js';
import * as memory from '../jeux/memory.js';
import * as duel from '../jeux/duel.js';
import * as pendu from '../jeux/pendu.js';
import * as motJuste from '../jeux/mot-juste.js';
import * as course from '../jeux/course.js';
import * as quiEstCe from '../jeux/qui-est-ce.js';
import * as trivial from '../jeux/trivial.js';
import * as haie from '../jeux/haie.js';
import { lancerVisite, visiteSiPremiereFois } from '../visite.js';
import { lireTexte, arreterLecture, voixDisponible } from '../cours/voix.js';

const MAX_JOUEURS = 8;

// La visite guidée du terrain de pétanque (jeux en commun), bulle par bulle, avec lecture à voix haute possible.
const VISITE_JEUX = [
  { icone: '🎯', titre: 'Le terrain de pétanque', texte: 'Ici, tu révises en jouant : seul, ou jusqu’à 8 camarades.' },
  { icone: '📚', titre: 'Choisis le classement', cible: '.onglets-categories', texte: 'MP1, MP2, MP3, MP4 ou les végétaux : les questions viennent de ce module.' },
  { icone: '🃏', titre: 'Choisis ton jeu', cible: '.choix-jeux', texte: 'Memory, duel, pendu, mot juste, course du jardinier, Qui est-ce, Horti’Jardi Poursuit ou la haie avant l’orage.' },
  { icone: '🤝', titre: 'Ensemble, contre ou seul', cible: '.modes', texte: 'Ensemble : toute l’équipe contre le jeu, sans classement. Les uns contre les autres : la partie compte pour le classement. Seul : pour t’entraîner.' },
  { icone: '⌨️', titre: 'Les autres joueurs', cible: '.champ-adversaire', texte: 'Tape le code de chaque camarade, puis « Ajouter ». Jusqu’à 8 joueurs, chacun son tour sur le même écran.' },
  { icone: '▶️', titre: 'Lancer la partie', cible: '.deux-colonnes .bouton.principal', texte: 'Quand tout le monde est inscrit, lance la partie !' },
  { icone: '🏆', titre: 'Le classement', cible: '.classement', texte: 'Battre un joueur mieux classé rapporte beaucoup de points. Ta ligne est en couleur.' },
  { icone: '🍃', titre: 'Des feuilles pour ta forêt', texte: `Chaque partie en groupe rapporte ${J.FEUILLES_PAR_PARTIE} feuilles à chacun, ${J.PARTIES_PAR_JOUR} parties par jour au plus.` },
];

const JEUX = {
  memory: { nom: 'Memory', icone: '🃏', phrase: 'Retrouve les paires : un mot et sa définition, un nom et son nom latin.', module: memory,
    objectif: 'Ensemble : trouvez toutes les paires en peu de coups (2 fois et demie le nombre de paires au plus).',
    regles: ['Les cartes sont retournées, face cachée.', 'À ton tour, retourne 2 cartes : un mot et sa définition (ou un nom et son nom latin).', 'Si elles vont ensemble, tu gagnes la paire et tu rejoues. Sinon, elles se retournent et c’est au suivant.', 'Le joueur qui a le plus de paires à la fin gagne.'] },
  duel: { nom: 'Duel de questions', icone: '⚔️', phrase: 'Chacun son tour, une question. Le plus de bonnes réponses gagne.', module: duel,
    objectif: 'Ensemble : l’équipe doit réussir au moins 7 questions sur 10.',
    regles: ['Chacun son tour, une question s’affiche avec plusieurs réponses.', 'Lis bien la question, puis clique sur la bonne réponse.', 'Bonne réponse : 1 point. La bonne réponse s’affiche toujours, pour apprendre.', 'Le joueur qui a le plus de points à la fin gagne.'] },
  pendu: { nom: 'Le pendu du jardinier', icone: '🌳', phrase: 'Devine le mot caché, lettre par lettre, avant que l’arbre n’ait plus de feuilles.', module: pendu,
    objectif: 'Ensemble : trouvez au moins 2 mots sur 3.',
    regles: ['Un mot est caché. Un indice apparaît après 4 erreurs.', 'À ton tour, choisis une lettre. Bonne lettre : 1 point par lettre trouvée, et tu rejoues.', 'Mauvaise lettre : l’arbre perd des feuilles et c’est au suivant. Trouvez le mot avant que l’arbre n’ait plus de feuilles (8 erreurs).', 'Celui qui trouve la dernière lettre gagne 3 points de plus.'] },
  motjuste: { nom: 'Le mot juste', icone: '✏️', phrase: 'Lis la définition et écris le mot. Attention à l’orthographe !', module: motJuste,
    objectif: 'Ensemble : gagnez au moins 60 % des points possibles.',
    regles: ['Une définition s’affiche : écris le mot qui correspond.', 'Les accents et les majuscules ne comptent pas, mais l’orthographe oui.', 'Juste du premier coup : 2 points. Avec l’indice (la première lettre) : 1 point.', 'Chacun son tour. Le plus de points à la fin gagne.'] },
  course: { nom: 'La course du jardinier', icone: '🎲', phrase: 'Lance le dé, réponds juste et avance jusqu’au portail.', module: course,
    objectif: 'Ensemble : en moyenne, vos pions doivent dépasser la case 20 à la fin des 10 tours.',
    regles: ['Chaque joueur a un pion de couleur, au départ 🏡.', 'À ton tour, lance le dé puis réponds à la question. Bonne réponse : tu avances du nombre du dé. Mauvaise : tu restes sur place.', 'Case 🌱 : tu avances encore de 2. Case 🐌 : tu recules de 2.', 'Le premier au portail 🚪 gagne. Sinon, après 8 tours, le plus avancé gagne.'] },
  quiestce: { nom: 'Qui est-ce ?', icone: '🤔', phrase: 'Machines, outils ou végétaux : trouve la carte cachée en posant des questions.', module: quiEstCe,
    objectif: 'Ensemble : trouvez la carte en 6 questions au plus, sur 2 manches des 3.',
    regles: ['L’ordinateur cache une carte (une machine, un outil ou un végétal).', 'À ton tour, tape ta question (par exemple « Est-ce un arbre ? ») : l’ordinateur répond oui ou non. Besoin d’aide ? Ouvre 💡 Idées de questions.', 'Retourne toi-même les cartes qui ne correspondent plus. Quand tu penses savoir, propose une carte.', 'Trouvé avec peu de questions = beaucoup de points. Une mauvaise proposition fait passer le tour.'] },
  trivial: { nom: 'Horti’Jardi Poursuit', icone: '🧀', phrase: 'Le Trivial Poursuit du jardinier : gagne toutes les parts du camembert.', module: trivial,
    objectif: 'Ensemble : remplissez le camembert de l’équipe en 14 questions au plus.',
    regles: ['Lance le dé des thèmes : il choisit le thème de ta question.', 'Réponds à voix haute (le nombre de réponses attendues est indiqué), puis regarde la réponse.', 'Le groupe décide si c’était juste. Juste : tu gagnes la part du thème et tu rejoues.', 'Le premier qui a toutes les parts gagne.'] },
  haie: { nom: 'La haie avant l’orage', icone: '⛈️', phrase: 'Jeu d’équipe : plantez 10 arbustes avant que l’orage arrive.', module: haie, coopSeul: true,
    objectif: 'Ensemble : 10 arbustes dans la haie avant 5 erreurs.',
    regles: ['C’est un jeu d’équipe : vous gagnez ou vous perdez tous ensemble.', 'Chacun son tour répond à une question du cours.', 'Bonne réponse : un arbuste est planté dans la haie. Mauvaise réponse : l’orage avance.', 'Plantez les 10 arbustes avant que l’orage arrive (5 erreurs) !'] },
};

let memo = { categorie: 'RV', cours: '', jeu: 'memory', mode: 'coop', autres: [] };   // mode : coop | groupe | solo   // derniers choix (gardés pendant la visite)

export async function afficher(main) {
  const moi = D.codeConnecte();
  const cats = await categories();
  const tous = (await D.classe()).eleves;
  const codes = tous.map(e => e.code);
  const codesClassement = tous.filter(e => !e.invite).map(e => e.code);   // les comptes invités (coordinatrice…) jouent, sans être classés
  memo.autres = memo.autres.filter(c => codes.includes(c) && c !== moi);
  const dessin = dessinerBatiment('petanque', 0, 0);
  const illustration = h('div', { class: 'illustration-batiment', html: `<svg viewBox="-110 -${dessin.hauteur + 40} 220 ${dessin.hauteur + 120}" aria-hidden="true">${dessin.svg}</svg>` });

  async function accueil(erreur = '') {
    const cat = cats.find(c => c.id === memo.categorie) ?? cats[0];
    const coursCat = await coursDuModule(cat.id);
    if (!coursCat.some(c => c.id === memo.cours)) memo.cours = '';
    memo.coursTitre = coursCat.find(c => c.id === memo.cours)?.titre ?? '';
    const choixCours = h('select', { id: 'choix-cours', onchange: e => { memo.cours = e.target.value; memo.coursTitre = e.target.selectedOptions[0].textContent; } },
      h('option', { value: '' }, `Tout le module ${cat.id === 'RV' ? '(tous les végétaux)' : cat.id}`),
      coursCat.map(c => h('option', { value: c.id, selected: c.id === memo.cours }, c.titre)));
    const lignes = classement(cat.id, codesClassement);
    const champAdversaire = h('input', { type: 'text', id: 'adversaire', autocomplete: 'off', maxlength: 8, placeholder: 'Ex. TR4WZ9', 'aria-describedby': 'aide-adversaire' });
    const ajouter = async () => {
      const autre = String(champAdversaire.value).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!autre) return;
      if (autre === moi) return accueil('C’est ton propre code : ajoute un camarade.');
      if (!codes.includes(autre)) return accueil('Ce code n’existe pas dans la classe.');
      if (memo.autres.includes(autre)) return accueil('Ce joueur est déjà inscrit.');
      if (memo.autres.length >= MAX_JOUEURS - 1) return accueil(`${MAX_JOUEURS} joueurs au plus.`);
      memo.autres.push(autre); await accueil();
      document.getElementById('adversaire')?.focus();
    };
    champAdversaire.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ajouter(); } });

    const commencer = async () => {
      let joueurs = [moi];
      if (memo.mode === 'groupe' && JEUX[memo.jeu].coopSeul) return accueil('Ce jeu se joue en équipe : choisis « Ensemble » ou « Seul ».');
      if (memo.mode !== 'solo') {
        if (champAdversaire.value.trim()) { ajouter(); return; }
        if (!memo.autres.length && memo.mode === 'groupe') return accueil('Ajoute au moins un camarade (son code), ou choisis « Seul ».');
        joueurs = [moi, ...memo.autres];
      }
      explication(cat, joueurs);
    };

    vider(main,
      h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
      h('button', { type: 'button', class: 'bouton-aide-cours', onclick: () => lancerVisite('jeux', moi, VISITE_JEUX) }, '❓ Aide'),
      h('header', { class: ['entete-batiment', 'style-petanque'] }, illustration,
        h('div', {}, h('p', { class: 'module' }, 'Jeux · Le terrain de pétanque'), h('h1', {}, 'Réviser ensemble'),
          h('p', {}, 'Défie tes camarades (jusqu’à 8), gagne des points dans le classement du module et des feuilles pour ta forêt.'))),
      h('nav', { class: 'onglets-categories', 'aria-label': 'Classements' }, cats.map(c => h('button', { type: 'button', class: ['onglet', c.id === cat.id && 'actif'], 'aria-pressed': c.id === cat.id ? 'true' : 'false', onclick: () => { memo.categorie = c.id; accueil(); } }, c.id === 'RV' ? `${c.icone} Reconnaissance des végétaux` : `${c.icone} ${c.id}`))),
      h('div', { class: 'deux-colonnes' },
        h('section', { class: 'carte' },
          h('h2', {}, `Jouer · ${cat.nom}`),
          h('div', { class: 'choix-cours' }, h('label', { for: 'choix-cours' }, '📖 Réviser :'), choixCours),
          h('div', { class: 'choix-jeux' }, Object.entries(JEUX).map(([cle, j]) => h('button', { type: 'button', class: ['choix-jeu', memo.jeu === cle && 'actif'], 'aria-pressed': memo.jeu === cle ? 'true' : 'false', onclick: () => { memo.jeu = cle; accueil(); } },
            h('span', { class: 'icone' }, j.icone), h('strong', {}, j.nom), h('span', { class: 'doux petit' }, j.phrase), j.coopSeul ? h('span', { class: 'etiquette-coop' }, '🤝 jeu d’équipe') : null))),
          h('div', { class: 'modes', role: 'radiogroup', 'aria-label': 'Comment jouer ?' },
            h('button', { type: 'button', role: 'radio', 'aria-checked': memo.mode === 'coop' ? 'true' : 'false', class: ['onglet', memo.mode === 'coop' && 'actif'], onclick: () => { memo.mode = 'coop'; accueil(); } }, '🤝 Ensemble (équipe, sans classement)'),
            h('button', { type: 'button', role: 'radio', 'aria-checked': memo.mode === 'groupe' ? 'true' : 'false', class: ['onglet', memo.mode === 'groupe' && 'actif'], onclick: () => { memo.mode = 'groupe'; accueil(); } }, '👥 Les uns contre les autres (classement)'),
            h('button', { type: 'button', role: 'radio', 'aria-checked': memo.mode === 'solo' ? 'true' : 'false', class: ['onglet', memo.mode === 'solo' && 'actif'], onclick: () => { memo.mode = 'solo'; accueil(); } }, '🙋 Seul (entraînement)')),
          memo.mode !== 'solo' ? h('div', { class: 'champ-adversaire' },
            h('label', { for: 'adversaire' }, 'Code d’un camarade'),
            h('div', { class: 'ligne-ajout' }, champAdversaire, h('button', { type: 'button', class: 'bouton secondaire', onclick: ajouter, disabled: memo.autres.length >= MAX_JOUEURS - 1 }, '+ Ajouter')),
            h('ul', { class: 'liste-joueurs', 'aria-label': 'Les joueurs' },
              h('li', { class: 'moi' }, `${moi} (toi)`),
              memo.autres.map(c => h('li', {}, c, h('button', { type: 'button', class: 'retirer-joueur', 'aria-label': `Retirer ${c}`, onclick: () => { memo.autres = memo.autres.filter(x => x !== c); accueil(); } }, '✕')))),
            h('span', { id: 'aide-adversaire', class: 'doux petit' }, `${memo.autres.length + 1} joueur${memo.autres.length ? 's' : ''} sur ${MAX_JOUEURS} · vous jouez sur le même écran, chacun son tour.${memo.mode === 'coop' ? ' En équipe, on peut aussi jouer seul contre le jeu.' : ''}`)) : null,
          erreur ? h('p', { class: 'erreur', role: 'alert' }, erreur) : null,
          h('button', { type: 'button', class: 'bouton principal large', onclick: commencer }, `${JEUX[memo.jeu].icone} Lancer la partie`)),
        h('section', { class: 'carte' },
          h('h2', {}, `Classement ${cat.id}`),
          h('table', { class: 'classement' },
            h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Élève'), h('th', {}, 'Points'), h('th', {}, 'Niveau'), h('th', { title: 'Victoires – égalités – défaites' }, 'V-N-D'))),
            h('tbody', {}, lignes.map((l, i) => {
              const nv = niveau(l.points);
              return h('tr', { class: l.code === moi ? 'moi' : null },
                h('td', {}, i === 0 && l.parties ? '🥇' : i === 1 && l.parties ? '🥈' : i === 2 && l.parties ? '🥉' : i + 1),
                h('td', { class: 'code' }, l.code === moi ? `${l.code} (toi)` : l.code),
                h('td', { class: 'points' }, l.points),
                h('td', {}, `${nv.icone} ${nv.nom}`),
                h('td', { class: 'doux' }, `${l.victoires}-${l.egalites}-${l.defaites}`));
            }))),
          h('details', { class: 'petit' }, h('summary', {}, 'Comment marchent les points ?'),
            h('p', {}, `Tout le monde commence à ${DEPART} points. À la fin d'une partie, chaque joueur est comparé à chacun des autres : battre un joueur mieux classé rapporte beaucoup de points, battre un joueur moins bien classé en rapporte peu. C'est le système « Elo » des échecs.`),
            h('p', {}, `Chaque partie en groupe rapporte aussi +${J.FEUILLES_PAR_PARTIE} 🍃 à chacun pour sa forêt (${J.PARTIES_PAR_JOUR} parties par jour au plus).`)))));
    visiteSiPremiereFois('jeux', moi, VISITE_JEUX);
  }

  // Le petit temps d'explication avant chaque partie : les règles en 4 phrases, à lire (ou écouter) ensemble.
  function explication(cat, joueurs) {
    const jeu = JEUX[memo.jeu];
    const texteOral = `${jeu.nom}. ${jeu.regles.join(' ')}`;
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => { arreterLecture(); accueil(); } }, '← Retour'),
      h('section', { class: 'carte regles-jeu' },
        h('p', { class: 'icone-regles', 'aria-hidden': 'true' }, jeu.icone),
        h('h1', {}, `Comment on joue ? · ${jeu.nom}`),
        h('ol', { class: 'liste-regles' }, jeu.regles.map(r => h('li', {}, r))),
        memo.mode === 'coop' && jeu.objectif ? h('p', { class: 'objectif-coop' }, `🤝 ${jeu.objectif} La partie ne compte pas pour le classement.`) : null,
        h('p', { class: 'doux' }, joueurs.length > 1
          ? `${joueurs.length} joueurs : ${joueurs.join(', ')}. Vous jouez sur le même écran, chacun son tour — passez-vous la souris ou la tablette.`
          : memo.mode === 'coop' ? 'Tu joues seul contre le jeu : atteins l’objectif !' : 'Tu joues seul : c’est un entraînement, il ne compte pas pour le classement.'),
        h('div', { class: 'actions-village' },
          voixDisponible() ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => lireTexte(texteOral) }, '🔊 Écouter les règles') : null,
          h('button', { type: 'button', class: 'bouton principal', onclick: async () => { arreterLecture(); partie(cat, joueurs, await paquet(cat.id, memo.cours || null)); } }, '▶️ C’est parti !'))));
    main.querySelector('.regles-jeu .principal')?.focus();
  }

  function partie(cat, joueurs, cartes) {
    const zone = h('div', { class: 'zone-jeu' });
    const jeu = JEUX[memo.jeu];
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => accueil() }, '← Quitter la partie'),
      h('h1', {}, `${jeu.icone} ${jeu.nom} · ${memo.cours ? memo.coursTitre : cat.nom}`),
      zone);
    const coop = memo.mode === 'coop';
    if (memo.jeu === 'memory' && cartes.paires.length < 3) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de cartes dans ce classement.')); return; }
    // Plus il y a de joueurs, plus il y a de paires au memory, et moins de questions chacun au duel (la partie reste courte).
    const options = memo.jeu === 'memory' ? { nbPaires: joueurs.length > 4 ? 10 : joueurs.length > 2 ? 8 : 6 } : memo.jeu === 'duel' ? { parJoueur: joueurs.length > 4 ? 3 : joueurs.length > 2 ? 4 : 5 } : {};
    const contexte = { paires: Math.min(options.nbPaires ?? 0, cartes.paires.length), questions: (options.parJoueur ?? 5) * joueurs.length };
    jeu.module.jouer(zone, { paquet: cartes, joueurs, ...options, coop, categorie: cat.id, fin: (scores, infos = {}) => (coop ? resultatCoop(cat, joueurs, scores, infos, contexte) : resultat(cat, joueurs, scores, infos)) });
  }

  // L'objectif d'équipe est-il atteint ? (les nouveaux jeux le disent eux-mêmes : infos.gagne)
  function objectifAtteint(scores, infos, ctx) {
    if (typeof infos.gagne === 'boolean') return infos.gagne;
    const total = scores.reduce((a, b) => a + b, 0);
    switch (memo.jeu) {
      case 'memory': return infos.coups <= Math.ceil(ctx.paires * 2.5);
      case 'duel': return total >= 0.7 * ctx.questions;
      case 'pendu': return infos.trouves >= Math.ceil((infos.total ?? 1) * 2 / 3);
      case 'motjuste': return total >= 0.6 * (infos.max ?? 1);
      case 'course': return total / scores.length >= 20;
      default: return false;
    }
  }
  // Le résultat d'une partie en équipe : gagné ou perdu ENSEMBLE, sans classement ni erreur montrée du doigt.
  function resultatCoop(cat, joueurs, scores, infos, ctx) {
    const gagne = objectifAtteint(scores, infos, ctx);
    const avant = J.feuillesGagnees(moi);
    D.noterAction({ type: 'partie-coop', jeu: memo.jeu, categorie: cat.id, joueurs, gagne, score: scores.reduce((a, b) => a + b, 0) });
    const gain = J.feuillesGagnees(moi) - avant;
    if (gain > 0) setTimeout(() => annoncer(`+${gain} 🍃 pour ta forêt !`), 400);
    vider(main, h('section', { class: ['carte', 'resultat-partie', 'resultat-coop', gagne ? 'gagne' : 'perdu'] },
      h('p', { class: 'icone-regles', 'aria-hidden': 'true' }, gagne ? '🏆' : '🌱'),
      h('h2', {}, gagne ? (joueurs.length > 1 ? 'Bravo l’équipe : objectif atteint !' : 'Bravo : objectif atteint !') : 'Pas cette fois… mais on y était presque !'),
      h('p', {}, JEUX[memo.jeu].objectif ?? ''),
      infos.detail ? h('p', { class: 'score-final' }, infos.detail) : null,
      joueurs.length > 1 ? h('p', { class: 'doux' }, `Merci à ${joueurs.join(', ')} : vous avez joué ensemble. ${gagne ? 'Chacun gagne des feuilles pour sa forêt.' : 'On réessaie ? Chaque partie fait progresser.'}`) : null,
      h('p', { class: 'doux petit' }, 'Partie en équipe : elle ne compte pas pour le classement.'),
      h('div', { class: 'actions-village' },
        h('button', { type: 'button', class: 'bouton principal', onclick: async () => partie(cat, joueurs, await paquet(cat.id, memo.cours || null)) }, '🔁 Rejouer'),
        h('button', { type: 'button', class: 'bouton secondaire', onclick: () => accueil() }, 'Choisir un autre jeu'),
        h('a', { class: 'bouton secondaire', href: '#/' }, 'Retour au village'))));
  }

  function resultat(cat, joueurs, scores, infos) {
    let bilan;
    if (joueurs.length >= 2) {
      const avantPts = joueurs.map(c => pointsDe(cat.id, c, codes));
      const deltas = apresPartieMulti(avantPts, scores);
      const avant = J.feuillesGagnees(moi);
      D.noterAction({ type: 'partie', jeu: memo.jeu, categorie: cat.id, joueurs, scores });
      const gain = J.feuillesGagnees(moi) - avant;
      if (gain > 0) setTimeout(() => annoncer(`+${gain} 🍃 pour ta forêt !`), 400);
      const ordre = joueurs.map((j, i) => i).sort((a, b) => scores[b] - scores[a]);
      const max = scores[ordre[0]], premiers = ordre.filter(i => scores[i] === max);
      const titre = premiers.length > 1 ? `Égalité en tête : ${premiers.map(i => joueurs[i]).join(', ')} !` : `${joueurs[premiers[0]]} gagne ! 🏆`;
      const medaille = r => ['🥇', '🥈', '🥉'][r] ?? `${r + 1}.`;
      bilan = [h('h2', {}, titre),
        h('table', { class: 'classement resultat-groupe' },
          h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Joueur'), h('th', {}, memo.jeu === 'course' ? 'Case' : 'Score'), h('th', {}, 'Points'))),
          h('tbody', {}, ordre.map(i => h('tr', { class: joueurs[i] === moi ? 'moi' : null },
            h('td', {}, medaille(scores.filter(s => s > scores[i]).length)),   // ex æquo = même rang
            h('td', { class: 'code' }, joueurs[i]), h('td', {}, scores[i]),
            h('td', {}, `${avantPts[i]} → ${avantPts[i] + deltas[i]} (${deltas[i] >= 0 ? '+' : ''}${deltas[i]})`)))))];
    } else {
      D.noterAction({ type: 'entrainement', jeu: memo.jeu, categorie: cat.id, score: scores[0], coups: infos.coups ?? null });
      const texte = memo.jeu === 'memory' ? `Toutes les paires en ${infos.coups} coups` : memo.jeu === 'course' ? `Arrivé à la case ${scores[0]}` : `${scores[0]} point${scores[0] > 1 ? 's' : ''}`;
      bilan = [h('h2', {}, 'Bravo, entraînement terminé !'), h('p', { class: 'score-final' }, texte),
        h('p', { class: 'doux' }, 'L\'entraînement ne compte pas pour le classement : défie tes camarades pour gagner des points.')];
    }
    vider(main, h('section', { class: 'carte resultat-partie' }, bilan,
      h('div', { class: 'actions-village' },
        h('button', { type: 'button', class: 'bouton principal', onclick: async () => partie(cat, joueurs, await paquet(cat.id, memo.cours || null)) }, '🔁 Rejouer'),
        h('button', { type: 'button', class: 'bouton secondaire', onclick: () => accueil() }, 'Voir le classement'),
        h('a', { class: 'bouton secondaire', href: '#/' }, 'Retour au village'))));
  }

  accueil();
}
