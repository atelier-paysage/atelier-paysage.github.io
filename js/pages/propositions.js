// « Vérifier un cours et ses exercices » (espace professeur, #/proposer/<cours>[/<partie>]) — demandes d'Anthony du 04/12/2026 :
// - le cours se lit comme l'élève le voit (même mise en page, version au choix), partie par partie, sans verrou ;
// - SOUS chaque partie, un panneau du professeur : le contrôle que voient les élèves, les exercices validés
//   (Essayer · Modifier · Retirer) et une proposition tirée du texte (Valider · Une autre · Modifier · Demander à Claude) ;
// - AU MILIEU d'une partie trop longue : « ＋ Ajouter un exercice ici » entre deux blocs du cours (cours/milieu-partie.js) ;
// - partout : « ✍️ J'écris mes questions » pour ajouter ses propres questions (page « Créer un exercice »).
// Rien ne compte dans les résultats de la classe.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { TYPES } from '../exercices/moteur.js';
import { proposer, demandePourClaude } from '../exercices/propositions.js';
import { lecteur } from './exercice.js';
import { rendreBloc, blocPourNiveau, decouper, htmlDesBlocs } from '../cours/blocs.js';
import { controleDePartie, exercicePourNiveau } from '../cours/page-cours.js';
import { exercicesDuMilieu, placeDe, resumeBloc, blocsAuDessus } from '../cours/milieu-partie.js';
import { selecteurNiveau, preparerMots } from './niveaux-lecture.js';
import { champsACompleter } from '../cours/completer.js';
import { cacherReponses, retirerFichesPapier } from '../cours/reponses-cachees.js';
import { activerLearningApps } from '../cours/learningapps.js';
import { cleProf, reessayerExercicesProf, nombreEnAttente } from '../exercices-prof.js';
import { panneauQuestionsJeux } from './banque-jeux-prof.js';
import { barreBloc } from '../cours/modifier-bloc.js';
import { blocsAvecModifs, modifsEnCours, reessayerCoursProf } from '../cours-prof.js';

// La version du cours affichée au professeur (Complété par défaut : tout est écrit, pour vérifier les notions).
let niveau = 'complete';

