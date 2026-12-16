// Idée 232 (16/12/2026, demande d'Anthony) : depuis l'espace professeur (« Documents demandés »), rendre un document du
// secrétariat « à déposer » : l'élève voit alors « 📤 Déposer mon document » sous ce document (idée 179).
// Le choix part vers l'Atelier comme une action SIGNÉE avec la clé du professeur (comme les textes de la démo, idée 221) :
// { type: 'document-depot', code: 'PROF', batiment, titre, rendre, date, signe }. L'Atelier l'écrit dans village.json et
// met ce fichier seul en ligne (1 à 3 minutes, si l'Atelier est ouvert). Même calcul de signature dans l'Atelier :
// app/main/export/depot-documents-site.js. En attendant, le choix est gardé dans ce navigateur (« en route »).
import { envoyerUneAction } from './en-ligne.js';
import { cleProf } from './exercices-prof.js';

const LOCAL = 'site.depotsPossibles';            // { 'batiment|titre': { rendre, date, envoye? } } choisis ici
const ATTENTE = 'site.depotsPossiblesAttente';   // actions signées pas encore parties (pas de réseau)
const lire = (cle, d) => { try { return JSON.parse(localStorage.getItem(cle)) ?? d; } catch { return d; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };
const cleDe = (batiment, titre) => `${batiment}|${titre}`;

export const texteSigneDepot = a => `document-depot|${a.batiment}|${a.titre}|${a.rendre ? 1 : 0}|${a.date}`;
async function signer(cle, a) {
  const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(cle), c => c.charCodeAt(0)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texteSigneDepot(a)));
  return btoa(String.fromCharCode(...new Uint8Array(s)));
}

// L'état d'un document : ce qui est en ligne (doc.a_rendre), sauf un choix fait ici pas encore revenu en ligne.
// Un choix revenu en ligne (le site publié dit la même chose) est oublié : le fichier publié fait foi.
export function etatDepot(batiment, doc) {
  const loc = lire(LOCAL, {});
  const m = loc[cleDe(batiment, doc.titre)];
  if (m && !!m.rendre === !!doc.a_rendre) { delete loc[cleDe(batiment, doc.titre)]; ecrire(LOCAL, loc); return { rendre: !!doc.a_rendre, enRoute: false }; }
  return m ? { rendre: !!m.rendre, enRoute: true, envoye: !!m.envoye } : { rendre: !!doc.a_rendre, enRoute: false };
}

export async function renvoyerAttente() {
  const liste = lire(ATTENTE, []);
  if (!liste.length) return;
  const reste = [];
  for (const a of liste) if (await envoyerUneAction(a) === 'pas-envoyee') reste.push(a);
  ecrire(ATTENTE, reste);
}

// Choisir « dépôt possible » (rendre = true) ou non. Réponse : 'envoyee' | 'pas-envoyee' | 'refusee' | 'sans-cle'.
export async function choisirDepot(batiment, titre, rendre) {
  const date = new Date().toISOString();
  const loc = lire(LOCAL, {}); loc[cleDe(batiment, titre)] = { rendre: !!rendre, date }; ecrire(LOCAL, loc);
  const k = cleProf();
  if (!k) return 'sans-cle';
  const a = { id: `prof-${crypto.randomUUID()}`, code: 'PROF', type: 'document-depot', batiment, titre, rendre: !!rendre, date };
  a.signe = await signer(k, a);
  const r = await envoyerUneAction(a);
  if (r === 'pas-envoyee') ecrire(ATTENTE, [...lire(ATTENTE, []), a].slice(-100));
  if (r === 'envoyee') { const l2 = lire(LOCAL, {}); if (l2[cleDe(batiment, titre)]) { l2[cleDe(batiment, titre)].envoye = true; ecrire(LOCAL, l2); } }
  return r;
}
