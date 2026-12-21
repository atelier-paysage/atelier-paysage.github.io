// Ma formation (idée 235) : la connexion au compte Firebase d'Anthony et la lecture / écriture de SES documents
// Firestore (formation/{uid}/…), par l'API web de Google, sans bibliothèque à télécharger (comme js/en-ligne.js).
// - Anthony tape lui-même son e-mail et son mot de passe Firebase (le même compte que l'Atelier). Le mot de passe n'est
//   JAMAIS gardé : seulement la « clé de session » que donne Google (pour rester connecté sur son téléphone).
// - Ce sont les règles Firestore (docs/firebase-regles.txt, bloc « MA FORMATION ») qui protègent les données : un autre
//   compte, un élève ou un invité reçoit un refus de Google.
// - Sur l'ordinateur d'essai (localhost), si le serveur d'essai répond (outils/essai-formation.mjs), on parle à un
//   FAUX Firebase avec des données fictives : rien ne part vers Google.
import { reglageEnLigne, versFirestore, depuisFirestore } from '../en-ligne.js';

const GOOGLE = { auth: 'https://identitytoolkit.googleapis.com/v1', jeton: 'https://securetoken.googleapis.com/v1/token', firestore: 'https://firestore.googleapis.com/v1' };
const CLE_SESSION = 'formation.session';
let bases = null, reglage = null, jetonMemoire = null, expire = 0;

// « Rester connecté » : la session est gardée sur l'appareil (localStorage) ; sinon, seulement le temps de l'onglet.
const lireSession = () => { try { return JSON.parse(localStorage.getItem(CLE_SESSION) ?? sessionStorage.getItem(CLE_SESSION)) ?? null; } catch { return null; } };
function ecrireSession(s) {
  try {
    localStorage.removeItem(CLE_SESSION); sessionStorage.removeItem(CLE_SESSION);
    if (s) (s.resterConnecte ? localStorage : sessionStorage).setItem(CLE_SESSION, JSON.stringify(s));
  } catch { /* rien */ }
}
// La session ne garde que : e-mail, uid, clé de session (refresh token), « rester connecté ».
export const session = () => lireSession();
export const estLocal = () => ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname);

// Pour les essais (tests et serveur d'essai) : d'autres adresses que celles de Google.
export function utiliserBases(b, r = null) { bases = b; if (r) reglage = r; jetonMemoire = null; expire = 0; }
async function lesBases() {
  if (bases) return bases;
  if (estLocal()) {
    try { const rep = await fetch('_essai-formation/bases.json', { cache: 'no-store' }); if (rep.ok) return (bases = { ...(await rep.json()), essai: true }); } catch { /* pas de serveur d'essai */ }
  }
  return (bases = GOOGLE);
}
export const enEssai = async () => !!(await lesBases()).essai;
async function leReglage() {
  if (!reglage) reglage = await reglageEnLigne();
  if (!reglage?.projet || !reglage?.cle) throw new Error('Le site n\'est pas relié à Firebase (contenu/en-ligne.json).');
  return reglage;
}

const MESSAGES = {
  INVALID_LOGIN_CREDENTIALS: 'E-mail ou mot de passe incorrect.', INVALID_PASSWORD: 'Mot de passe incorrect.', EMAIL_NOT_FOUND: 'E-mail ou mot de passe incorrect.',
  INVALID_EMAIL: 'Adresse e-mail invalide.', USER_DISABLED: 'Ce compte Firebase est désactivé.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Trop d\'essais : attendez quelques minutes.',
  TOKEN_EXPIRED: 'Session expirée : reconnectez-vous.', INVALID_REFRESH_TOKEN: 'Session expirée : reconnectez-vous.', USER_NOT_FOUND: 'Session expirée : reconnectez-vous.',
  PERMISSION_DENIED: 'Firebase refuse l\'accès : ce compte n\'est pas celui de « Ma formation ».',
};
export class ErreurFirebase extends Error {
  constructor(code, statut) { super(MESSAGES[String(code).split(' ')[0]] ?? String(code)); this.code = String(code).split(' ')[0]; this.statut = statut; }
}
async function appeler(url, options) {
  let rep;
  try { rep = await fetch(url, options); } catch { throw new ErreurFirebase('HORS_LIGNE', 0); }
  const corps = await rep.json().catch(() => ({}));
  if (!rep.ok) throw new ErreurFirebase(corps?.error?.status === 'PERMISSION_DENIED' ? 'PERMISSION_DENIED' : (corps?.error?.status ?? corps?.error?.message ?? `ERREUR_${rep.status}`), rep.status);
  return corps;
}

