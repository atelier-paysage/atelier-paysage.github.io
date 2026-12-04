// Envoi à l'Atelier des exercices validés (ou retirés) par le professeur — demande d'Anthony du 04/12/2026 : « que les
// exercices que je valide s'enregistrent aussi dans l'Atelier, pour qu'ils ressortent tels quels l'année prochaine ».
// Ils partent dans Firebase comme une action { type: 'exercice-prof', code: 'PROF', op, cours, exercice | ref, date, signe },
// que l'Atelier récupère toutes les 30 minutes (app/main/exercices-du-site.js).
// SIGNATURE : HMAC-SHA256 avec la « clé des espaces » du professeur, recalculée à partir de son mot de passe quand il
// ouvre l'espace professeur (gardée pour cet onglet seulement, jamais envoyée). Sans elle, l'Atelier refuse l'exercice.
import { envoyerUneAction } from './en-ligne.js';

const CLE = 'site.prof.cle';
const ATTENTE = 'site.exercicesProfAttente';
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };

export const retenirCleProf = cle => { try { if (cle) sessionStorage.setItem(CLE, cle); } catch { /* rien */ } };
export const cleProf = () => { try { return sessionStorage.getItem(CLE); } catch { return null; } };
export const oublierCleProf = () => { try { sessionStorage.removeItem(CLE); } catch { /* rien */ } };

// Le texte signé (même calcul dans l'Atelier : texteSigne).
export const texteSigne = a => `exercice-prof|${a.op}|${a.cours}|${a.date}|${a.op === 'retirer' ? a.ref : a.exercice}`;
export async function signer(cle, a) {
  const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(cle), c => c.charCodeAt(0)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texteSigne(a)));
  return btoa(String.fromCharCode(...new Uint8Array(s)));
}

// L'action prête à partir (sans l'envoyer).
export async function preparer(op, coursId, x, cle, date = new Date().toISOString()) {
  const a = { id: `prof-${crypto.randomUUID()}`, code: 'PROF', type: 'exercice-prof', op, cours: coursId, date,
    ...(op === 'retirer' ? { ref: String(x) } : { exercice: JSON.stringify(x) }) };
  return { ...a, signe: await signer(cle, a) };
}

// → 'envoyee' | 'refusee' | 'pas-envoyee' (gardée, renvoyée plus tard) | 'sans-cle' (reconnexion nécessaire)
export async function envoyerExerciceProf(op, coursId, x) {
  const cle = cleProf();
  const resultat = await (async () => {
    if (!cle) return 'sans-cle';
    const a = await preparer(op, coursId, x, cle);
    const r = await envoyerUneAction(a);
    if (r === 'pas-envoyee') ecrire(ATTENTE, [...lire(ATTENTE, []), a].slice(-300));
    return r;
  })();
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:exercice-prof', { detail: { op, resultat } }));
  return resultat;
}

// Ceux qui n'ont pas pu partir (pas de réseau) : renvoyés à l'ouverture de la page professeur. Déjà signés.
export async function reessayerExercicesProf() {
  const attente = lire(ATTENTE, []);
  if (!attente.length) return 0;
  const reste = [];
  for (const a of attente) if ((await envoyerUneAction(a)) === 'pas-envoyee') reste.push(a);
  ecrire(ATTENTE, reste);
  return attente.length - reste.length;
}
export const nombreEnAttente = () => lire(ATTENTE, []).length;
