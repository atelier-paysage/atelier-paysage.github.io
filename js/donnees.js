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

// ——— Exercices validés par le professeur (propositions automatiques ou demandés à Claude) ———
// MAQUETTE : gardés dans ce navigateur (et téléchargeables en fichier). Plus tard : enregistrés dans l'Atelier.
export const exercicesValides = () => lire('site.valides', {});            // { coursId: [exercice, …] }
export function validerExercice(coursId, ex) {
  const tous = exercicesValides();
  tous[coursId] = [...(tous[coursId] ?? []).filter(x => x.id !== ex.id), ex];
  ecrire('site.valides', tous);
}
export function retirerExercice(coursId, id) {
  const tous = exercicesValides();
  tous[coursId] = (tous[coursId] ?? []).filter(x => x.id !== id);
  ecrire('site.valides', tous);
}
const valideParId = id => Object.values(exercicesValides()).flat().find(x => x.id === id);

export const sommaire = () => lireJSON('index.json');
// La VRAIE classe, préparée par l'Atelier (classe-reelle.json, gardée hors de git) ; sinon la classe fictive de la maquette.
export const classe = async () => lireJSON('classe-reelle.json').catch(async () => lireJSON((await sommaire()).classe));
export const village = async () => lireJSON((await sommaire()).village ?? 'village.json');
// Le cours tel qu'il est écrit, plus les exercices validés (ajoutés à la fin de la liste).
// Un cours au format de l'éditeur de l'Atelier (« blocs ») reçoit aussi ses « parties » (une par titre de niveau 1),
// et l'exercice de compréhension de chaque partie est ajouté en tête de la liste des exercices.
export async function cours(id) {
  const c = await lireJSON(`cours/${id}.json`);
  const valides = (exercicesValides()[id] ?? []).map(x => x.id);
  if (!c.blocs) return { ...c, exercices: [...(c.exercices ?? []), ...valides] };
  const { decouper, htmlDesBlocs } = await import('./cours/blocs.js');
  const { parties } = decouper(c.blocs);
  const controles = parties.map(p => p.controle).filter(Boolean);
  return { ...c, controles, parties: parties.map(p => ({ titre: p.titre, html: htmlDesBlocs(p.blocs), controle: p.controle })),
    exercices: [...controles, ...(c.exercices ?? []), ...valides] };
}
export const exercice = async id => valideParId(id) ?? lireJSON(`exercices/${id}.json`);
export async function tousLesCours() { return Promise.all((await sommaire()).cours.map(cours)); }

// ——— Connexion : le code élève et son mot de passe (demande d'Anthony, 23/11/2026) ———
// Le mot de passe (5 caractères + 4 chiffres) est créé et modifiable dans l'Atelier. Le site ne connaît que son
// EMPREINTE : SHA-256 de « sel:CODE:mot de passe » (même calcul que l'Atelier, app/main/mot-de-passe.js).
// Un élève sans empreinte (ancienne classe) entre encore avec son code seul.
export const codeConnecte = () => lire('site.code', null);
async function empreinte(sel, code, motDePasse) {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${sel}:${code}:${motDePasse}`));
  return [...new Uint8Array(octets)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// → { code } si c'est bon ; sinon { erreur: 'code' | 'mot-de-passe' }.
export async function connecter(saisie, motDePasse = '') {
  const code = String(saisie ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const c = await classe();
  const eleve = c.eleves.find(e => e.code === code);
  if (!eleve) return { erreur: 'code' };
  if (eleve.empreinte && (await empreinte(c.sel ?? '', code, String(motDePasse).trim())) !== eleve.empreinte) return { erreur: 'mot-de-passe' };
  ecrire('site.code', code);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:connexion'));   // ses réglages d'affichage
  return { code };
}
export const infosEleve = async code => (await classe()).eleves.find(e => e.code === code) ?? null;
export const deconnecter = () => { try { localStorage.removeItem('site.code'); } catch { /* rien */ } };

// ——— Le journal des actions des élèves ———
// Chaque action a un numéro unique : plus tard, l'Atelier ne la recevra jamais deux fois.
const numero = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`);
export const journal = () => lire('site.journal', []);
export function noterAction(action) {
  const entree = { id: numero(), code: codeConnecte(), date: new Date().toISOString(), ...action };
  ecrire('site.journal', [...journal(), entree]);
  // File d'attente pour l'envoi automatique (en-ligne.js) : ne sert que le jour où l'envoi sera activé.
  ecrire('site.aEnvoyer', [...lire('site.aEnvoyer', []), entree.id]);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:action', { detail: entree }));
  return entree;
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
export function effacerActionsDe(code) { if (estCompteTest(code)) ecrire('site.journal', journal().filter(a => a.code !== code)); }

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
export const demandesDocuments = () => lire('site.demandes', []);          // [{ id, document, date, message }]
export function demanderDocument(document, message = '') {
  const d = { id: numero(), document, date: new Date().toISOString(), message };
  ecrire('site.demandes', [...demandesDocuments().filter(x => x.document !== document), d]);
  return d;
}
export const annulerDemande = document => ecrire('site.demandes', demandesDocuments().filter(x => x.document !== document));
// Les demandes qu'un élève n'a pas encore consultées (une consultation compte si elle est postérieure à la demande).
export function demandesEnAttente(code) {
  const vus = actionsDe(code).filter(a => a.type === 'document-vu');
  return demandesDocuments().filter(d => !vus.some(v => v.document === d.document && v.date >= d.date));
}
export const consulterDocument = document => noterAction({ type: 'document-vu', document });

export const evaluationRendue = (code, evaluationId) => actionsDe(code).filter(a => a.type === 'evaluation' && a.evaluation === evaluationId).at(-1) ?? null;
