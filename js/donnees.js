// Les données du site.
// - Le contenu (classe, cours, exercices) : des fichiers .json dans « contenu/ », écrits par le professeur.
// - Le travail des élèves : pour la MAQUETTE, gardé dans ce navigateur (localStorage).
//   Plus tard, ce même fichier enverra chaque action à Firebase, puis à l'Atelier. Le reste du site ne changera pas.

// « no-cache » : le navigateur redemande toujours au site si le fichier a changé (sinon, après une mise en ligne,
// les élèves gardaient les anciens cours jusqu'à 10 minutes, même après Ctrl+F5 — constaté le 26/11).
const cache = new Map();
export async function lireJSON(chemin) {
  if (!cache.has(chemin)) cache.set(chemin, fetch(`contenu/${chemin}`, { cache: 'no-cache' }).then(r => {
    if (!r.ok) throw new Error(`Fichier introuvable : ${chemin}`);
    return r.json();
  }));
  return cache.get(chemin);
}

// ——— Petite mémoire du navigateur (protégée si elle est bloquée) ———
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, valeur) => { try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch { /* mémoire indisponible : le site marche quand même */ } };

// ——— Exercices validés par le professeur (page « Vérifier un cours et ses exercices ») ———
// Gardés dans ce navigateur ET envoyés à l'Atelier, signés avec la clé du professeur (exercices-prof.js, 04/12/2026).
// L'Atelier les garde (avec leur historique) et les renvoie avec le cours : champ « exercices_prof » du cours.
// Un exercice retiré ici est noté dans « site.retires » (pour le cacher tout de suite, avant le prochain envoi du cours).
export const exercicesValides = () => lire('site.valides', {});            // { coursId: [exercice, …] }
const retires = () => lire('site.retires', {});                            // { coursId: [id, …] }
const versAtelier = (op, coursId, x) => import('./exercices-prof.js').then(m => m.envoyerExerciceProf(op, coursId, x)).catch(() => 'pas-envoyee');
export function validerExercice(coursId, ex) {
  const tous = exercicesValides();
  tous[coursId] = [...(tous[coursId] ?? []).filter(x => x.id !== ex.id), ex];
  ecrire('site.valides', tous);
  const r = retires(); if (r[coursId]?.includes(ex.id)) { r[coursId] = r[coursId].filter(x => x !== ex.id); ecrire('site.retires', r); }
  return versAtelier('valider', coursId, ex);
}
export function retirerExercice(coursId, id) {
  const tous = exercicesValides();
  tous[coursId] = (tous[coursId] ?? []).filter(x => x.id !== id);
  ecrire('site.valides', tous);
  const r = retires(); r[coursId] = [...new Set([...(r[coursId] ?? []), id])]; ecrire('site.retires', r);
  return versAtelier('retirer', coursId, id);
}
// Les exercices ajoutés par le professeur à un cours : ceux venus de l'Atelier avec le cours, plus ceux validés ici
// (ceux d'ici gagnent : version plus récente), sans les retirés.
// Rangés selon l'ordre choisi par le professeur (« ordre », flèches ↑ ↓ : idée 84, 09/12/2026) ; sans ordre, à la suite.
export function exercicesAjoutes(c) {
  const locaux = exercicesValides()[c.id] ?? [];
  const caches = new Set([...(retires()[c.id] ?? []), ...locaux.map(x => x.id)]);
  return [...(c.exercices_prof ?? []).filter(x => x?.id && !caches.has(x.id)), ...locaux]
    .sort((a, b) => (Number.isFinite(a.ordre) ? a.ordre : 1e9) - (Number.isFinite(b.ordre) ? b.ordre : 1e9));
}
// Déplacer un exercice d'un cran dans SA liste (même partie, même endroit) : chacun reçoit son rang, et ceux qui
// changent de rang repartent vers l'Atelier (signés, comme une modification). sens : -1 (monter) ou +1 (descendre).
export function deplacerExercice(coursId, liste, i, sens) {
  const j = i + sens;
  if (j < 0 || j >= liste.length) return;
  const l = [...liste];
  [l[i], l[j]] = [l[j], l[i]];
  l.forEach((x, rang) => { if (x.ordre !== rang) validerExercice(coursId, { ...x, ordre: rang }); });
}
// Les propositions automatiques refusées par le professeur (« ✕ Refuser ») : elles ne reviennent plus, sur ce navigateur.
const clePropo = ex => `${ex.type}|${ex.partie ?? ''}|${ex.apres ?? ''}|${ex.titre ?? ''}`;   // pas l'id : il change à chaque calcul
export const propositionRefusee = (coursId, ex) => (lire('site.propsRefusees', {})[coursId] ?? []).includes(clePropo(ex));
export function refuserProposition(coursId, ex) {
  const tous = lire('site.propsRefusees', {});
  tous[coursId] = [...new Set([...(tous[coursId] ?? []), clePropo(ex)])];
  ecrire('site.propsRefusees', tous);
}
export function remettreLesPropositions(coursId) {
  const tous = lire('site.propsRefusees', {});
  delete tous[coursId];
  ecrire('site.propsRefusees', tous);
}
export const nbPropositionsRefusees = coursId => (lire('site.propsRefusees', {})[coursId] ?? []).length;
// Les choix du professeur sur les questions des JEUX d'un cours (banque-jeux, idée 84) : un « exercice » à part,
// marqué banqueJeux, qui voyage par le même chemin (Atelier, historique, retour avec le cours) mais n'est jamais
// montré comme un exercice du cours.
export const choixBanqueJeux = c => exercicesAjoutes(c).find(x => x.banqueJeux) ?? null;
const venusDeLAtelier = new Map();   // id → exercice (champ exercices_prof des cours déjà lus)
const valideParId = id => Object.values(exercicesValides()).flat().find(x => x.id === id) ?? venusDeLAtelier.get(id);

