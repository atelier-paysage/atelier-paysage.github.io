// Idée 239 (18/12/2026, demande d'Anthony) : depuis l'espace professeur (« Documents demandés »), « 📖 Demander la
// lecture » ou « 📤 Demander le dépôt » d'un document du secrétariat — et l'arrêter. Avant, une demande faite ici restait
// dans ce navigateur : les élèves ne la recevaient pas. Maintenant elle part vers l'Atelier comme une action SIGNÉE avec
// la clé du professeur : { type: 'document-demande', code: 'PROF', batiment: 'admin', titre, rendre, arreter, message,
// date, signe }. L'Atelier l'écrit dans village.json et met ce fichier seul en ligne (1 à 3 minutes, si l'Atelier est
// ouvert). Même calcul de signature dans l'Atelier : app/main/export/suivi-documents-site.js.
// En attendant, la demande est gardée dans ce navigateur (« en route »).
import { envoyerUneAction } from './en-ligne.js';
import { cleProf } from './exercices-prof.js';

const EN_ROUTE = 'site.demandesEnRoute';         // { titre: { rendre, arreter, message, date } }
const ATTENTE = 'site.demandesAttente';          // actions signées pas encore parties (pas de réseau)
const lire = (cle, d) => { try { return JSON.parse(localStorage.getItem(cle)) ?? d; } catch { return d; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };

export const nettoyer = (v, max = 120) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const texteSigneDemande = a =>
  `document-demande|${a.batiment}|${a.titre}|${a.rendre ? 1 : 0}|${a.arreter ? 1 : 0}|${nettoyer(a.message)}|${a.date}`;
async function signer(cle, a) {
  const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(cle), c => c.charCodeAt(0)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texteSigneDemande(a)));
  return btoa(String.fromCharCode(...new Uint8Array(s)));
}

// La demande « en route » d'un document, tant que le site publié ne dit pas la même chose (le fichier publié fait foi).
// enLigne : la demande de village.json pour ce document (ou null).
export function enRoute(titre, enLigne) {
  const toutes = lire(EN_ROUTE, {});
  const m = toutes[titre];
  if (!m) return null;
  const arrivee = m.arreter ? !enLigne : enLigne?.date === m.date;
  const perimee = Date.now() - new Date(m.date) > 7 * 86400000;
  if (arrivee || perimee) { delete toutes[titre]; ecrire(EN_ROUTE, toutes); return null; }
  return m;
}

export async function renvoyerAttente() {
  const liste = lire(ATTENTE, []);
  if (!liste.length) return;
  const reste = [];
  for (const a of liste) if (await envoyerUneAction(a) === 'pas-envoyee') reste.push(a);
  ecrire(ATTENTE, reste);
}

// Demander (rendre : dépôt, sinon lecture) ou arrêter. Réponse : 'envoyee' | 'pas-envoyee' | 'refusee' | 'sans-cle'.
export async function envoyerDemande(titre, { rendre = false, message = '', arreter = false } = {}) {
  const k = cleProf();
  if (!k) return 'sans-cle';
  const date = new Date().toISOString();
  const a = { id: `prof-${crypto.randomUUID()}`, code: 'PROF', type: 'document-demande', batiment: 'admin', titre,
    rendre: !!rendre, arreter: !!arreter, message: nettoyer(message), date };
  a.signe = await signer(k, a);
  const toutes = lire(EN_ROUTE, {}); toutes[titre] = { rendre: a.rendre, arreter: a.arreter, message: a.message, date }; ecrire(EN_ROUTE, toutes);
  const r = await envoyerUneAction(a);
  if (r === 'pas-envoyee') ecrire(ATTENTE, [...lire(ATTENTE, []), a].slice(-100));
  if (r === 'refusee') { const t = lire(EN_ROUTE, {}); delete t[titre]; ecrire(EN_ROUTE, t); }
  return r;
}

// Le détail d'un document pour une classe : chaque élève, ses ouvertures et dépôts (les plus récents d'abord), et
// s'il a fait ce que la demande attend (ouvert, ou déposé si « à rendre ») depuis la date de la demande.
export function detailEleves(eleves, actionsDe, titre, demande = null) {
  return eleves.map(e => {
    const siens = actionsDe(e.code).filter(a => a.document === titre).slice().sort((x, y) => String(y.date).localeCompare(String(x.date)));
    const vus = siens.filter(a => a.type === 'document-vu').map(a => a.date);
    const depots = siens.filter(a => a.type === 'document-depose').map(a => ({ date: a.date, nom: a.nom ?? null }));
    const concerne = !demande || !Array.isArray(demande.codes) || demande.codes.includes(e.code);
    const attendu = demande?.rendre ? depots.map(d => d.date) : vus;
    // la PREMIÈRE fois après la demande (les dates sont rangées de la plus récente à la plus ancienne)
    return { code: e.code, concerne, vus, depots, faitLe: demande ? attendu.filter(d => d >= demande.date).at(-1) ?? null : null };
  });
}
