// L'envoi automatique des résultats des élèves (idée 19, prévu dans le plan du site) — PRÉPARÉ, PAS ACTIVÉ.
// Tant que contenu/en-ligne.json dit « actif: false » (c'est le cas aujourd'hui), RIEN ne part sur Internet :
// les actions restent dans ce navigateur, et le professeur les récupère avec « Télécharger les résultats ».
// Le jour où Anthony aura créé SON projet Firebase (offre gratuite, sans carte bancaire, voir docs/METTRE EN LIGNE.md)
// et l'aura confirmé, chaque action notée dans le journal sera envoyée à Firestore, une seule fois (numéro unique),
// et l'Atelier la récupérera tout seul. La file d'attente garde ce qui n'a pas pu partir (pas de réseau).
import * as D from './donnees.js';

const CLE_FILE = 'site.aEnvoyer';
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };

let reglage = null;
export async function reglageEnLigne() {
  if (!reglage) reglage = await D.lireJSON('en-ligne.json').catch(() => ({ actif: false }));
  return reglage;
}
export const fileAttente = () => lire(CLE_FILE, []);
export function mettreEnAttente(action) { ecrire(CLE_FILE, [...fileAttente(), action.id]); }

// Une valeur JSON → le format des documents Firestore (API REST, sans bibliothèque à télécharger).
export function versFirestore(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(versFirestore) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, versFirestore(x)])) } };
}

// Envoie ce qui attend. Ne fait rien si l'envoi n'est pas activé ou s'il n'y a pas de réseau.
export async function envoyerEnAttente() {
  const r = await reglageEnLigne();
  if (!r.actif || !r.projet || !r.cle || !navigator.onLine) return { envoyees: 0, raison: r.actif ? 'hors ligne' : 'non activé' };
  const classe = (await D.classe()).id ?? 'classe';
  const journal = new Map(D.journalLocal().map(a => [a.id, a]));   // celui de l'appareil, même pendant un regard du professeur
  let envoyees = 0;
  const reste = [];
  for (const id of fileAttente()) {
    const a = journal.get(id);
    if (!a) continue;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(r.projet)}/databases/(default)/documents/classes/${encodeURIComponent(classe)}/actions?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(r.cle)}`;
      const rep = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: versFirestore(a).mapValue.fields }) });
      if (rep.ok || rep.status === 409) envoyees++;                          // 409 : déjà reçue (jamais deux fois)
      else if (rep.status !== 400 && rep.status !== 403) reste.push(id);     // 400 / 403 : refusée par les règles, inutile de réessayer
    } catch { reste.push(id); }
  }
  ecrire(CLE_FILE, reste);
  return { envoyees, enAttente: reste.length };
}

// Une intervention du professeur dans l'espace d'un élève (03/12/2026) : envoyée tout de suite à l'Atelier.
// → 'envoyee' | 'refusee' | 'pas-envoyee' (pas de réseau, ou envoi non activé).
export async function envoyerUneAction(a) {
  const r = await reglageEnLigne();
  if (!r.actif || !r.projet || !r.cle || !navigator.onLine) return 'pas-envoyee';
  const classe = (await D.classe()).id ?? 'classe';
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(r.projet)}/databases/(default)/documents/classes/${encodeURIComponent(classe)}/actions?documentId=${encodeURIComponent(a.id)}&key=${encodeURIComponent(r.cle)}`;
    const rep = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: versFirestore(a).mapValue.fields }) });
    return rep.ok || rep.status === 409 ? 'envoyee' : rep.status === 400 || rep.status === 403 ? 'refusee' : 'pas-envoyee';
  } catch { return 'pas-envoyee'; }
}

// Un document Firestore → une valeur JSON simple (l'inverse de versFirestore).
export function depuisFirestore(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(depuisFirestore);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, depuisFirestore(x)]));
  return null;
}