export const sommaire = () => lireJSON('index.json');
// La VRAIE classe, préparée par l'Atelier (classe-reelle.json, gardée hors de git) ; sinon la classe fictive de la maquette.
export const classe = async () => lireJSON('classe-reelle.json').catch(async () => lireJSON((await sommaire()).classe));
// En lisant le village, on garde aussi les demandes de documents envoyées par l'Atelier (idée 238) : la tempête en a besoin.
let demandesDuVillage = [];
export const village = async () => {
  const v = await lireJSON((await sommaire()).village ?? 'village.json');
  demandesDuVillage = (v?.batiments?.find(b => b.id === 'admin')?.demandes ?? [])
    .filter(d => d && typeof d.document === 'string' && typeof d.date === 'string')
    .map(d => ({ ...d, atelier: true }));
  return v;
};
// Le cours tel qu'il est écrit, plus les exercices validés (ajoutés à la fin de la liste).
// Un cours au format de l'éditeur de l'Atelier (« blocs ») reçoit aussi ses « parties » (une par titre de niveau 1),
// et l'exercice de compréhension de chaque partie est ajouté en tête de la liste des exercices.
// Les titres écrits TOUT EN MAJUSCULES dans Word (« LES MATERIELS MANUELS… ») sont remis en minuscules, avec leurs
// accents (demande d'Anthony, 27/11/2026). Les titres déjà écrits normalement ne changent pas.
const ACCENTS = { materiel: 'matériel', materiels: 'matériels', differents: 'différents', differentes: 'différentes', desherbage: 'désherbage',
  amenagement: 'aménagement', amenagements: 'aménagements', vegetaux: 'végétaux', vegetal: 'végétal', entraine: 'entraîne', securite: 'sécurité', elagage: 'élagage', etre: 'être' };