export async function afficher(main, [coursId, partieVisee]) {
  const liste = await D.tousLesCours();
  const trouve = liste.find(x => x.id === coursId) ?? liste[0];
  if (!trouve) { vider(main, h('p', {}, 'Aucun cours sur le site pour l\'instant.')); return; }
  // Les modifications faites ici (idée 184) et pas encore revenues de l'Atelier : déjà visibles pour le professeur.
  const c = trouve.blocs ? { ...trouve, blocs: blocsAvecModifs(trouve) } : trouve;
  reessayerCoursProf().catch(() => 0);
  const avecSource = (c.blocs ?? []).some(b => b.src != null);
  // Choix en deux temps (demande d'Anthony, 04/12/2026) : d'abord le module (bâtiments du village), puis le cours.
  const batiments = (await D.village().catch(() => null))?.batiments ?? [];
  const nomModule = mp => { const b = batiments.find(x => x.code === mp); return mp ? (b ? `${mp} – ${b.titre}` : mp) : 'Sans module'; };
  const modules = [...new Set(liste.map(x => x.mp ?? ''))].sort((a, b) => (a || '~').localeCompare(b || '~', 'fr', { numeric: true }));
  const choixModule = h('select', { id: 'p-module', onchange: () => {
    const premier = liste.find(x => (x.mp ?? '') === choixModule.value);
    if (premier) location.hash = `#/proposer/${premier.id}`;
  } }, modules.map(mp => h('option', { value: mp, selected: mp === (c.mp ?? '') }, `${nomModule(mp)} (${liste.filter(x => (x.mp ?? '') === mp).length})`)));
  const choixCours = h('select', { id: 'p-cours', onchange: () => { location.hash = `#/proposer/${choixCours.value}`; } },
    liste.filter(x => (x.mp ?? '') === (c.mp ?? '')).map(x => h('option', { value: x.id, selected: x.id === c.id }, x.titre)));
  const valides = () => D.exercicesAjoutes(c);

  const telecharger = () => {
    const lien = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(valides(), null, 2)], { type: 'application/json' })), download: `exercices-valides-${c.id}.json` });
    lien.click(); setTimeout(() => URL.revokeObjectURL(lien.href), 2000);
  };

  // Les parties telles que l'élève les lit (cours de l'éditeur de l'Atelier = « blocs » ; ancien format = html déjà prêt).
  const decoupe = c.blocs ? decouper(c.blocs) : null;
  let numeroImage = 0;
  const rendre = blocs => blocs.map(b => blocPourNiveau(b, niveau, { masques: true })).filter(Boolean)
    .map(b => rendreBloc(b, { numero: b.type === 'image_texte' ? ++numeroImage : 0, niveau })).join('');
  const titreDe = n => decoupe ? ((blocPourNiveau(decoupe.parties[n].titreBloc, niveau) ?? decoupe.parties[n].titreBloc).texte) : c.parties[n].titre;
  const nbValides = n => valides().filter(x => x.partie === n).length;
  const outils = { c, valides, niveau };

  // Le texte d'une partie, bloc par bloc, avec entre deux blocs l'endroit où ajouter un exercice.
  const textePartie = n => {
    if (!decoupe) return h('div', { class: 'feuille-web', html: `<h2>${n + 1}. ${c.parties[n].titre}</h2>${c.parties[n].html}` });
    const p = decoupe.parties[n];
    const places = exercicesDuMilieu(valides(), n, p.blocs);
    const titre = rendreBloc(blocPourNiveau(p.titreBloc, niveau) ?? p.titreBloc, { numeroTitre: `${n + 1}.` });
    if (!avecSource) {
      if (!p.blocs.length) return h('div', { class: 'feuille-web', html: titre });
      return h('div', { class: 'texte-partie' }, p.blocs.map((b, i) => [
        h('div', { class: 'feuille-web', html: (i ? '' : titre) + rendre([b]) }),
        i < p.blocs.length - 1 ? pointInsertion(outils, n, p.blocs, i, places) : null]));
    }
    // Idée 184 : au-dessus de chaque bloc, « ✏️ Modifier » et « 🙈 Cacher sur le site » (le titre aussi).
    return h('div', { class: 'texte-partie' }, blocModifiable(p.titreBloc, titre), p.blocs.map((b, i) => [
      blocModifiable(b, rendre([b])),
      i < p.blocs.length - 1 ? pointInsertion(outils, n, p.blocs, i, places) : null]));
  };
  // Un bloc avec sa barre de modification (cours renvoyé par l'Atelier avec le numéro de ses blocs).
  const blocModifiable = (b, html) => {
    const feuille = h('div', { class: 'feuille-web', html });
    const cache = b.masque_site === true;
    return h('div', { class: ['bloc-verif', cache && 'bloc-masque-site'] }, barreBloc(b, feuille, { c, rafraichir: () => afficher(main, [c.id, partieDe(b)]) }), feuille);
  };
  const partieDe = b => decoupe?.parties.findIndex(p => p.titreBloc === b || p.blocs.includes(b));

  const sections = [];
  for (let n = 0; n < c.parties.length; n++) {
    const controle = decoupe ? await controleDePartie(c, decoupe.parties[n], n) : null;
    sections.push(h('section', { class: 'partie-anthony partie-a-verifier', id: `partie-${n}` },
      textePartie(n),
      panneauPartie(outils, n, controle, decoupe?.parties[n].blocs ?? null)));
  }
  const aller = n => e => { e.preventDefault(); document.getElementById(`partie-${n}`)?.scrollIntoView({ behavior: 'smooth' }); };

  vider(main,
    h('a', { class: 'retour', href: c.mp ? `#/prof/module/${encodeURIComponent(c.mp)}` : '#/prof' }, c.mp ? `← Les cours du module ${c.mp}` : '← Espace professeur'),
    h('h1', {}, 'Vérifier un cours et ses exercices'),
    c.blocs ? h('p', { class: avecSource ? 'carte aide-modif' : 'bandeau-maquette' }, avecSource
      ? `✏️ Au-dessus de chaque bloc : « Modifier » (corriger le texte, passer un passage en réponse, cacher un tableau sur le site) et « Cacher sur le site ». Tout part dans l'éditeur de l'Atelier.${modifsEnCours(c) ? ` ${modifsEnCours(c)} modification(s) faite(s) ici, en route vers l'Atelier : elles seront sur le site des élèves après la prochaine mise en ligne du cours.` : ''}`
      : '✏️ Pour pouvoir modifier ce cours ici, renvoyez-le une fois sur le site depuis l\'Atelier (la nouvelle version de l\'Atelier ajoute le numéro de chaque bloc).') : null,
    h('p', { class: 'doux' }, 'Le cours s\'affiche comme pour l\'élève, sans verrou. Sous chaque partie : le contrôle que voient les élèves, les exercices déjà validés, et une proposition tirée du texte, à essayer puis valider ou modifier. Une partie trop longue ? Touchez « ＋ Ajouter un exercice ici » entre deux paragraphes. Pour vos propres questions : « ✍️ J\'écris mes questions ».'),
    h('div', { class: 'carte barre-cours' },
      h('label', { for: 'p-module' }, '1. Module'), choixModule,
      h('label', { for: 'p-cours' }, '2. Cours'), choixCours,
      h('button', { class: 'bouton secondaire', type: 'button', onclick: telecharger }, 'Télécharger les exercices validés'),
      h('a', { class: 'bouton secondaire', href: `#/proposer/${c.id}`, onclick: e => { e.preventDefault(); document.getElementById('questions-des-jeux')?.scrollIntoView({ behavior: 'smooth' }); } }, '🎲 Questions des jeux'),
      D.nbPropositionsRefusees(c.id) ? h('button', { class: 'bouton secondaire', type: 'button', onclick: () => {
        if (confirm(`Remettre les ${D.nbPropositionsRefusees(c.id)} proposition(s) refusée(s) de ce cours ?`)) { D.remettreLesPropositions(c.id); afficher(main, [c.id]); }
      } }, `↩ Propositions refusées (${D.nbPropositionsRefusees(c.id)})`) : null),
    etatAtelier(),
    h('article', { class: ['cours-anthony', `niveau-${niveau}`, 'cours-verification'] },
      h('div', { class: 'g-entete-web' }, h('span', { class: 'g-titre-cours' }, `${c.mp ? `${c.mp} – ` : ''}${c.titreCourt ?? c.titre}`), h('span', {}, c.diplome ?? '')),
      selecteurNiveau(niveau, nv => { niveau = nv; afficher(main, [c.id]); }),
      decoupe && !avecSource ? h('div', { class: 'feuille-web', html: rendre(decoupe.intro) }) : null,
      decoupe && avecSource ? decoupe.intro.map(b => blocModifiable(b, rendre([b]))) : null,
      h('nav', { class: 'sommaire-anthony', 'aria-label': 'Sommaire du cours' },
        h('strong', {}, 'Sommaire'),
        h('ol', {}, c.parties.map((_, n) => h('li', {},
          h('a', { href: `#/proposer/${c.id}`, onclick: aller(n) }, titreDe(n)),
          nbValides(n) ? h('span', { class: 'doux petit' }, ` · ${nbValides(n)} exercice${nbValides(n) > 1 ? 's' : ''} validé${nbValides(n) > 1 ? 's' : ''}`) : null)))),
      sections),
    await panneauQuestionsJeux(c));

  // Mêmes finitions que la page élève (mots à compléter, réponses cachées, schémas de secours, LearningApps).
  for (const img of main.querySelectorAll('img[data-secours]')) {
    const secours = () => { if (!img.src.endsWith(img.dataset.secours)) img.src = img.dataset.secours; };
    img.addEventListener('error', secours, { once: true });
    if (img.complete && !img.naturalWidth) secours();
  }
  activerLearningApps(main);
  for (const z of main.querySelectorAll('.cours-verification .feuille-web')) {
    retirerFichesPapier(z); cacherReponses(z, niveau);
    if (niveau === 'standard') champsACompleter(z); else preparerMots(z, niveau);
  }
  // Retour de « Modifier » : on revient à la partie (après que la page a fini de se placer en haut).
  // « #/proposer/<cours>/questions » (page « Questions des jeux », idée 214) : on descend aux questions des jeux.
  if (partieVisee != null) setTimeout(() => document.getElementById(partieVisee === 'questions' ? 'questions-des-jeux' : `partie-${partieVisee}`)?.scrollIntoView(), 150);
}

