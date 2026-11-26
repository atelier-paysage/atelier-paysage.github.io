// Espace professeur : voir les mots de passe des élèves EN ENTIER, après avoir retapé le mot de passe du professeur
// (demande d'Anthony, 25/11/2026). Le site ne garde que des mots de passe CHIFFRÉS avec une clé tirée du mot de passe du
// professeur (fait par l'Atelier : app/main/mot-de-passe.js, chiffrerPourProf) ; le déchiffrement se fait ici, dans le
// navigateur, et rien n'est gardé : en quittant l'espace professeur, les mots de passe redeviennent cachés.
// Pour les élèves FICTIFS de la maquette, le mot de passe d'essai est écrit en clair dans classe.json : on le montre aussi.
import { verifierProf } from './prof-acces.js';

const ITERATIONS = 200000;
const octets = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));

async function cle(motDePasse, sel) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(motDePasse), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: octets(sel), iterations: ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}

// Un mot de passe chiffré par l'Atelier → le mot de passe (ou null si la clé ne va pas).
export async function dechiffrer(k, code, donnees) {
  try {
    const b = octets(donnees);
    const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: new TextEncoder().encode(code.toUpperCase()) }, k, b.subarray(12));
    return new TextDecoder().decode(clair);
  } catch { return null; }
}
export { cle as cleProf };

// Rend une Map code → mot de passe, ou null si le mot de passe du professeur est faux.
export async function motsDePasseEleves(classe, saisie) {
  const motDePasse = saisie.replace(/\s+/g, '');
  if (!(await verifierProf(motDePasse))) return null;
  const res = new Map();
  const k = classe.sel_prof ? await cle(motDePasse, classe.sel_prof) : null;
  for (const e of classe.eleves) {
    if (e.mot_de_passe_essai) { res.set(e.code, e.mot_de_passe_essai); continue; }
    if (!e.mot_de_passe_chiffre || !k) { res.set(e.code, null); continue; }
    res.set(e.code, await dechiffrer(k, e.code, e.mot_de_passe_chiffre));
  }
  return res;
}
