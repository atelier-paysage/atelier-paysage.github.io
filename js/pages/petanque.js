// Le terrain de pétanque : l'espace de jeu en commun. On y révise ensemble (de 2 à 8 élèves) ou seul pour
// s'entraîner, avec 8 jeux (liste dans jeux/liste-jeux.js). Trois façons de jouer (au choix des élèves) :
//   - ENSEMBLE (coopération, par défaut) : l'équipe contre le jeu, un objectif commun ; ne compte PAS au classement ;
//   - LES UNS CONTRE LES AUTRES : la partie fait bouger le classement du module (façon Elo, comparé deux à deux) ;
//   - SEUL : entraînement.
// Et deux endroits (27/11/2026) : SUR CET ORDINATEUR (chaque coéquipier entre son code ET son mot de passe) ou
// CHACUN SUR SON ORDINATEUR (une partie en ligne de 4 lettres, par Firebase : voir jeux/salon.js).
// La partie est rangée dans l'espace de CHAQUE joueur : badges, feuilles et progression pour tous.
// Les questions viennent seulement des cours cochés (l'option « tout le module », trop difficile, est retirée).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import * as J from '../jeu/regles.js';
import { dessinerBatiment } from '../jeu/batiments.js';
import { annoncer } from '../jeu/annonce.js';
import { categories, paquetDeChapitres } from '../jeux/paquet.js';
import { classement, niveau, apresPartieMulti, pointsDe, DEPART } from '../jeux/elo.js';
import { JEUX } from '../jeux/liste-jeux.js';
import { creerTable } from '../jeux/table.js';
import * as salon from '../jeux/salon.js';
import { lancerVisite, visiteSiPremiereFois } from '../visite.js';
import { lireTexte, arreterLecture, voixDisponible } from '../cours/voix.js';

const MAX_JOUEURS = 8;

const VISITE_JEUX = [
  { icone: '🎯', titre: 'Le terrain de pétanque', texte: 'Ici, tu révises en jouant : seul, ou jusqu’à 8 camarades.' },
  { icone: '📚', titre: 'Choisis le module', cible: '.onglets-categories', texte: 'MP1, MP2, MP3, MP4 ou les végétaux.' },
  { icone: '📖', titre: 'Coche tes chapitres', cible: '.choix-chapitres', texte: 'Les questions viennent seulement des chapitres cochés.' },
  { icone: '🃏', titre: 'Choisis ton jeu', cible: '.choix-jeux', texte: 'Memory, duel, pendu, mot juste, course du jardinier, Qui est-ce, Horti’Jardi Poursuit ou la haie avant l’orage.' },
  { icone: '🤝', titre: 'Ensemble, contre ou seul', cible: '.modes', texte: 'Ensemble : toute l’équipe contre le jeu, sans classement. Les uns contre les autres : la partie compte pour le classement. Seul : pour t’entraîner.' },
  { icone: '💻', titre: 'Où jouez-vous ?', cible: '.ou-jouer', texte: 'Sur cet ordinateur : chaque camarade tape son code et son mot de passe. Chacun sur son ordinateur : l’un crée la partie, les autres la rejoignent avec ses 4 lettres.' },
  { icone: '🏆', titre: 'Le classement', cible: '.classement', texte: 'Battre un joueur mieux classé rapporte beaucoup de points. Ta ligne est en couleur.' },
  { icone: '🍃', titre: 'Des feuilles pour ta forêt', texte: `Chaque partie en groupe rapporte ${J.FEUILLES_PAR_PARTIE} feuilles à chacun, ${J.PARTIES_PAR_JOUR} parties par jour au plus — même si tu as joué sur l’ordinateur d’un camarade.` },
];

// Derniers choix (gardés pendant la visite). ou : ici | enligne.
let memo = { categorie: 'RV', chapitres: [], jeu: 'memory', mode: 'coop', ou: 'ici', autres: [] };