// ——— Le cadre « Enregistrement dans l'Atelier » (en haut de la page), mis à jour à chaque envoi ———
function etatAtelier() {
  const texte = h('span', {});
  const cadre = h('p', { class: 'bandeau-maquette etat-atelier', role: 'status' }, texte);
  const dire = (t, genre = '') => { texte.textContent = t; cadre.dataset.genre = genre; };
  const base = 'Les exercices que vous validez, modifiez ou retirez ici sont envoyés à l’Atelier Paysage, qui les garde avec leur historique et les renverra avec le cours (l’année prochaine aussi). Le texte du cours, lui, se corrige dans l’éditeur de cours de l’Atelier.';
  if (!cleProf()) dire('⚠ Pour que vos exercices s’enregistrent dans l’Atelier : touchez « Fermer l’espace professeur » en haut, puis rouvrez-le avec votre identifiant et votre mot de passe. En attendant, ils restent dans ce navigateur.', 'alerte');
  else dire(base);
  reessayerExercicesProf().then(n => { if (n) dire(`${base} ✓ ${n} envoi(s) en attente parti(s).`); }).catch(() => null);
  const ecoute = e => {
    if (!cadre.isConnected) { removeEventListener('site:exercice-prof', ecoute); return; }
    const r = e.detail?.resultat;
    if (r === 'envoyee') dire(`✓ Envoyé à l’Atelier : il le rangera à sa prochaine récupération (toutes les 30 minutes, quand il est ouvert). ${base}`, 'ok');
    else if (r === 'pas-envoyee') dire(`⏳ Pas de connexion : l’envoi à l’Atelier partira plus tard (${nombreEnAttente()} en attente). Il reste aussi dans ce navigateur.`, 'alerte');
    else if (r === 'refusee') dire('⚠ Envoi refusé par Firebase. L’exercice reste dans ce navigateur.', 'alerte');
    else if (r === 'sans-cle') dire('⚠ Pas envoyé à l’Atelier : fermez l’espace professeur puis rouvrez-le (identifiant et mot de passe). L’exercice reste dans ce navigateur.', 'alerte');
  };
  addEventListener('site:exercice-prof', ecoute);
  return cadre;
}