function accentuer(texte) {
  const mots = texte.replace(/[a-z]+/g, m => ACCENTS[m] ?? m);
  return mots.replace(/ a (?=[a-zé]+(ir|er|re)( |$))/g, ' à ');
}
export function titreLisible(t) {
  let s = String(t ?? '').trim();
  if (s && s === s.toUpperCase() && /[A-Z]{3}/.test(s)) s = s.toLowerCase();
  s = accentuer(s);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export async function cours(id) {
  const brut = await lireJSON(`cours/${id}.json`);
  const c = { ...brut, titre: titreLisible(brut.titre), titreCourt: brut.titreCourt ? titreLisible(brut.titreCourt) : brut.titreCourt };
  for (const x of c.exercices_prof ?? []) if (x?.id) venusDeLAtelier.set(x.id, x);
  const valides = exercicesAjoutes(c).filter(x => !x.banqueJeux).map(x => x.id);
  if (!c.blocs) return { ...c, exercices: [...(c.exercices ?? []), ...valides] };
  const { decouper, htmlDesBlocs } = await import('./cours/blocs.js');
  const { parties } = decouper(c.blocs);
  const controles = parties.map(p => p.controle).filter(Boolean);
  return { ...c, controles, parties: parties.map(p => ({ titre: p.titre, html: htmlDesBlocs(p.blocs), controle: p.controle })),
    exercices: [...controles, ...(c.exercices ?? []), ...valides] };
}
export const exercice = async id => valideParId(id) ?? lireJSON(`exercices/${id}.json`);
export async function tousLesCours() { return (await Promise.all((await sommaire()).cours.map(cours))).filter(c => visiblePour(c)); }
// Un cours ou un document réservé à certains élèves par le professeur (« pour » : leurs codes ; idée 114, 03/12/2026).
// Le professeur voit tout ; quand il regarde l'espace d'un élève, il voit ce que cet élève voit.
export const visiblePour = (x, code = codeConnecte()) => !Array.isArray(x?.pour) || !x.pour.length || code === CODE_PROF || (!!code && x.pour.includes(code));

// ——— Connexion : le code élève et son mot de passe (demande d'Anthony, 23/11/2026) ———
// Le mot de passe (5 caractères + 4 chiffres) est créé et modifiable dans l'Atelier. Le site ne connaît que son
// EMPREINTE : SHA-256 de « sel:CODE:mot de passe » (même calcul que l'Atelier, app/main/mot-de-passe.js).
// Un élève sans empreinte (ancienne classe) entre encore avec son code seul.
// Pendant que le professeur regarde l'espace d'un élève, c'est cet élève qui est « connecté » (dans cet onglet seulement).
export const codeConnecte = () => regard()?.code ?? lire('site.code', null);
async function empreinte(sel, code, motDePasse) {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${sel}:${code}:${motDePasse}`));
  return [...new Uint8Array(octets)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// → { code } si c'est bon ; sinon { erreur: 'code' | 'mot-de-passe' }.
// Le mot de passe changé par l'élève (27/11/2026) marche tout de suite sur CET ordinateur ; ailleurs, quand l'Atelier
// a renvoyé la classe sur le site (empreinte à jour dans classe-reelle.json).
const empreintesLocales = () => lire('site.mdpLocal', {});
export function retenirNouveauMotDePasse(code, emp) { ecrire('site.mdpLocal', { ...empreintesLocales(), [code]: emp }); }
export { empreinte as empreinteMotDePasse };
// Vérifie un code et un mot de passe SANS changer qui est connecté (coéquipier sur le même ordinateur).
export async function verifierMotDePasse(saisie, motDePasse = '') {
  const code = String(saisie ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const c = await classe();
  const eleve = c.eleves.find(e => e.code === code);
  if (!eleve) return { erreur: 'code' };
  if (eleve.empreinte) {
    const emp = await empreinte(c.sel ?? '', code, String(motDePasse).trim());
    if (emp !== eleve.empreinte && emp !== empreintesLocales()[code]) return { erreur: 'mot-de-passe' };
  }
  return { code, eleve };
}
// → { code } si c'est bon ; sinon { erreur: 'code' | 'mot-de-passe' }.
export async function connecter(saisie, motDePasse = '') {
  const r = await verifierMotDePasse(saisie, motDePasse);
  if (r.erreur) return r;
  const { cleEspace, memoriserEspace } = await import('./en-commun.js');
  memoriserEspace(r.code, await cleEspace(r.code, motDePasse));
  return ouvrirSession(r.code);
}
// La carte « connexion automatique » (élèves en difficulté, 27/11/2026) : #/carte/CODE.jeton ; le site ne connaît que
// l'empreinte du jeton (« auto » dans la classe). Le professeur peut la désactiver (nouveau jeton) dans l'Atelier.
export async function connecterParCarte(code, jeton) {
  const c = await classe();
  const eleve = c.eleves.find(e => e.code === code);
  if (!eleve?.auto || !jeton) return { erreur: 'carte' };
  if ((await empreinte(`auto:${c.sel ?? ''}`, code, jeton)) !== eleve.auto) return { erreur: 'carte' };
  const { cleEspace, memoriserEspace } = await import('./en-commun.js');
  memoriserEspace(code, await cleEspace(code, jeton, { carte: true }));
  return ouvrirSession(code);
}
function ouvrirSession(code) {
  ecrire('site.code', code);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:connexion'));   // ses réglages d'affichage
  import('./en-commun.js').then(m => m.rapatrier(code)).catch(() => 0);                          // son travail des autres ordinateurs
  return { code };
}
export const infosEleve = async code => (await classe()).eleves.find(e => e.code === code) ?? null;
export const deconnecter = () => { try { const code = codeConnecte(); localStorage.removeItem('site.code'); const t = lire('site.espaces', {}); delete t[code]; ecrire('site.espaces', t); } catch { /* rien */ } };

// ——— Le journal des actions des élèves ———
// Chaque action a un numéro unique : plus tard, l'Atelier ne la recevra jamais deux fois.
const numero = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`);
// Le journal de CET appareil. Pendant un regard du professeur, journal() donne celui de l'élève regardé (chargé de
// son espace en ligne) ; tout ce qui ÉCRIT sur l'appareil utilise journalLocal(), pour ne jamais mélanger les deux.
export const journalLocal = () => lire('site.journal', []);
export const journal = () => regard()?.actions ?? journalClasseVisible() ?? journalLocal();
// Les VRAIS résultats de la classe (espace professeur, 09/12/2026) : le travail en ligne de tous les élèves, lu par
// pages/resultats-classe.js. Gardé en mémoire seulement, et utilisé uniquement sur la page de l'espace professeur.
let journalClasse = null;
export const montrerJournalClasse = actions => { journalClasse = actions ?? null; };
function journalClasseVisible() {
  if (!journalClasse || !profOuvertIci()) return null;
  return typeof location !== 'undefined' && location.hash.startsWith('#/prof') ? journalClasse : null;
}
// codes : les élèves dans l'espace en ligne desquels l'action est AUSSI rangée (les joueurs d'une partie ; 27/11/2026).
export function noterAction(action, { codes = null } = {}) {
  // Le professeur regarde sans intervenir : rien n'est enregistré (03/12/2026).
  // Idée 324 : dans le mode professeur (pas chez un élève), un végétal planté par l'exercice, fait ou passé, est bien planté
  // (compte de test, rien n'est envoyé). Sans cela le professeur faisait l'exercice pour rien.
  // Idem pour les boutons du panneau « Compte de test » (agrandir, faire passer le temps), marqués outilTest.
  const plantationProf = !regard() && ((action.type === 'plantation' && !!action.facon) || action.outilTest === true
    || action.type === 'batiment-achat' || action.type === 'batiment-choix' || action.type === 'duel-achat' || action.type === 'duel-tenue');      // idée 323 : un bâtiment acheté ou posé, pour voir l'animation
  if (lectureSeule() && !plantationProf) {
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:bloque'));
    return { ...action, bloquee: true };
  }
  const r = regard();
  if (r) {   // Intervention du professeur dans l'espace d'un élève (après confirmation) : au nom de l'élève, signée.
    const entree = { id: numero(), code: r.code, date: new Date().toISOString(), ...action, par: 'professeur' };
    ecrireSession('site.regard', { ...r, actions: [...r.actions, entree] });
    import('./en-commun.js').then(m => m.envoyerIntervention(entree, r.cle)).catch(() => null);
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:intervention', { detail: entree }));
    return entree;
  }
  const entree = { id: numero(), code: codeConnecte(), date: new Date().toISOString(), ...action };
  ecrire('site.journal', [...journalLocal(), entree]);
  import('./en-commun.js').then(m => m.partagerAction(entree, codes ?? [entree.code])).catch(() => null);
  // File d'attente pour l'envoi automatique (en-ligne.js) ; jamais pour le mode professeur (essais).
  if (!estToutDebloque(entree.code)) ecrire('site.aEnvoyer', [...lire('site.aEnvoyer', []), entree.id]);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:action', { detail: entree }));
  return entree;
}
// Le travail rapatrié des autres ordinateurs (espace en ligne de l'élève) : ajouté s'il manque (même numéro = même action).
export function ajouterAuJournal(liste) {
  const actuel = journalLocal(), ids = new Set(actuel.map(a => a.id));
  const nouvelles = (liste ?? []).filter(a => a?.id && !ids.has(a.id));
  if (!nouvelles.length) return 0;
  ecrire('site.journal', [...actuel, ...nouvelles].sort((a, b) => String(a.date).localeCompare(String(b.date))));
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:journal', { detail: nouvelles.length }));
  return nouvelles.length;
}
export const actionsDe = code => journal().filter(a => a.code === code);
// Les parties du terrain de pétanque : notées une seule fois, au nom des deux joueurs (champ « joueurs »).
export const toutesLesParties = () => journal().filter(a => a.type === 'partie');
export const partiesDe = code => toutesLesParties().filter(p => p.joueurs?.includes(code));
// Les parties en COOPÉRATION (l'équipe contre le jeu) : notées à part, elles ne comptent pas pour le classement.
export const partiesCoopDe = code => journal().filter(a => a.type === 'partie-coop' && a.joueurs?.includes(code));
export const effacerJournal = () => ecrire('site.journal', []);
// Compte de test du professeur (code commençant par TEST) : feuilles illimitées, et on peut l'effacer pour repartir de zéro.
export const estCompteTest = code => /^TEST/.test(code ?? '');
// Le MODE PROFESSEUR « tout débloqué » (demande d'Anthony, 30/11/2026) : ouvert depuis l'espace professeur, pour voir
// tout le site comme un élève, sans rien avoir à valider (toutes les parties des cours, le mode évaluation, tout le
// village). C'est un compte de test : rien n'est envoyé à l'Atelier ni rangé en ligne, il ne compte dans aucun classement.
export const CODE_PROF = 'TESTPROF';
// Seulement si l'espace professeur a été ouvert dans cet onglet (identifiant + mot de passe, prof-acces.js).
const profOuvertIci = () => { try { return sessionStorage.getItem('site.prof') === '1'; } catch { return false; } };
export const estToutDebloque = code => code === CODE_PROF && profOuvertIci();
export const ouvrirModeProf = () => { fermerRegard(); return ouvrirSession(CODE_PROF); };   // s'ouvre en consultation
export function effacerActionsDe(code) { if (estCompteTest(code)) ecrire('site.journal', journalLocal().filter(a => a.code !== code)); }

// ——— Le professeur REGARDE (demande d'Anthony, 03/12/2026) ———
// Dans le mode professeur, ou dans l'espace d'un élève choisi dans l'espace professeur, on navigue en CONSULTATION :
// rien n'est enregistré, les visites guidées ne s'ouvrent pas. « Intervenir » (après confirmation) permet d'agir :
// dans le mode professeur, comme avant (essais sur cet appareil) ; dans l'espace d'un élève, au nom de l'élève, signé
// « par: professeur », rangé dans son espace en ligne et envoyé à l'Atelier. Tout est gardé dans CET ONGLET seulement
// (sessionStorage) : en le fermant, ou en revenant à l'espace professeur, on sort du regard.
const lireSession = (cle, d) => { try { return JSON.parse(sessionStorage.getItem(cle)) ?? d; } catch { return d; } };
const ecrireSession = (cle, v) => { try { if (v == null) sessionStorage.removeItem(cle); else sessionStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };
// { code, cle (adresse de son espace, ou null), actions, source: 'en-ligne' | 'appareil', le }
export function regard() { return profOuvertIci() ? lireSession('site.regard', null) : null; }
export function ouvrirRegard(r) { ecrireSession('site.regard', r); ecrireSession('site.intervention', null); }
export function fermerRegard() { ecrireSession('site.regard', null); ecrireSession('site.intervention', null); }
export const profRegarde = () => profOuvertIci() && (!!lireSession('site.regard', null) || lire('site.code', null) === CODE_PROF);
export const enIntervention = () => profRegarde() && lireSession('site.intervention', false) === true;
export const lectureSeule = () => profRegarde() && !enIntervention();
export const changerIntervention = oui => ecrireSession('site.intervention', oui ? true : null);

// ——— Ce qu'on en déduit pour un élève ———
export function partiesLues(code, coursId) {
  return new Set(actionsDe(code).filter(a => a.type === 'lecture' && a.cours === coursId).map(a => a.partie));
}
export function meilleursResultats(code) {          // exercice → meilleur pourcentage, nombre d'essais
  const res = new Map();
  for (const a of actionsDe(code)) {
    if (a.type !== 'exercice') continue;
    const pct = a.max ? Math.round((a.score / a.max) * 100) : 0;
    const avant = res.get(a.exercice) ?? { pct: 0, essais: 0 };
    res.set(a.exercice, { pct: Math.max(avant.pct, pct), essais: avant.essais + 1 });
  }
  return res;
}
// ——— Documents administratifs demandés par le professeur (la tempête souffle tant qu'ils ne sont pas consultés) ———
// MAQUETTE : la demande est gardée dans ce navigateur. Plus tard : envoyée par l'Atelier, pour une classe ou un élève.
const demandesLocales = () => lire('site.demandes', []);          // [{ id, document, date, message, rendre }] (maquette, espace prof du site)
// Les demandes qui concernent cet élève : celles de l'Atelier (village.json, idée 238 ; sans « codes » = toute la classe)
// et celles faites dans ce navigateur. Sans code : toutes (page du professeur).
export const concerne = (d, code) => !code || !Array.isArray(d.codes) || d.codes.includes(code);
export const demandesDocuments = code => [...demandesDuVillage.filter(d => concerne(d, code)), ...demandesLocales()];
// rendre : l'élève doit DÉPOSER le document (photo ou PDF, idée 179) ; sinon il suffit de l'ouvrir.
export function demanderDocument(document, message = '', rendre = false) {
  const d = { id: numero(), document, date: new Date().toISOString(), message, ...(rendre ? { rendre: true } : {}) };
  ecrire('site.demandes', [...demandesLocales().filter(x => x.document !== document), d]);
  return d;
}
export const annulerDemande = document => ecrire('site.demandes', demandesLocales().filter(x => x.document !== document));
// Les demandes qu'un élève n'a pas encore consultées (une consultation compte si elle est postérieure à la demande).
// Pour un document à rendre, seul un dépôt calme la tempête.
export function demandesEnAttente(code) {
  const actions = actionsDe(code);
  return demandesDocuments(code).filter(d => !actions.some(v => v.type === (d.rendre ? 'document-depose' : 'document-vu') && v.document === d.document && v.date >= d.date));
}
// Les documents déposés par un élève (idée 179), du plus récent au plus ancien.
export const depotsDe = (code, document) => actionsDe(code).filter(a => a.type === 'document-depose' && a.document === document).reverse();
export const consulterDocument = document => noterAction({ type: 'document-vu', document });

export const evaluationRendue = (code, evaluationId) => actionsDe(code).filter(a => a.type === 'evaluation' && a.evaluation === evaluationId).at(-1) ?? null;