export async function afficher(main, params = []) {
  const moi = D.codeConnecte();
  const cats = await categories();
  const tous = (await D.classe()).eleves;
  const codes = tous.map(e => e.code);
  const codesClassement = tous.filter(e => !e.invite).map(e => e.code);   // les comptes invités (AESH, coordinatrice…) jouent, sans être classés
  const coursSite = await D.tousLesCours();
  memo.autres = memo.autres.filter(c => codes.includes(c) && c !== moi);
  const dessin = dessinerBatiment('petanque', 0, 0);
  const illustration = h('div', { class: 'illustration-batiment', html: `<svg viewBox="-110 -${dessin.hauteur + 40} 220 ${dessin.hauteur + 120}" aria-hidden="true">${dessin.svg}</svg>` });
  const enLigneOk = await import('../en-commun.js').then(m => m.enLignePossible()).catch(() => false);

  // Les chapitres proposés : les cours ouverts du module (Horti’Jardi Poursuit : tous les cours du site + les thèmes
  // des cartes papier d'Anthony).
  async function chapitresProposes(cat) {
    const jeu = JEUX[memo.jeu];
    if (jeu.chapitres) {
      const { themes } = await D.lireJSON('trivial.json').catch(() => ({ themes: [] }));
      return [...coursSite.filter(c => c.mp).map(c => ({ id: c.id, titre: c.titreCourt ?? c.titre, groupe: c.mp })),
        ...themes.map(t => ({ id: `theme:${t.id}`, titre: t.nom, groupe: 'Cartes du professeur' }))];
    }
    return coursSite.filter(c => c.mp === cat.id).map(c => ({ id: c.id, titre: c.titreCourt ?? c.titre, groupe: cat.id }));
  }

  async function accueil(erreur = '') {
    const cat = cats.find(c => c.id === memo.categorie) ?? cats[0];
    const jeu = JEUX[memo.jeu];
    if (jeu.coopSeul && memo.mode === 'groupe') memo.mode = 'coop';
    if (jeu.sansCoop && memo.mode === 'coop') memo.mode = 'groupe';
    if (!jeu.ici && memo.mode !== 'solo') memo.ou = 'enligne';
    if (!jeu.enLigne) memo.ou = 'ici';
    const proposes = await chapitresProposes(cat);
    memo.chapitres = memo.chapitres.filter(id => proposes.some(p => p.id === id));
    if (!memo.chapitres.length && proposes.length && !jeu.chapitres) memo.chapitres = [proposes[0].id];
    const lignes = classement(cat.id, codesClassement);

    // ——— Les chapitres (cases à cocher) ———
    const [mini, maxi] = jeu.chapitres ?? [1, 99];
    const cocher = (id, oui) => { memo.chapitres = oui ? [...new Set([...memo.chapitres, id])] : memo.chapitres.filter(x => x !== id); accueil(); };
    const groupes = [...new Set(proposes.map(p => p.groupe))];
    const blocChapitres = jeu.sansChapitre ? null : h('fieldset', { class: 'choix-chapitres' },
      h('legend', {}, jeu.chapitres ? `📖 Coche de ${mini} à ${maxi} chapitres (${memo.chapitres.length} choisi${memo.chapitres.length > 1 ? 's' : ''})` : '📖 Réviser les chapitres :'),
      proposes.length ? groupes.map(g => h('div', { class: 'groupe-chapitres' },
        groupes.length > 1 ? h('p', { class: 'doux petit' }, g) : null,
        proposes.filter(p => p.groupe === g).map(p => h('label', { class: 'case-chapitre' },
          h('input', { type: 'checkbox', checked: memo.chapitres.includes(p.id), disabled: !memo.chapitres.includes(p.id) && memo.chapitres.length >= maxi, onchange: e => cocher(p.id, e.target.checked) }),
          ` ${p.titre}`)))) : h('p', { class: 'doux' }, 'Pas encore de cours ouvert dans ce module : choisis un autre module.'));

    // ——— Les joueurs sur cet ordinateur : code + mot de passe ———
    const champCode = h('input', { type: 'text', id: 'adversaire', autocomplete: 'off', maxlength: 8, placeholder: 'Code', 'aria-label': 'Code du camarade' });
    const champMdp = h('input', { type: 'password', id: 'adversaire-mdp', autocomplete: 'off', maxlength: 12, placeholder: 'Mot de passe', 'aria-label': 'Mot de passe du camarade' });
    const ajouter = async () => {
      const autre = String(champCode.value).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!autre) return;
      if (autre === moi) return accueil('C’est ton propre code : ajoute un camarade.');
      if (memo.autres.includes(autre)) return accueil('Ce joueur est déjà inscrit.');
      if (memo.autres.length >= MAX_JOUEURS - 1) return accueil(`${MAX_JOUEURS} joueurs au plus.`);
      const r = await D.verifierMotDePasse(autre, champMdp.value);
      if (r.erreur === 'code') return accueil('Ce code n’existe pas dans la classe.');
      if (r.erreur) return accueil(`Le mot de passe de ${autre} n’est pas le bon.`);
      const commun = await import('../en-commun.js');
      commun.ajouterCoequipier(autre, await commun.cleEspace(autre, champMdp.value));
      memo.autres.push(autre); await accueil();
      document.getElementById('adversaire')?.focus();
    };
    for (const c of [champCode, champMdp]) c.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ajouter(); } });

    const verifierChoix = () => {
      if (!jeu.sansChapitre && memo.chapitres.length < mini) return jeu.chapitres ? `Coche au moins ${mini} chapitres.` : 'Coche au moins un chapitre.';
      if (memo.mode === 'groupe' && jeu.coopSeul) return 'Ce jeu se joue en équipe : choisis « Ensemble » ou « Seul ».';
      return '';
    };
    const commencerIci = async () => {
      const e = verifierChoix(); if (e) return accueil(e);
      let joueurs = [moi];
      if (memo.mode !== 'solo') {
        if (champCode.value.trim()) { await ajouter(); return; }
        if (!memo.autres.length && memo.mode === 'groupe') return accueil('Ajoute au moins un camarade (son code et son mot de passe), ou choisis « Seul ».');
        joueurs = [moi, ...memo.autres];
      }
      explication(cat, joueurs, null);
    };
    const creerEnLigne = async () => {
      const e = verifierChoix(); if (e) return accueil(e);
      const reglages = await reglagesPartie(cat);
      salon.creer(main, { ...reglages, hote: moi, joueurs: [moi] }, { moi, deux: !!jeu.deux, lancer: s => explicationEnLigne(s), retour: () => accueil() })
        .catch(err => accueil(err.message));
    };
    const champSalon = h('input', { type: 'text', class: 'champ-salon', maxlength: 4, autocomplete: 'off', placeholder: 'K7QM', 'aria-label': 'Les 4 lettres de la partie' });
    const rejoindre = () => salon.rejoindre(main, String(champSalon.value).toUpperCase().trim(), { moi, lancer: s => explicationEnLigne(s), retour: () => accueil() })
      .catch(err => accueil(err.message));
    champSalon.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); rejoindre(); } });

    const bouton = (actif, texte, onclick, desactive = false, titre = '') => h('button', { type: 'button', role: 'radio', 'aria-checked': actif ? 'true' : 'false', class: ['onglet', actif && 'actif'], disabled: desactive, title: titre, onclick }, texte);
    const ici = memo.ou === 'ici' || memo.mode === 'solo';

    vider(main,
      h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
      h('button', { type: 'button', class: 'bouton-aide-cours', onclick: () => lancerVisite('jeux', moi, VISITE_JEUX) }, '❓ Aide'),
      h('header', { class: ['entete-batiment', 'style-petanque'] }, illustration,
        h('div', {}, h('p', { class: 'module' }, 'Jeux · Le terrain de pétanque'), h('h1', {}, 'Réviser ensemble'),
          h('p', {}, 'Défie tes camarades (jusqu’à 8), gagne des points dans le classement du module et des feuilles pour ta forêt.'))),
      jeu.chapitres || jeu.sansChapitre ? null : h('nav', { class: 'onglets-categories', 'aria-label': 'Modules' }, cats.map(c => h('button', { type: 'button', class: ['onglet', c.id === cat.id && 'actif'], 'aria-pressed': c.id === cat.id ? 'true' : 'false', onclick: () => { memo.categorie = c.id; memo.chapitres = []; accueil(); } }, c.id === 'RV' ? `${c.icone} Reconnaissance des végétaux` : `${c.icone} ${c.id}`))),
      h('div', { class: 'deux-colonnes' },
        h('section', { class: 'carte' },
          h('h2', {}, jeu.chapitres ? `Jouer · ${jeu.nom}` : `Jouer · ${cat.nom}`),
          h('div', { class: 'choix-jeux' }, Object.entries(JEUX).map(([cle, j]) => h('button', { type: 'button', class: ['choix-jeu', memo.jeu === cle && 'actif'], 'aria-pressed': memo.jeu === cle ? 'true' : 'false', onclick: () => { memo.jeu = cle; memo.chapitres = []; accueil(); } },
            h('span', { class: 'icone' }, j.icone), h('strong', {}, j.nom), h('span', { class: 'doux petit' }, j.phrase),
            j.coopSeul ? h('span', { class: 'etiquette-coop' }, '🤝 jeu d’équipe') : null, j.enLigne ? h('span', { class: 'etiquette-coop' }, '🌐 en ligne possible') : null))),
          blocChapitres,
          h('div', { class: 'modes', role: 'radiogroup', 'aria-label': 'Comment jouer ?' },
            jeu.sansCoop ? null : bouton(memo.mode === 'coop', '🤝 Ensemble (équipe, sans classement)', () => { memo.mode = 'coop'; accueil(); }),
            jeu.coopSeul ? null : bouton(memo.mode === 'groupe', jeu.deux ? '👥 À deux (classement)' : '👥 Les uns contre les autres (classement)', () => { memo.mode = 'groupe'; accueil(); }),
            bouton(memo.mode === 'solo', jeu.deux ? '🙋 Seul contre l’ordinateur' : '🙋 Seul (entraînement)', () => { memo.mode = 'solo'; accueil(); })),
          memo.mode !== 'solo' ? h('div', { class: 'ou-jouer modes', role: 'radiogroup', 'aria-label': 'Où jouez-vous ?' },
            bouton(memo.ou === 'ici', '💻 Sur cet ordinateur', () => { memo.ou = 'ici'; accueil(); }, !jeu.ici, jeu.ici ? '' : 'Ce jeu n’a pas de sens sur un seul écran (on verrait la carte de l’autre).'),
            bouton(memo.ou === 'enligne', '🌐 Chacun sur son ordinateur', () => { memo.ou = 'enligne'; accueil(); }, !jeu.enLigne || !enLigneOk,
              !enLigneOk ? 'Le jeu en ligne demande Internet.' : jeu.enLigne ? '' : 'Ce jeu se joue sur un seul ordinateur pour l’instant.')) : null,
          memo.mode !== 'solo' && memo.ou === 'ici' ? h('div', { class: 'champ-adversaire' },
            h('label', { for: 'adversaire' }, 'Ajouter un camarade : son code et son mot de passe'),
            h('div', { class: 'ligne-ajout' }, champCode, champMdp, h('button', { type: 'button', class: 'bouton secondaire', onclick: ajouter, disabled: memo.autres.length >= MAX_JOUEURS - 1 }, '+ Ajouter')),
            h('ul', { class: 'liste-joueurs', 'aria-label': 'Les joueurs' },
              h('li', { class: 'moi' }, `${moi} (toi)`),
              memo.autres.map(c => h('li', {}, c, h('button', { type: 'button', class: 'retirer-joueur', 'aria-label': `Retirer ${c}`, onclick: () => { memo.autres = memo.autres.filter(x => x !== c); accueil(); } }, '✕')))),
            h('span', { class: 'doux petit' }, `${memo.autres.length + 1} joueur${memo.autres.length ? 's' : ''} sur ${MAX_JOUEURS} · chacun son tour sur cet écran. La partie compte pour chaque joueur (badges, feuilles).`)) : null,
          erreur ? h('p', { class: 'erreur', role: 'alert' }, erreur) : null,
          ici ? h('button', { type: 'button', class: 'bouton principal large', onclick: commencerIci, disabled: !!(jeu.chapitres && memo.chapitres.length < mini) }, `${jeu.icone} Lancer la partie`)
            : h('div', { class: 'en-ligne-actions' },
              h('button', { type: 'button', class: 'bouton principal large', onclick: creerEnLigne, disabled: !!(jeu.chapitres && memo.chapitres.length < mini) }, `🌐 Créer une partie en ligne`),
              h('div', { class: 'rejoindre-salon' }, h('span', {}, 'ou rejoindre la partie d’un camarade :'), champSalon, h('button', { type: 'button', class: 'bouton secondaire', onclick: rejoindre }, 'Rejoindre')))),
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

  // Les réglages d'une partie (les mêmes pour tous les ordinateurs d'une partie en ligne).
  async function reglagesPartie(cat) {
    const jeu = JEUX[memo.jeu];
    const proposes = await chapitresProposes(cat);
    const titres = memo.chapitres.map(id => proposes.find(p => p.id === id)?.titre ?? id);
    const cartes = jeu.sansChapitre ? { paires: [], questions: [] } : await paquetDeChapitres(cat.id, memo.chapitres.filter(id => !id.startsWith('theme:')));
    return { jeu: memo.jeu, mode: memo.mode, categorie: cat.id, chapitres: memo.chapitres, titre: titres.join(' · ') || cat.nom,
      graine: Math.floor(Math.random() * 2 ** 31), paquet: alleger(cartes) };
  }
  // Une partie en ligne garde un paquet de taille raisonnable (Firebase : 1 Mo par document au plus).
  const alleger = p => ({ paires: p.paires.slice(0, 80), questions: p.questions.slice(0, 200).map(({ question, choix, bonne, explication, chapitre }) => ({ question, choix, bonne, explication: explication ?? null, chapitre: chapitre ?? null })) });

  // Le petit temps d'explication avant chaque partie : les règles en 4 phrases, à lire (ou écouter) ensemble.
  function explication(cat, joueurs, enLigne) {
    const jeu = JEUX[memo.jeu];
    const texteOral = `${jeu.nom}. ${jeu.regles.join(' ')}`;
    const lancer = async () => { arreterLecture(); partie(enLigne ?? { ...(await reglagesPartie(cat)), joueurs }); };
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => { arreterLecture(); accueil(); } }, '← Retour'),
      h('section', { class: 'carte regles-jeu' },
        h('p', { class: 'icone-regles', 'aria-hidden': 'true' }, jeu.icone),
        h('h1', {}, `Comment on joue ? · ${jeu.nom}`),
        h('ol', { class: 'liste-regles' }, jeu.regles.map(r => h('li', {}, r))),
        memo.mode === 'coop' && jeu.objectif ? h('p', { class: 'objectif-coop' }, `🤝 ${jeu.objectif} La partie ne compte pas pour le classement.`) : null,
        h('p', { class: 'doux' }, joueurs.length > 1
          ? `${joueurs.length} joueurs : ${joueurs.join(', ')}. ${enLigne ? 'Chacun joue sur son ordinateur.' : 'Vous jouez sur le même écran, chacun son tour — passez-vous la souris ou la tablette.'}`
          : memo.mode === 'coop' ? 'Tu joues seul contre le jeu : atteins l’objectif !' : 'Tu joues seul : c’est un entraînement, il ne compte pas pour le classement.'),
        h('div', { class: 'actions-village' },
          voixDisponible() ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => lireTexte(texteOral) }, '🔊 Écouter les règles') : null,
          h('button', { type: 'button', class: 'bouton principal', onclick: lancer }, '▶️ C’est parti !'))));
    main.querySelector('.regles-jeu .principal')?.focus();
  }
  function explicationEnLigne(s) {
    memo.jeu = s.jeu; memo.mode = s.mode;
    const cat = cats.find(c => c.id === s.categorie) ?? cats[0];
    explication(cat, s.joueurs, s);
  }

  // Une partie. r : réglages (+ code du salon si en ligne).
  function partie(r) {
    const cat = cats.find(c => c.id === r.categorie) ?? cats[0];
    const jeu = JEUX[r.jeu];
    const enLigne = r.code ? { code: r.code, moi } : null;
    const joueurs = r.joueurs;
    const table = creerTable({ joueurs, salon: enLigne, graine: r.graine });
    const zone = h('div', { class: 'zone-jeu' });
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: () => { table.fermer(); accueil(); } }, '← Quitter la partie'),
      h('h1', {}, `${jeu.icone} ${jeu.nom}${jeu.sansChapitre ? '' : ` · ${r.titre}`}`),
      enLigne ? h('p', { class: 'doux petit' }, `🌐 Partie en ligne ${r.code} · ${joueurs.join(', ')}`) : null,
      zone);
    const coop = r.mode === 'coop';
    if (r.jeu === 'memory' && r.paquet.paires.length < 3) { vider(zone, h('p', { class: 'carte doux' }, 'Pas encore assez de cartes dans ces chapitres.')); return; }
    const options = r.jeu === 'memory' ? { nbPaires: joueurs.length > 4 ? 10 : joueurs.length > 2 ? 8 : 6 } : r.jeu === 'duel' ? { parJoueur: joueurs.length > 4 ? 3 : joueurs.length > 2 ? 4 : 5 } : {};
    const contexte = { paires: Math.min(options.nbPaires ?? 0, r.paquet.paires.length), questions: (options.parJoueur ?? 5) * joueurs.length };
    const idPartie = enLigne ? `partie-${r.code}-${r.graine}` : null;
    const finir = (scores, infos = {}) => { table.fermer(); (coop ? resultatCoop : resultat)(r, cat, joueurs, scores, infos, contexte, idPartie); };
    jeu.module.jouer(zone, { paquet: r.paquet, joueurs, table, ...options, coop, solo: r.mode === 'solo', categorie: cat.id, chapitres: r.chapitres, fin: finir });
    table.demarrer();
  }

  function objectifAtteint(r, scores, infos, ctx) {
    if (typeof infos.gagne === 'boolean') return infos.gagne;
    const total = scores.reduce((a, b) => a + b, 0);
    switch (r.jeu) {
      case 'memory': return infos.coups <= Math.ceil(ctx.paires * 2.5);
      case 'duel': return total >= 0.7 * ctx.questions;
      case 'pendu': return infos.trouves >= Math.ceil((infos.total ?? 1) * 2 / 3);
      case 'motjuste': return total >= 0.6 * (infos.max ?? 1);
      case 'course': return total / scores.length >= 20;
      default: return false;
    }
  }
  // La partie est notée pour CHAQUE joueur : sur cet ordinateur (journal) et dans l'espace en ligne de chacun.
  // En ligne, chaque ordinateur note la partie de son élève, avec le même numéro (jamais comptée deux fois).
  const noter = (action, joueurs, id) => D.noterAction(id ? { ...action, id } : action, { codes: id ? [moi] : joueurs });
  const boutonsFin = r => h('div', { class: 'actions-village' },
    r.code ? null : h('button', { type: 'button', class: 'bouton principal', onclick: async () => partie({ ...r, graine: Math.floor(Math.random() * 2 ** 31) }) }, '🔁 Rejouer'),
    r.code && r.hote === moi ? h('button', { type: 'button', class: 'bouton principal', onclick: () => salon.rejouer(r.code).catch(() => null) }, '🔁 Rejouer (même partie en ligne)') : null,
    r.code && r.hote !== moi ? h('p', { class: 'doux petit' }, `Pour rejouer, ${r.hote} relance la partie.`) : null,
    h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { salon.arreterAttente(); accueil(); } }, 'Choisir un autre jeu'),
    h('a', { class: 'bouton secondaire', href: '#/', onclick: () => salon.arreterAttente() }, 'Retour au village'));
  // En ligne : quand l'hôte relance, tous les ordinateurs repartent ensemble.
  const attendreRelance = r => { if (r.code) salon.attendreRelance(r.code, r.graine, s => partie({ ...s, code: r.code })); };

  function resultatCoop(r, cat, joueurs, scores, infos, ctx, id) {
    const gagne = objectifAtteint(r, scores, infos, ctx);
    const avant = J.feuillesGagnees(moi);
    noter({ type: 'partie-coop', jeu: r.jeu, categorie: cat.id, joueurs, gagne, score: scores.reduce((a, b) => a + b, 0) }, joueurs, id);
    const gain = J.feuillesGagnees(moi) - avant;
    if (gain > 0) setTimeout(() => annoncer(`+${gain} 🍃 pour ta forêt !`), 400);
    vider(main, h('section', { class: ['carte', 'resultat-partie', 'resultat-coop', gagne ? 'gagne' : 'perdu'] },
      h('p', { class: 'icone-regles', 'aria-hidden': 'true' }, gagne ? '🏆' : '🌱'),
      h('h2', {}, gagne ? (joueurs.length > 1 ? 'Bravo l’équipe : objectif atteint !' : 'Bravo : objectif atteint !') : 'Pas cette fois… mais on y était presque !'),
      h('p', {}, JEUX[r.jeu].objectif ?? ''),
      infos.detail ? h('p', { class: 'score-final' }, infos.detail) : null,
      joueurs.length > 1 ? h('p', { class: 'doux' }, `Merci à ${joueurs.join(', ')} : vous avez joué ensemble. ${gagne ? 'Chacun gagne des feuilles pour sa forêt.' : 'On réessaie ? Chaque partie fait progresser.'}`) : null,
      h('p', { class: 'doux petit' }, 'Partie en équipe : elle ne compte pas pour le classement.'),
      boutonsFin(r)));
    attendreRelance(r);
  }

  function resultat(r, cat, joueurs, scores, infos, ctx, id) {
    let bilan;
    if (joueurs.length >= 2) {
      const avantPts = joueurs.map(c => pointsDe(cat.id, c, codes));
      const deltas = apresPartieMulti(avantPts, scores);
      const avant = J.feuillesGagnees(moi);
      noter({ type: 'partie', jeu: r.jeu, categorie: cat.id, joueurs, scores }, joueurs, id);
      const gain = J.feuillesGagnees(moi) - avant;
      if (gain > 0) setTimeout(() => annoncer(`+${gain} 🍃 pour ta forêt !`), 400);
      const ordre = joueurs.map((j, i) => i).sort((a, b) => scores[b] - scores[a]);
      const max = scores[ordre[0]], premiers = ordre.filter(i => scores[i] === max);
      const titre = premiers.length > 1 ? `Égalité en tête : ${premiers.map(i => joueurs[i]).join(', ')} !` : `${joueurs[premiers[0]]} gagne ! 🏆`;
      const medaille = rg => ['🥇', '🥈', '🥉'][rg] ?? `${rg + 1}.`;
      bilan = [h('h2', {}, titre), infos.detail ? h('p', { class: 'score-final' }, infos.detail) : null,
        h('table', { class: 'classement resultat-groupe' },
          h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Joueur'), h('th', {}, r.jeu === 'course' ? 'Case' : 'Score'), h('th', {}, 'Points'))),
          h('tbody', {}, ordre.map(i => h('tr', { class: joueurs[i] === moi ? 'moi' : null },
            h('td', {}, medaille(scores.filter(s => s > scores[i]).length)),
            h('td', { class: 'code' }, joueurs[i]), h('td', {}, scores[i]),
            h('td', {}, `${avantPts[i]} → ${avantPts[i] + deltas[i]} (${deltas[i] >= 0 ? '+' : ''}${deltas[i]})`)))))];
    } else {
      D.noterAction({ type: 'entrainement', jeu: r.jeu, categorie: cat.id, score: scores[0], coups: infos.coups ?? null });
      const texte = infos.detail ?? (r.jeu === 'memory' ? `Toutes les paires en ${infos.coups} coups` : r.jeu === 'course' ? `Arrivé à la case ${scores[0]}` : `${scores[0]} point${scores[0] > 1 ? 's' : ''}`);
      bilan = [h('h2', {}, 'Bravo, entraînement terminé !'), h('p', { class: 'score-final' }, texte),
        h('p', { class: 'doux' }, 'L\'entraînement ne compte pas pour le classement : défie tes camarades pour gagner des points.')];
    }
    vider(main, h('section', { class: 'carte resultat-partie' }, bilan, boutonsFin(r)));
    attendreRelance(r);
  }

  // #/petanque/K7QM : rejoindre directement une partie en ligne.
  if (params[0] && /^[A-Z0-9]{4}$/i.test(params[0])) salon.rejoindre(main, params[0].toUpperCase(), { moi, lancer: s => explicationEnLigne(s), retour: () => accueil() }).catch(err => accueil(err.message));
  else accueil();
}
