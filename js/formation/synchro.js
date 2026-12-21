// Ma formation (idée 235) : le contenu gardé sur l'appareil (pour réviser sans réseau) et la progression envoyée
// sans jamais rien perdre (docs/MA FORMATION - DONNEES EN LIGNE.md, § 5).
//  - Contenu : lu dans Firestore, gardé dans le navigateur (IndexedDB) ; un paquet n'est relu que si son empreinte change.
//  - Progression : chaque réponse est d'abord gardée sur l'appareil (« en attente »), puis fusionnée avec ce qui est en
//    ligne (pour chaque carte ou étape, la plus récente gagne) et écrite avec la condition « personne n'a écrit depuis ».
//    Les séances (toutes les réponses) ne sont jamais écrasées : on les ajoute.
import * as F from './firebase.js';
import { fusionnerEtats, fragment } from './leitner.js';
import { fusionnerPaquets } from './contenu.js';
import { fusionnerChercheurs } from './deblocage.js';

// ——— Le cache de l'appareil (IndexedDB ; en mémoire si le navigateur ne l'a pas) ———
const memoire = new Map();
let base = null;
function ouvrir() {
  if (!globalThis.indexedDB) return Promise.resolve(null);
  base ??= new Promise(ok => {
    try {
      const r = indexedDB.open('atelier-ma-formation', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('cles');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
    } catch { ok(null); }
  });
  return base;
}
const prefixe = () => `${F.session()?.uid ?? 'personne'}:`;
// faire(magasin) avec IndexedDB ; sinon(), en mémoire, si le navigateur ne l'a pas (ou dans les tests).
async function operation(mode, faire, sinon) {
  const db = await ouvrir();
  if (!db) return sinon();
  return new Promise(ok => {
    try {
      const t = db.transaction('cles', mode), r = faire(t.objectStore('cles'));
      t.oncomplete = () => ok(r?.result); t.onerror = () => ok(undefined);
    } catch { ok(undefined); }
  });
}
export const lireCache = async cle => operation('readonly', s => s.get(prefixe() + cle), () => memoire.get(prefixe() + cle));
export const ecrireCache = async (cle, v) => operation('readwrite', s => s.put(v, prefixe() + cle), () => { memoire.set(prefixe() + cle, v); });
export async function viderCache() { memoire.clear(); await operation('readwrite', s => s.clear(), () => null); }

// ——— Ce qui attend d'être envoyé (localStorage : petit, et survit à la fermeture du navigateur) ———
const cleAttente = f => `formation.attente.${F.session()?.uid ?? 'personne'}.${f}`;
export function attente(f) {
  try { return { cartes: {}, etapes: {}, seances: {}, chercheurs: {}, ...JSON.parse(localStorage.getItem(cleAttente(f)) ?? '{}') }; } catch { return { cartes: {}, etapes: {}, seances: {}, chercheurs: {} }; }
}
const garderAttente = (f, a) => { try { localStorage.setItem(cleAttente(f), JSON.stringify(a)); } catch { /* rien */ } };
export const nombreEnAttente = f => { const a = attente(f); return Object.keys(a.cartes).length + Object.keys(a.etapes).length + Object.keys(a.chercheurs).length + Object.values(a.seances).filter(s => s.envoye !== s.maj).length; };
export function oublierAttentes() {
  const debut = `formation.attente.${F.session()?.uid ?? 'personne'}.`;   // seulement celles du compte connecté
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(debut)) localStorage.removeItem(k); } catch { /* rien */ }
}
export function noterCarte(f, id, etat) { const a = attente(f); a.cartes[id] = etat; garderAttente(f, a); }
export function noterEtape(f, id, etat) { const a = attente(f); a.etapes[id] = etat; garderAttente(f, a); }
// Un chercheur consulté ou débloqué sur le téléphone (idée 235, 18/12) : fusionné par union (rien ne se re-verrouille).
export function noterChercheur(f, id, etat) { const a = attente(f); a.chercheurs[id] = fusionnerChercheurs({ [id]: a.chercheurs[id] }, { [id]: etat })[id] ?? etat; garderAttente(f, a); }
export function noterSeance(f, seance) { const a = attente(f); a.seances[seance.id] = seance; garderAttente(f, a); }

const horsLigne = e => e?.code === 'HORS_LIGNE';

// La liste des formations en ligne.
export async function chargerListe() {
  try {
    const liste = (await F.lireDocument(''))?.donnees?.formations ?? [];
    await ecrireCache('liste', liste);
    return { liste, horsLigne: false };
  } catch (e) {
    if (!horsLigne(e)) throw e;
    return { liste: (await lireCache('liste')) ?? [], horsLigne: true };
  }
}

async function lireProgression(f, entete) {
  let cartes = {};
  for (let n = 0; n < Math.max(1, entete.fragments_cartes ?? 1); n++) {
    cartes = fusionnerEtats(cartes, (await F.lireDocument(`formations/${f}/progression/cartes-${n}`))?.donnees?.etats);
  }
  const etapes = (await F.lireDocument(`formations/${f}/progression/etapes`))?.donnees?.etats ?? {};
  const chercheurs = (await F.lireDocument(`formations/${f}/progression/chercheurs`))?.donnees?.etats ?? {};
  return { cartes, etapes, chercheurs };
}

