// Idée 301 (21/12/2026, demande d'Anthony) — « ⚑ Contester la question ».
// Sur chaque question (jeux, exercices, contrôles, boîte mémoire), une petite icône. L'élève y coche un ou plusieurs
// motifs (rien n'est coché d'avance) et peut ajouter un commentaire ; il peut faire lire la fenêtre à voix haute, avec
// la voix et la vitesse de SA fiche de réglages (idée 250). La contestation devient une action du journal
// (type 'contestation') : elle part vers l'Atelier par le chemin des actions (Firebase, code de l'élève, jamais de nom).
// Un élève ne conteste qu'une fois la même question (même clé) : ensuite l'icône dit « déjà signalée ».
//
// La clé d'une question (cle) dit à l'Atelier où la retrouver :
//   'banque:<id>'                 une question de la banque des jeux (questions.json, panneau « Questions des jeux ») ;
//   'exercice:<id>#<n>'           la question n° n (à partir de 0) d'un exercice ; 'exercice:<id>' : l'exercice entier ;
//   'stop:<id>'                   une question « Stop, vérifie ! » ;
//   'texte:<début de la question>' quand on ne sait pas d'où elle vient.
import { h } from './dom.js';
import * as D from './donnees.js';

export const MOTIFS = [
  ['pas-claire', 'La question n’est pas claire'],
  ['reponse-fausse', 'La bonne réponse donnée est fausse'],
  ['autre', 'Autre chose'],
];
export const MAX_COMMENTAIRE = 500;

// La dictée du commentaire (décidée par Anthony le 21/12/2026) : la reconnaissance vocale du navigateur, seulement si
// elle existe, et seulement quand l'élève clique. Le texte dicté s'ajoute au champ et reste modifiable.
export const reconnaissanceVocale = () => (typeof window === 'undefined' ? null : window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null);
export const ajouterDicte = (avant, dicte, max = MAX_COMMENTAIRE) => {
  const a = String(avant ?? '').trimEnd(), d = String(dicte ?? '').trim();
  if (!d) return a;
  const phrase = d[0].toUpperCase() + d.slice(1);
  return (a ? `${a} ${phrase}` : phrase).slice(0, max);
};
function zoneDictee(texte, etat) {
  const Reco = reconnaissanceVocale();
  if (!Reco) return null;
  let reco = null;
  const bouton = h('button', { type: 'button', class: 'bouton secondaire petit bouton-dicter', 'aria-pressed': 'false' }, '🎙 Dicter');
  const finir = () => { bouton.textContent = '🎙 Dicter'; bouton.setAttribute('aria-pressed', 'false'); reco = null; };
  bouton.addEventListener('click', () => {
    if (reco) { reco.stop(); return; }
    try {
      reco = new Reco();
      reco.lang = 'fr-FR'; reco.interimResults = false; reco.continuous = false; reco.maxAlternatives = 1;
      reco.onresult = e => { const t = [...e.results].map(r => r[0]?.transcript ?? '').join(' '); texte.value = ajouterDicte(texte.value, t); texte.focus(); };
      reco.onerror = e => { etat.textContent = e.error === 'not-allowed' ? 'Le micro est refusé : écris ton commentaire.' : 'Je n’ai pas compris : réessaie ou écris ton commentaire.'; };
      reco.onend = finir;
      reco.start();
      bouton.textContent = '⏹ Arrêter'; bouton.setAttribute('aria-pressed', 'true'); etat.textContent = 'Je t’écoute… Parle, puis attends un instant.';
    } catch { finir(); etat.textContent = 'La dictée ne marche pas ici : écris ton commentaire.'; }
  });
  const fenetreFermee = () => { try { reco?.abort(); } catch { /* rien */ } };
  const zone = h('div', { class: 'ligne-dicter' }, bouton,
    h('span', { class: 'doux petit' }, 'Ta voix est changée en texte par le navigateur, qui peut passer par Google ou Microsoft.'));
  zone.arreter = fenetreFermee;
  return zone;
}