// ——— Petits outils communs aux deux endroits (fin de partie, milieu de partie) ———

// Ouvrir la page « Créer un exercice » avec cet exercice (sans « donnees » : exercice nouveau, à écrire) ; on revient ici ensuite.
function ouvrirEditeur(c, ex) {
  try { sessionStorage.setItem('site.brouillon', JSON.stringify({ coursId: c.id, exercice: ex })); } catch { /* rien */ }
  location.hash = '#/creer';
}
const boutonMesQuestions = (c, place) => h('button', { class: 'bouton secondaire', type: 'button',
  onclick: () => ouvrirEditeur(c, { type: 'qcm', partie: place.partie, ...(place.apres != null ? { apres: place.apres, apresTexte: place.apresTexte } : {}) }) }, '✍️ J\'écris mes questions');

// Un exercice jouable dans un cadre repliable (pour ne pas allonger la page).
const essai = (ex, niveau, ouvert = false) => h('details', { class: 'essai-exercice', open: ouvert },
  h('summary', {}, `${TYPES[ex.type]?.icone ?? '?'} ${ex.titre} `, h('span', { class: 'doux petit' }, `· ${TYPES[ex.type]?.nom ?? ''} · essayer`)),
  h('div', { class: 'apercu-proposition' }, lecteur(exercicePourNiveau(ex, niveau))));

// La liste des exercices validés d'un endroit, avec Modifier et Retirer. filtre : quels exercices montrer.
function listeValides({ c, valides, niveau }, filtre, titre) {
  const boite = h('div', { class: 'valides-partie' });
  const rendre = () => {
    const mes = valides().filter(filtre);
    // Flèches ↑ ↓ : remettre les exercices de cet endroit dans l'ordre (idée 84) ; l'élève les fait dans cet ordre.
    const fleche = (i, sens) => h('button', { type: 'button', class: 'bouton secondaire petit bouton-ordre', disabled: i + sens < 0 || i + sens >= mes.length,
      'aria-label': sens < 0 ? 'Monter cet exercice' : 'Descendre cet exercice', title: sens < 0 ? 'Monter' : 'Descendre',
      onclick: () => { D.deplacerExercice(c.id, mes, i, sens); rendre(); } }, sens < 0 ? '↑' : '↓');
    vider(boite, mes.length ? [h('h4', {}, `✓ ${titre} (${mes.length})`),
      mes.map((x, i) => h('div', { class: 'ligne-valide' }, essai(x, niveau),
        h('div', { class: 'actions-valide' },
          mes.length > 1 ? [h('span', { class: 'rang-exercice doux petit' }, `n° ${i + 1}`), fleche(i, -1), fleche(i, 1)] : null,
          h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => ouvrirEditeur(c, x) }, '✎ Modifier'),
          h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => { if (confirm(`Retirer « ${x.titre} » du cours ?`)) { D.retirerExercice(c.id, x.id); rendre(); } } }, 'Retirer'))))] : null);
  };
  rendre();
  return { boite, rendre };
}

