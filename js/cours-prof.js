// Les cours modifiés par le professeur sur le site (page « Vérifier un cours », idée 184, demande d'Anthony du 09/12/2026) :
// corriger un texte, passer un passage en réponse, cacher un tableau ou un bloc SUR LE SITE seulement.
// Chaque modification part dans Firebase comme une action { type: 'cours-prof', code: 'PROF', op: 'modifier' | 'masquer',
// cours, bloc, morceau, champ, valeur | masque, date, signe }, que l'Atelier écrit dans le bloc de l'éditeur
// (app/main/cours-du-site.js), toutes les 30 minutes. Le cours revient ensuite sur le site par la mise en ligne habituelle.
// En attendant, le professeur voit déjà ses modifications sur cet ordinateur (gardées ici jusqu'au cours renvoyé).
// SIGNATURE : la même clé que les exercices (exercices-prof.js) ; sans elle, l'Atelier refuse la modification.
import { envoyerUneAction } from './en-ligne.js';
import { cleProf } from './exercices-prof.js';

const MODIFS = 'site.coursProf';           // les modifications faites ici, montrées tant que le cours n'est pas revenu
const ATTENTE = 'site.coursProfAttente';   // celles qui n'ont pas pu partir (pas de réseau), déjà signées
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };

// Le texte signé (même calcul dans l'Atelier : texteSigneCours).
export const texteSigneCours = a => `cours-prof|${a.op}|${a.cours}|${a.bloc}|${a.morceau ?? ''}|${a.champ ?? ''}|${a.date}|${a.op === 'masquer' ? (a.masque ? 1 : 0) : a.valeur}`;
export async function signerCours(cle, a) {
  const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(cle), c => c.charCodeAt(0)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texteSigneCours(a)));
  return btoa(String.fromCharCode(...new Uint8Array(s)));
}

// m = { op, cours, bloc, morceau?, champ?, valeur? | masque? } → l'action signée, prête à partir.
export async function preparerCours(m, cle, date = new Date().toISOString()) {
  const a = { id: `prof-${crypto.randomUUID()}`, code: 'PROF', type: 'cours-prof', op: m.op, cours: m.cours, bloc: m.bloc, date,
    ...(m.morceau != null ? { morceau: m.morceau } : {}),
    ...(m.op === 'masquer' ? { masque: m.masque === true } : { champ: m.champ, valeur: m.valeur }) };
  return { ...a, signe: await signerCours(cle, a) };
}

// → 'envoyee' | 'refusee' | 'pas-envoyee' (gardée, renvoyée plus tard) | 'sans-cle' (reconnexion nécessaire)
export async function envoyerCoursProf(m) {
  const cle = cleProf();
  if (!cle) return 'sans-cle';
  const a = await preparerCours(m, cle);
  ecrire(MODIFS, [...lire(MODIFS, []), { ...m, date: a.date }].slice(-500));
  const r = await envoyerUneAction(a);
  if (r === 'pas-envoyee') ecrire(ATTENTE, [...lire(ATTENTE, []), a].slice(-300));
  return r;
}
export async function reessayerCoursProf() {
  const attente = lire(ATTENTE, []);
  if (!attente.length) return 0;
  const reste = [];
  for (const a of attente) if ((await envoyerUneAction(a)) === 'pas-envoyee') reste.push(a);
  ecrire(ATTENTE, reste);
  return attente.length - reste.length;
}
export const coursProfEnAttente = () => lire(ATTENTE, []).length;

// Les blocs du cours avec les modifications faites ici et pas encore revenues de l'Atelier (plus récentes que l'export).
export function blocsAvecModifs(c, modifs = lire(MODIFS, [])) {
  const miennes = modifs.filter(m => m.cours === c.id && (!c.exporte_le || m.date > c.exporte_le));
  if (!miennes.length || !c.blocs) return c.blocs;
  return c.blocs.map(b => {
    if (b.src == null) return b;
    let r = b;
    for (const m of miennes) {
      if (m.bloc !== b.src || (m.morceau ?? null) !== (b.morceau ?? null)) continue;
      if (m.op === 'masquer') r = { ...r, masque_site: m.masque === true };
      else if (m.champ === 'texte' && 'texte' in r) r = { ...r, texte: m.valeur };
      else if (m.champ === 'html' && 'html' in r) r = { ...r, html: m.valeur };
    }
    return r === b ? b : { ...r, modifie_ici: true };
  });
}
export const modifsEnCours = c => lire(MODIFS, []).filter(m => m.cours === c.id && (!c.exporte_le || m.date > c.exporte_le)).length;