const simple = t => String(t ?? '').replace(/^🛑 Stop, vérifie ! /, '').replace(/\s+/g, ' ').trim();

// La clé d'une question (voir plus haut). q : { cle?, id?, question }.
export function cleQuestion(q) {
  if (typeof q?.cle === 'string' && q.cle) return q.cle.slice(0, 200);
  return `texte:${simple(q?.question ?? q?.texte).toLowerCase().slice(0, 120)}`;
}

// L'action envoyée à l'Atelier (testable : rien n'est lu ni écrit). null si rien n'est coché ni écrit.
export function actionContestation(q, { motifs = [], commentaire = '', lieu = 'jeu', chapitre = null } = {}) {
  const m = MOTIFS.map(([k]) => k).filter(k => motifs.includes(k));
  const c = String(commentaire ?? '').trim().slice(0, MAX_COMMENTAIRE);
  if (!m.length && !c) return null;
  const choix = Array.isArray(q?.choix) ? q.choix.slice(0, 8).map(x => String(x?.texte ?? x).slice(0, 200)) : [];
  return {
    type: 'contestation', cle: cleQuestion(q),
    question: { texte: simple(q?.question ?? q?.texte).slice(0, 400), choix, bonne: Number.isInteger(q?.bonne) ? q.bonne : null },
    chapitre: q?.chapitre ?? chapitre ?? null, lieu: String(lieu).slice(0, 30), motifs: m, commentaire: c,
  };
}

// Cet élève a-t-il déjà contesté cette question ?
export const dejaContestee = (cle, actions = D.journalLocal(), code = D.codeConnecte()) =>
  (actions ?? []).some(a => a?.type === 'contestation' && a.cle === cle && a.code === code);

const marquerFait = b => { b.disabled = true; b.classList.add('fait'); b.textContent = '⚑ Signalée'; b.title = 'Tu as déjà signalé cette question à ton professeur. Merci !'; };

// La petite icône. null si personne n'est connecté (visite) ou si le professeur regarde sans intervenir.
export function boutonContester(q, { lieu = 'jeu', chapitre = null } = {}) {
  if (!q || !D.codeConnecte() || D.lectureSeule()) return null;
  const b = h('button', { type: 'button', class: 'bouton-contester', title: 'Contester la question : la signaler à ton professeur', 'aria-label': 'Contester la question' }, '⚑');
  b.dataset.cle = cleQuestion(q);
  if (dejaContestee(b.dataset.cle)) marquerFait(b);
  b.addEventListener('click', e => { e.stopPropagation(); ouvrirContestation(q, { lieu, chapitre, bouton: b }); });
  return b;
}

// Le titre d'une question avec son icône (pour les jeux) : remplace h('h3', {}, q.question).
export const titreQuestion = (q, options, balise = 'h3') =>
  h('div', { class: 'titre-question-contester' }, h(balise, {}, q?.question ?? ''), boutonContester(q, options));