// Une formation : son entête, son contenu (paquets fusionnés) et sa progression (en ligne + en attente sur l'appareil).
export async function chargerFormation(f) {
  let hors = false, entete = null;
  try { entete = (await F.lireDocument(`formations/${f}`))?.donnees ?? null; if (entete) await ecrireCache(`entete:${f}`, entete); }
  catch (e) { if (!horsLigne(e)) throw e; hors = true; entete = (await lireCache(`entete:${f}`)) ?? null; }
  if (!entete) return null;
  const paquets = [];
  for (const p of entete.paquets ?? []) {
    const enCache = await lireCache(`paquet:${f}:${p.nom}`);
    if (enCache && (enCache.empreinte === p.empreinte || hors)) { paquets.push(enCache.donnees); continue; }
    if (hors) continue;
    try {
      const d = await F.lireDocument(`formations/${f}/paquets/${p.nom}`);
      if (!d) continue;
      paquets.push(d.donnees);
      await ecrireCache(`paquet:${f}:${p.nom}`, { empreinte: d.empreinte ?? p.empreinte, donnees: d.donnees });
    } catch (e) { if (!horsLigne(e)) throw e; hors = true; if (enCache) paquets.push(enCache.donnees); }
  }
  let distant = null;
  if (!hors) {
    try { distant = await lireProgression(f, entete); await ecrireCache(`progression:${f}`, distant); }
    catch (e) { if (!horsLigne(e)) throw e; hors = true; }
  }
  distant ??= (await lireCache(`progression:${f}`)) ?? { cartes: {}, etapes: {} };
  distant.chercheurs ??= {};
  return { cle: f, entete, contenu: fusionnerPaquets(paquets), distant, horsLigne: hors };
}

// Ce que l'appareil sait de la progression : en ligne (dernière lecture) + ce qui attend d'être envoyé.
export function progression(formation) {
  const a = attente(formation.cle);
  return { cartes: fusionnerEtats(formation.distant.cartes, a.cartes), etapes: fusionnerEtats(formation.distant.etapes, a.etapes),
    chercheurs: fusionnerChercheurs(formation.distant.chercheurs, a.chercheurs) };
}

// Lire, fusionner, écrire « si personne n'a écrit depuis » ; jusqu'à 3 essais. Rend la fusion écrite.
// fusion : « la plus récente gagne » (cartes, étapes) ou l'union des dates (chercheurs).
export async function ecrireFusion(chemin, locaux, essais = 3, fusionner = fusionnerEtats) {
  for (let i = 0; i < essais; i++) {
    const d = await F.lireDocument(chemin);
    const fusion = fusionner(d?.donnees?.etats ?? {}, locaux);
    const r = await F.ecrireDocument(chemin, { etats: fusion }, { version: d ? d.version : null, maj: new Date().toISOString() });
    if (r !== 'conflit') return fusion;
  }
  const e = new Error('Quelqu\'un écrit en même temps : on réessaiera plus tard.'); e.code = 'CONFLIT'; throw e;
}

// On retire de l'attente seulement ce qui a été envoyé TEL QUEL (une réponse arrivée pendant l'envoi reste).
function retirerEnvoyes(f, sorte, envoyes) {
  const a = attente(f);
  for (const [id, e] of Object.entries(envoyes)) if (a[sorte][id] && a[sorte][id].maj === e.maj) delete a[sorte][id];
  garderAttente(f, a);
}

let enCours = null;
// Envoie tout ce qui attend. Rend { envoye, enAttente, horsLigne?, erreur? }. Ne lance jamais deux envois à la fois.
export function synchroniser(formation) {
  enCours ??= (async () => {
    const f = formation.cle, a = attente(f), n = Math.max(1, formation.entete.fragments_cartes ?? 1);
    try {
      const parFragment = new Map();
      for (const [id, e] of Object.entries(a.cartes)) {
        const k = fragment(id, n);
        if (!parFragment.has(k)) parFragment.set(k, {});
        parFragment.get(k)[id] = e;
      }
      for (const [k, locaux] of parFragment) {
        const fusion = await ecrireFusion(`formations/${f}/progression/cartes-${k}`, locaux);
        formation.distant.cartes = fusionnerEtats(formation.distant.cartes, fusion);
        retirerEnvoyes(f, 'cartes', locaux);
      }
      if (Object.keys(a.etapes).length) {
        const fusion = await ecrireFusion(`formations/${f}/progression/etapes`, a.etapes);
        formation.distant.etapes = fusionnerEtats(formation.distant.etapes, fusion);
        retirerEnvoyes(f, 'etapes', a.etapes);
      }
      if (Object.keys(a.chercheurs).length) {
        const fusion = await ecrireFusion(`formations/${f}/progression/chercheurs`, a.chercheurs, 3, fusionnerChercheurs);
        formation.distant.chercheurs = fusionnerChercheurs(formation.distant.chercheurs, fusion);
        retirerEnvoyes(f, 'chercheurs', a.chercheurs);
      }
      for (const s of Object.values(a.seances)) {
        if (s.envoye === s.maj) continue;                                   // déjà en ligne telle quelle
        const { envoye, ...seance } = s;
        await F.ecrireDocument(`formations/${f}/seances/${s.id}`, seance, { maj: s.maj });
        const reste = attente(f);
        if (reste.seances[s.id]?.maj === s.maj) {
          // Finie (ou commencée il y a plus de 12 h, jamais finie) : plus besoin de la garder sur l'appareil.
          if (s.fin || Date.now() - Date.parse(s.debut) > 12 * 3600000) delete reste.seances[s.id];
          else reste.seances[s.id].envoye = s.maj;
          garderAttente(f, reste);
        }
      }
      await ecrireCache(`progression:${f}`, formation.distant);
      return { envoye: true, enAttente: nombreEnAttente(f) };
    } catch (e) {
      return { envoye: false, enAttente: nombreEnAttente(f), horsLigne: horsLigne(e), erreur: horsLigne(e) ? null : e.message };
    } finally { enCours = null; }
  })();
  return enCours;
}

// Se déconnecter : la session, le contenu gardé sur l'appareil et ce qui attend sont effacés.
export async function toutOublier() { await viderCache(); oublierAttentes(); F.seDeconnecter(); }