// Une proposition automatique pour un endroit : Valider · Une autre proposition · Modifier · Demander à Claude.
// coursPourProps : le cours dont la partie n ne contient que le texte concerné (toute la partie, ou le texte au-dessus).
function zoneProposition({ c, niveau }, n, coursPourProps, place, apresValidation) {
  // Les propositions refusées (« ✕ Refuser », idée 84) ne reviennent plus.
  const idIci = ex => ({ ...ex, partie: n, apres: place.apres ?? null });
  const props = proposer(coursPourProps, n).filter(p => !D.propositionRefusee(c.id, idIci(p.exercice)));
  let rang = 0;
  const zone = h('div', { class: 'proposition' });
  const message = h('p', { class: 'message-proposition', role: 'status' });
  const capacite = h('select', { 'aria-label': 'Capacité du référentiel' },
    h('option', { value: '' }, '— capacité (facultatif) —'),
    (c.capacites ?? []).map(x => h('option', { value: x.code, selected: c.capacites.length === 1 }, `${x.code} · ${x.libelle}`)));
  const ou = place.apres != null ? 'à cet endroit' : `pour la partie ${n + 1}`;
  const exerciceCourant = () => ({ ...props[rang].exercice, partie: n, ...(place.apres != null ? { apres: place.apres, apresTexte: place.apresTexte, id: `${props[rang].exercice.id}-m${place.apres}` } : {}), ...(capacite.value ? { capacite: capacite.value } : {}) });

  const rendre = () => {
    if (!props.length) {
      vider(zone, h('p', { class: 'doux' }, 'Pas assez de matière pour une proposition automatique ici (pas de mots en gras, de définitions ni de liste d\'étapes). Écrivez vos questions, ou demandez à Claude.'));
      return;
    }
    const pr = props[rang];
    vider(zone,
      h('p', { class: 'entete-proposition' }, h('strong', {}, `Proposition ${rang + 1} sur ${props.length} · ${TYPES[pr.exercice.type].nom}`), h('span', { class: 'doux petit' }, pr.pourquoi)),
      h('div', { class: 'apercu-proposition' }, h('h3', {}, pr.exercice.titre), lecteur(exercicePourNiveau(pr.exercice, niveau))));
  };

  const demande = h('div', { class: 'demande-claude', hidden: true });
  const ouvrirDemande = () => {
    const souhait = h('textarea', { rows: 3, placeholder: 'Ex. : un exercice avec des photos d\'outils, ou plus difficile, ou sur la sécurité…' });
    const sortie = h('p', { class: 'doux petit', role: 'status' });
    demande.hidden = false;
    vider(demande,
      h('label', {}, 'Ce que vous voudriez à la place (facultatif)'), souhait,
      h('div', { class: 'actions-createur' },
        h('button', { class: 'bouton principal', type: 'button', onclick: async () => {
          const texte = demandePourClaude(coursPourProps, n, souhait.value.trim());
          try { await navigator.clipboard.writeText(texte); sortie.textContent = 'Demande copiée : collez-la dans votre conversation avec Claude.'; }
          catch { sortie.textContent = ''; vider(sortie, h('span', {}, 'Copiez ce texte pour Claude :'), h('pre', { class: 'texte-demande' }, texte)); }
        } }, 'Copier la demande pour Claude'),
        h('button', { class: 'bouton secondaire', type: 'button', onclick: () => { demande.hidden = true; } }, 'Annuler')),
      sortie);
    souhait.focus();
  };

  const actions = h('div', { class: 'actions-proposition' },
    props.length ? h('button', { class: 'bouton principal', type: 'button', 'data-besoin-prop': '', onclick: () => {
      const ex = exerciceCourant();
      D.validerExercice(c.id, ex);
      message.textContent = `✓ « ${ex.titre} » validé ${ou}.`;
      apresValidation();
      props.splice(rang, 1);
      if (rang >= props.length) rang = 0;
      rendre();
      if (!props.length) actions.querySelectorAll('[data-besoin-prop]').forEach(b => { b.disabled = true; });
    } }, '✓ Valider') : null,
    props.length > 1 ? h('button', { class: 'bouton secondaire', type: 'button', 'data-besoin-prop': '', onclick: () => { rang = (rang + 1) % props.length; message.textContent = ''; rendre(); } }, '↻ Une autre proposition') : null,
    props.length ? h('button', { class: 'bouton secondaire bouton-refuser', type: 'button', 'data-besoin-prop': '', onclick: () => {
      const ex = exerciceCourant();
      D.refuserProposition(c.id, idIci(props[rang].exercice));
      message.textContent = `✕ « ${ex.titre} » refusé : cette proposition ne reviendra plus.`;
      props.splice(rang, 1);
      if (rang >= props.length) rang = 0;
      rendre();
      if (!props.length) actions.querySelectorAll('[data-besoin-prop]').forEach(b => { b.disabled = true; });
    } }, '✕ Refuser') : null,
    props.length ? h('button', { class: 'bouton secondaire', type: 'button', 'data-besoin-prop': '', onclick: () => ouvrirEditeur(c, exerciceCourant()) }, '✎ Modifier') : null,
    boutonMesQuestions(c, { partie: n, ...place }),
    h('button', { class: 'bouton secondaire', type: 'button', onclick: ouvrirDemande }, 'Demander à Claude'));

  rendre();
  return h('div', { class: 'zone-proposition' }, zone, h('div', { class: 'reglage-capacite' }, capacite), actions, message, demande);
}