export async function ouvrirContestation(q, { lieu = 'jeu', chapitre = null, bouton = null } = {}) {
  if (document.querySelector('dialog.dialogue-contester')) return;
  const cases = MOTIFS.map(([k, libelle]) => h('label', { class: 'motif-contester' }, h('input', { type: 'checkbox', value: k }), ` ${libelle}`));
  const texte = h('textarea', { rows: 3, maxlength: MAX_COMMENTAIRE, placeholder: 'Explique en quelques mots (ce n’est pas obligatoire)…', 'aria-label': 'Ton commentaire' });
  const etat = h('p', { class: 'etat-commentaire', role: 'status' });
  const envoyer = h('button', { type: 'button', class: 'bouton principal' }, '📨 Envoyer à mon professeur');
  const dictee = zoneDictee(texte, etat);
  let voix = null;
  try { voix = await import('./cours/voix.js'); await voix.preparerVoix(); } catch { voix = null; }
  const ecouter = voix?.voixDisponible() ? h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () =>
    voix.lireTexte(`Contester la question. ${simple(q.question)}. Qu'est-ce qui ne va pas ? ${MOTIFS.map(x => x[1]).join('. ')}.`) }, '🔊 Écouter') : null;
  const fenetre = h('dialog', { class: 'dialogue-commentaire dialogue-contester', 'aria-label': 'Contester la question' },
    h('h2', {}, '⚑ Contester la question'),
    h('blockquote', { class: 'question-contestee' }, simple(q.question)),
    h('p', { class: 'doux petit' }, 'Ton professeur recevra cette question pour la vérifier. Qu’est-ce qui ne va pas ?', ' ', ecouter),
    h('fieldset', { class: 'motifs-contester' }, h('legend', { class: 'visuellement-cache' }, 'Les motifs'), cases),
    texte, dictee, etat,
    h('div', { class: 'boutons-commentaire' }, h('button', { type: 'button', class: 'bouton secondaire', onclick: () => fenetre.close() }, 'Annuler'), envoyer));
  fenetre.addEventListener('close', () => { voix?.arreterLecture(); dictee?.arreter(); fenetre.remove(); });
  envoyer.addEventListener('click', () => {
    const motifs = cases.map(c => c.querySelector('input')).filter(i => i.checked).map(i => i.value);
    const action = actionContestation(q, { motifs, commentaire: texte.value, lieu, chapitre });
    if (!action) { etat.textContent = 'Coche au moins une case, ou écris un commentaire.'; return; }
    if (dejaContestee(action.cle)) { etat.textContent = 'Tu as déjà signalé cette question. Merci !'; return; }
    D.noterAction(action);
    envoyer.disabled = true;
    etat.textContent = 'Merci ! Ton professeur va regarder cette question. ✅';
    if (bouton) marquerFait(bouton);
    document.querySelectorAll('.bouton-contester').forEach(b => { if (b !== bouton && b.dataset.cle === action.cle) marquerFait(b); });
    setTimeout(() => fenetre.open && fenetre.close(), 1800);
  });
  document.body.append(fenetre);
  fenetre.showModal();
}

// Les exercices (lancerExercice) : une icône par question pour les QCM et les « vrai ou faux », sinon une pour l'exercice.
export function iconesExercice(zone, exercice, lieu = 'exercice') {
  if (!exercice?.id || !D.codeConnecte() || D.lectureSeule()) return;
  const d = exercice.donnees ?? {};
  const parQuestion = exercice.type === 'qcm' ? [zone.querySelectorAll('.ex-qcm'), d.questions ?? []]
    : exercice.type === 'vraifaux' ? [zone.querySelectorAll('.ex-vf'), (d.affirmations ?? []).map(a => ({ question: `Vrai ou faux : ${a.texte}`, choix: ['Vrai', 'Faux'], bonne: a.vrai ? 0 : 1 }))]
      : null;
  if (parQuestion && parQuestion[0].length === parQuestion[1].length) {
    parQuestion[0].forEach((el, n) => {
      const q = parQuestion[1][n];
      const b = boutonContester({ ...q, bonne: Number.isInteger(q.bonne) ? q.bonne : q.bonnes?.length === 1 ? q.bonnes[0] : null, cle: `exercice:${exercice.id}#${n}` }, { lieu });
      if (b) (el.querySelector(':scope > legend, :scope > .phrase') ?? el).append(' ', b);
    });
    return;
  }
  const b = boutonContester({ question: exercice.titre ?? exercice.consigne ?? exercice.id, cle: `exercice:${exercice.id}` }, { lieu });
  if (b) { b.classList.add('pour-exercice'); b.textContent = b.disabled ? '⚑ Signalé' : '⚑ Contester cet exercice'; zone.append(b); }
}
