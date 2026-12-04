// Accès à l'espace professeur (et au mode professeur « tout débloqué ») : IDENTIFIANT + MOT DE PASSE, les mêmes que
// pour ouvrir l'Atelier Paysage (demande d'Anthony, 30/11/2026). Demandés une fois par onglet (oubliés à sa fermeture).
// Le site ne connaît pas le mot de passe : seulement son « empreinte » (un code calculé, qu'on ne peut pas relire),
// fabriquée par l'Atelier quand Anthony l'y tape, et envoyée avec la classe (classe-reelle.json, « acces_prof »).
// Tant que l'Atelier n'a pas encore envoyé cette empreinte, l'ancien mot de passe de la maquette sert de secours.
// LIMITE : sur un site sans serveur, ce verrou arrête les élèves, pas une personne qui s'y connaît vraiment.
import { h, vider } from '../dom.js';
import { classe } from '../donnees.js';

const ANCIENNE_EMPREINTE = 'a9294af84dd9e2df46219be9e1690e0420f751217afea754b3f507d4a5429951';
const CLE = 'site.prof';

async function sha256(texte) {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`atelier-paysage:${texte}`));
  return [...new Uint8Array(octets)].map(o => o.toString(16).padStart(2, '0')).join('');
}
async function pbkdf2(mdp, sel, iterations) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(mdp), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(atob(sel), c => c.charCodeAt(0)), iterations }, base, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
export const normaliserIdentifiant = t => String(t ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
// Pour comparer (03/12/2026 : « DIPALMA », « Di Palma » ou « di-palma » valent « DI PALMA ») : sans espaces, accents ni tirets.
const compact = t => normaliserIdentifiant(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9]/g, '');
const accesDeLaClasse = async () => { try { return (await classe())?.acces_prof ?? null; } catch { return null; } };

// Rend 'ok', 'identifiant' (identifiant inconnu) ou 'mot-de-passe' (mot de passe faux).
// identifiant = null : on ne vérifie que le mot de passe.
export async function verifierProfDetail(mdp, identifiant = null) {
  const a = await accesDeLaClasse();
  if (a?.hash) {
    if (identifiant !== null && compact(identifiant) !== compact(a.identifiant)) return 'identifiant';
    return (await pbkdf2(String(mdp), a.sel, a.iterations)) === a.hash ? 'ok' : 'mot-de-passe';
  }
  return (await sha256(String(mdp).replace(/\s+/g, ''))) === ANCIENNE_EMPREINTE ? 'ok' : 'mot-de-passe';
}
export const verifierProf = async (mdp, identifiant = null) => (await verifierProfDetail(mdp, identifiant)) === 'ok';

// La clé du professeur pour ouvrir l'espace d'un élève (même calcul que l'Atelier : app/main/acces-prof-site.js,
// calculerCleEspaces). Null si la classe n'a pas d'accès professeur.
export async function cleEspacesProf(mdp) {
  const a = await accesDeLaClasse();
  if (!a?.sel) return null;
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(String(mdp)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(`espaces-prof:${a.sel}`), iterations: 200000 }, base, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export const profOuvert = () => { try { return sessionStorage.getItem(CLE) === '1'; } catch { return false; } };
export const fermerProf = () => { try { sessionStorage.removeItem(CLE); sessionStorage.removeItem('site.prof.cle'); } catch { /* rien */ } };

export async function afficher(main, apres) {
  const avecIdentifiant = !!(await accesDeLaClasse())?.hash;
  const ident = h('input', { id: 'ident-prof', type: 'text', autocomplete: 'username', autocapitalize: 'characters', spellcheck: 'false' });
  const champ = h('input', { id: 'mdp-prof', type: 'password', autocomplete: 'current-password' });
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const bouton = h('button', { class: 'bouton principal large', type: 'submit' }, 'Ouvrir');
  let echecs = 0;
  const envoyer = async e => {
    e.preventDefault();
    if (avecIdentifiant && !ident.value.trim()) { erreur.textContent = 'Tapez votre identifiant.'; ident.focus(); return; }
    if (!champ.value) { erreur.textContent = 'Tapez votre mot de passe.'; champ.focus(); return; }
    bouton.disabled = true; erreur.textContent = 'Vérification…';
    const reponse = await verifierProfDetail(champ.value, avecIdentifiant ? ident.value : null);
    if (reponse === 'ok') {
      try { sessionStorage.setItem(CLE, '1'); } catch { /* rien */ }
      // La clé pour signer les exercices envoyés à l'Atelier (exercices-prof.js), gardée pour cet onglet seulement.
      try { const { retenirCleProf } = await import('../exercices-prof.js'); retenirCleProf(await cleEspacesProf(champ.value)); } catch { /* rien */ }
      apres(); return;
    }
    echecs++;
    await new Promise(r => setTimeout(r, Math.min(8000, 600 * echecs)));   // ralentit les essais au hasard
    bouton.disabled = false;
    if (reponse === 'identifiant') {
      erreur.textContent = 'Identifiant incorrect : c’est celui écrit au-dessus du mot de passe, sur la page d’accueil de l’Atelier Paysage.';
      ident.select();
    } else {
      erreur.textContent = 'Mot de passe incorrect : c’est celui que vous tapez pour ouvrir l’Atelier Paysage (les majuscules comptent).';
      champ.select();
    }
  };
  vider(main, h('section', { class: 'connexion' },
    h('h1', {}, 'Espace professeur'),
    h('form', { class: 'carte formulaire-code', onsubmit: envoyer },
      avecIdentifiant ? h('p', { class: 'doux petit' }, 'Les mêmes identifiant et mot de passe que pour ouvrir l\'Atelier Paysage.') : null,
      avecIdentifiant ? h('label', { for: 'ident-prof' }, 'Identifiant') : null,
      avecIdentifiant ? ident : null,
      h('label', { for: 'mdp-prof' }, 'Mot de passe'),
      champ, erreur, bouton),
    h('a', { href: '#/connexion' }, '← Côté élève')));
  (avecIdentifiant ? ident : champ).focus();
}