// ——— Au milieu d'une partie : entre le bloc « i » et le suivant ———
function pointInsertion(outils, n, blocs, i, places) {
  const { c, valides } = outils;
  const place = { apres: i, apresTexte: resumeBloc(blocs[i]) };
  const { boite, rendre } = listeValides(outils, x => x.partie === n && placeDe(x, blocs) === i, 'Exercices placés ici');
  const ouvert = h('div', { class: 'ajout-milieu', hidden: true });
  const bouton = h('button', { type: 'button', class: 'bouton-ajout-milieu', 'aria-expanded': 'false', onclick: () => {
    const ouvrir = ouvert.hidden;
    ouvert.hidden = !ouvrir; bouton.setAttribute('aria-expanded', String(ouvrir));
    bouton.textContent = ouvrir ? '✕ Fermer' : '＋ Ajouter un exercice ici';
    if (ouvrir && !ouvert.childElementCount) {
      // Les propositions portent sur le texte juste au-dessus (depuis le sous-titre ou l'exercice précédent).
      const auDessus = blocsAuDessus(blocs, i, places);
      const coursPourProps = { ...c, parties: c.parties.map((p, k) => k === n ? { ...p, html: htmlDesBlocs(auDessus) } : p) };
      vider(ouvert, h('p', { class: 'doux petit' }, 'Un exercice ici, au milieu de la partie : l\'élève le fait pendant sa lecture (il ne bloque pas la suite). Les propositions portent sur le texte juste au-dessus.'),
        zoneProposition(outils, n, coursPourProps, place, rendre));
    }
  } }, '＋ Ajouter un exercice ici');
  return h('div', { class: ['point-insertion', places.has(i) && 'avec-exercices'] }, boite, h('div', { class: 'ligne-ajout-milieu' }, bouton), ouvert);
}

// ——— Le panneau du professeur sous une partie ———
function panneauPartie(outils, n, controle, blocs) {
  const { c, niveau } = outils;
  const enFin = x => x.partie === n && (!blocs || placeDe(x, blocs) == null || placeDe(x, blocs) >= blocs.length - 1);
  const { boite, rendre } = listeValides(outils, enFin, 'Exercices validés en fin de partie');
  return h('aside', { class: 'panneau-prof-partie', 'aria-label': `Exercices de la partie ${n + 1}` },
    h('h3', { class: 'titre-panneau-prof' }, `🧑‍🏫 Exercices de la partie ${n + 1}`),
    h('div', { class: 'controle-actuel' },
      h('h4', {}, '🧠 Le contrôle « Je vérifie que j\'ai compris » des élèves'),
      controle ? [essai(controle.ex, niveau),
        h('p', { class: 'doux petit' }, controle.auto
          ? 'Proposé automatiquement d\'après le texte de la partie (mots en rouge ou en gras). Pour en écrire un vous-même : dans l\'éditeur de cours de l\'Atelier.'
          : 'Écrit dans l\'éditeur de cours de l\'Atelier : c\'est là qu\'on le modifie.')]
        : h('p', { class: 'doux petit' }, 'Aucun contrôle pour cette partie : elle reste ouverte pour les élèves.')),
    boite,
    h('h4', {}, '💡 Ajouter un exercice en fin de partie'),
    zoneProposition(outils, n, c, {}, rendre));
}