export async function seConnecter(email, motDePasse, resterConnecte = true) {
  const b = await lesBases(), r = await leReglage();
  const rep = await appeler(`${b.auth}/accounts:signInWithPassword?key=${encodeURIComponent(r.cle)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: String(email ?? '').trim(), password: String(motDePasse ?? ''), returnSecureToken: true }) });
  jetonMemoire = rep.idToken; expire = Date.now() + (Number(rep.expiresIn) - 60) * 1000;
  const s = { email: rep.email ?? String(email).trim(), uid: rep.localId, refresh: rep.refreshToken, resterConnecte: !!resterConnecte };
  ecrireSession(s);
  return s;
}
export function seDeconnecter() { ecrireSession(null); jetonMemoire = null; expire = 0; }
async function jeton() {
  if (jetonMemoire && Date.now() < expire) return jetonMemoire;
  const s = lireSession();
  if (!s?.refresh) throw new ErreurFirebase('TOKEN_EXPIRED', 401);
  const b = await lesBases(), r = await leReglage();
  const rep = await appeler(`${b.jeton}?key=${encodeURIComponent(r.cle)}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refresh)}` });
  jetonMemoire = rep.id_token; expire = Date.now() + (Number(rep.expires_in) - 60) * 1000;
  if (rep.refresh_token && rep.refresh_token !== s.refresh) ecrireSession({ ...s, refresh: rep.refresh_token });
  return jetonMemoire;
}

// L'adresse d'un document de la formation d'Anthony : formation/{uid}/<suite>.
async function adresse(suite = '') {
  const b = await lesBases(), r = await leReglage(), s = lireSession();
  if (!s?.uid) throw new ErreurFirebase('TOKEN_EXPIRED', 401);
  const chemin = ['formation', s.uid, ...String(suite).split('/').filter(Boolean)].map(encodeURIComponent).join('/');
  return `${b.firestore}/projects/${encodeURIComponent(r.projet)}/databases/(default)/documents/${chemin}`;
}

// Lire un document : { donnees (le JSON), maj, empreinte, version (updateTime de Firestore) }, ou null s'il n'existe pas.
export async function lireDocument(suite) {
  const url = await adresse(suite);
  try {
    const doc = await appeler(url, { headers: { Authorization: `Bearer ${await jeton()}` } });
    const f = depuisFirestore({ mapValue: { fields: doc.fields ?? {} } });
    return { donnees: f.json ? JSON.parse(f.json) : null, maj: f.maj ?? null, empreinte: f.empreinte ?? null, version: doc.updateTime ?? null };
  } catch (e) { if (e.statut === 404) return null; throw e; }
}

// Écrire un document, avec une condition : version = updateTime lu (« seulement si personne n'a écrit depuis »),
// version = null (« seulement s'il n'existe pas encore »), version = undefined (sans condition : les séances).
// Rend la nouvelle version, ou 'conflit' si la condition n'est pas remplie.
export async function ecrireDocument(suite, donnees, { maj, empreinte, version } = {}) {
  let url = await adresse(suite);
  if (version === null) url += '?currentDocument.exists=false';
  else if (version) url += `?currentDocument.updateTime=${encodeURIComponent(version)}`;
  const champs = { json: JSON.stringify(donnees), maj: maj ?? new Date().toISOString(), ...(empreinte ? { empreinte } : {}) };
  try {
    const doc = await appeler(url, { method: 'PATCH', headers: { Authorization: `Bearer ${await jeton()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: versFirestore(champs).mapValue.fields }) });
    return doc.updateTime ?? true;
  } catch (e) {
    if (version !== undefined && (['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED', 'NOT_FOUND'].includes(e.code) || [404, 409].includes(e.statut))) return 'conflit';
    throw e;
  }
}
