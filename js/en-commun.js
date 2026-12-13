// Ce que les élèves partagent EN LIGNE, par Firebase (accord d'Anthony le 27/11/2026) :
//  1. L'ESPACE DE L'ÉLÈVE : tout ce qu'il fait (cours lus, exercices, parties…) est aussi rangé dans Firebase, à une
//     adresse que SEUL lui peut calculer (empreinte de son code et de son mot de passe). Quand il se connecte sur un
//     autre ordinateur, son travail, ses badges et sa forêt le suivent. Aucun nom : seulement le code.
//  2. LES PARTIES EN LIGNE (terrain de pétanque, « chacun sur son ordinateur ») : une partie = un « salon » de 4 lettres
//     (ex. K7QM). Le salon garde les joueurs (codes), les réglages et la liste des coups joués. Effacé par le
//     professeur (l'Atelier fait le ménage) ; il ne contient jamais de nom.
// Sans Firebase (contenu/en-ligne.json : actif false) ou sans réseau : rien ne part, le site marche comme avant.
import * as D from './donnees.js';
import { reglageEnLigne, versFirestore, depuisFirestore } from './en-ligne.js';

const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };

async function base() {
  const r = await reglageEnLigne();
  if (!r.actif || !r.projet || !r.cle) return null;
  const classe = (await D.classe()).id ?? 'classe';
  return { cle: r.cle, racine: `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(r.projet)}/databases/(default)/documents/classes/${encodeURIComponent(classe)}` };
}
export const enLignePossible = async () => !!(await base()) && navigator.onLine !== false;
const champs = objet => ({ fields: versFirestore(objet).mapValue.fields });
const objet = doc => depuisFirestore({ mapValue: { fields: doc?.fields ?? {} } });

export async function sha256(texte) {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(octets)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// ——— 1. L'espace de l'élève ———
// PROTECTION (30/11/2026) : l'adresse de l'espace est FIXE. L'Atelier l'envoie chiffrée avec le mot de passe de l'élève
// (« espace ») et avec le jeton de sa carte (« espace_carte ») ; on la déchiffre ici (même calcul que
// app/main/espace-eleve.js de l'Atelier). Elle ne change ni quand la classe est renvoyée, ni quand l'élève change son mot
// de passe, et c'est la même avec la carte ou le mot de passe. Sans elle (ancienne classe) : l'ancien calcul.
const ITERATIONS_ESPACE = 100000;
export async function dechiffrerGraine(secret, sel, code, donnees) {
  try {
    const CODE = String(code).toUpperCase(), enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(String(secret)), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(`espace:${sel}:${CODE}`), iterations: ITERATIONS_ESPACE },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const b = Uint8Array.from(atob(donnees), x => x.charCodeAt(0));
    const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: enc.encode(CODE) }, k, b.subarray(12));
    const g = new TextDecoder().decode(clair);
    return /^[0-9a-f]{64}$/.test(g) ? g : null;
  } catch { return null; }
}
// secret : le mot de passe, ou le jeton de la carte (carte: true).
export async function cleEspace(code, secret, { carte = false } = {}) {
  const c = await D.classe();
  const eleve = (c.eleves ?? []).find(e => e.code === code);
  const chiffre = carte ? eleve?.espace_carte : eleve?.espace;
  if (chiffre) { const g = await dechiffrerGraine(String(secret ?? '').trim(), c.sel ?? '', code, chiffre); if (g) return g; }
  return sha256(`espace:${c.sel ?? ''}:${code}:${carte ? `carte:${secret}` : String(secret ?? '').trim()}`);
}
// L'adresse est-elle fixe pour cet élève (classe préparée par l'Atelier depuis le 30/11/2026) ?
export const espaceFixe = async code => !!(await D.infosEleve(code))?.espace;
// Retenue à la connexion (dans ce navigateur), pour ranger ses actions dans son espace.
export const memoriserEspace = (code, cle) => ecrire('site.espaces', { ...lire('site.espaces', {}), [code]: cle });
export const espaceDe = code => lire('site.espaces', {})[code] ?? null;
export const oublierEspace = code => { const t = lire('site.espaces', {}); delete t[code]; ecrire('site.espaces', t); };

// Une action → l'espace de l'élève (une seule fois : même numéro = même document).
export async function rangerDansEspace(cle, action) {
  const b = await base();
  if (!b || !cle) return false;
  const propre = Object.fromEntries(Object.entries(action).filter(([, v]) => v !== undefined));
  try {
    const rep = await fetch(`${b.racine}/espaces/${cle}/actions?documentId=${encodeURIComponent(action.id)}&key=${encodeURIComponent(b.cle)}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(champs({ ...propre, json: JSON.stringify(propre) })) });
    return rep.ok || rep.status === 409;
  } catch { return false; }
}

// Ce qui attend d'être rangé (pas de réseau…) : réessayé à chaque nouvelle action et à la connexion.
const enAttente = () => lire('site.espaceAttente', []);
async function viderAttente() {
  const reste = [];
  for (const { cle, action } of enAttente()) if (!(await rangerDansEspace(cle, action))) reste.push({ cle, action });
  ecrire('site.espaceAttente', reste);
}
export async function partagerAction(action, codes = [action.code]) {
  for (const code of new Set(codes)) {
    const cle = espaceDe(code) ?? coequipiers.get(code);
    if (!cle) continue;
    if (!(await rangerDansEspace(cle, { ...action }))) ecrire('site.espaceAttente', [...enAttente(), { cle, action }].slice(-500));
  }
}

// À la connexion : on rapatrie son travail fait sur les autres ordinateurs (on ajoute ce qui manque, par numéro).
export async function rapatrier(code) {
  if (D.regard()) return 0;   // le professeur regarde un élève : on ne touche pas au journal de cet appareil
  const b = await base(), cle = espaceDe(code);
  if (!b || !cle) return 0;
  await viderAttente();
  const recues = [];
  let page = '';
  try {
    do {
      const rep = await fetch(`${b.racine}/espaces/${cle}/actions?pageSize=300&key=${encodeURIComponent(b.cle)}${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`);
      if (!rep.ok) break;
      const corps = await rep.json();
      for (const doc of corps.documents ?? []) {
        const o = objet(doc);
        try { recues.push(o.json ? JSON.parse(o.json) : o); } catch { recues.push(o); }
      }
      page = corps.nextPageToken ?? '';
    } while (page);
  } catch { return 0; }
  const ajoutees = D.ajouterAuJournal(recues);
  // SAUVEGARDE COMPLÈTE (30/11/2026) : tout ce qui est sur cet ordinateur et pas encore dans l'espace y est rangé
  // (le travail fait avant que l'espace existe, ou quand le réseau manquait).
  const deja = new Set(recues.map(a => a.id));
  for (const a of D.actionsDe(code)) if (a.id && !deja.has(a.id) && !(await rangerDansEspace(cle, a))) ecrire('site.espaceAttente', [...enAttente(), { cle, action: a }].slice(-500));
  return ajoutees;
}

// ——— Le professeur regarde l'espace d'un élève (03/12/2026) ———
// Toutes les actions de son espace en ligne (null si l'espace n'est pas joignable : pas de réseau, Firebase éteint).
export async function lireEspace(cle) {
  const b = await base();
  if (!b || !cle) return null;
  const recues = [];
  let page = '';
  try {
    do {
      const rep = await fetch(`${b.racine}/espaces/${cle}/actions?pageSize=300&key=${encodeURIComponent(b.cle)}${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`);
      if (!rep.ok) return null;
      const corps = await rep.json();
      for (const doc of corps.documents ?? []) {
        const o = objet(doc);
        try { recues.push(o.json ? JSON.parse(o.json) : o); } catch { recues.push(o); }
      }
      page = corps.nextPageToken ?? '';
    } while (page);
  } catch { return null; }
  return recues.sort((a, z) => String(a.date).localeCompare(String(z.date)));
}
// Une intervention (après confirmation) : rangée dans l'espace de l'élève ET envoyée à l'Atelier. Ce qui n'a pas pu
// partir attend sur cet appareil, et repart à la prochaine ouverture du site.
export async function envoyerIntervention(action, cle) {
  const { envoyerUneAction } = await import('./en-ligne.js');
  const espace = cle ? await rangerDansEspace(cle, action) : false;
  if (cle && !espace) ecrire('site.espaceAttente', [...enAttente(), { cle, action }].slice(-500));
  const atelier = await envoyerUneAction(action);
  if (atelier === 'pas-envoyee') ecrire('site.interventionsAttente', [...lire('site.interventionsAttente', []), action].slice(-200));
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:intervention-envoyee', { detail: { espace, atelier } }));
  return { espace, atelier };
}
// Les interventions pas encore parties (pas de réseau) : réessayées à l'ouverture du site.
export async function reessayerInterventions() {
  const attente = lire('site.interventionsAttente', []);
  if (!attente.length) return;
  const { envoyerUneAction } = await import('./en-ligne.js');
  const reste = [];
  for (const a of attente) if ((await envoyerUneAction(a)) === 'pas-envoyee') reste.push(a);
  ecrire('site.interventionsAttente', reste);
}

// Les coéquipiers d'une partie sur le même ordinateur (code → clé d'espace), le temps de la visite.
const coequipiers = new Map();
export const ajouterCoequipier = (code, cle) => coequipiers.set(code, cle);

// ——— 2. Les parties en ligne (salons) ———
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';     // sans I, L, O, 0, 1 (trop faciles à confondre)
const nouveauCode = () => Array.from({ length: 4 }, () => LETTRES[Math.floor(Math.random() * LETTRES.length)]).join('');
export const codeSalonValable = s => /^[A-Z0-9]{4}$/.test(String(s ?? ''));

async function lireDoc(code) {
  const b = await base();
  if (!b) throw new Error('Le jeu en ligne n’est pas activé.');
  const rep = await fetch(`${b.racine}/salons/${code}?key=${encodeURIComponent(b.cle)}`, { cache: 'no-store' });
  if (rep.status === 404) return null;
  if (!rep.ok) throw new Error('Firebase ne répond pas.');
  const doc = await rep.json();
  return { salon: JSON.parse(objet(doc).donnees ?? '{}'), version: doc.updateTime };
}
export const lireSalon = code => lireDoc(code);

export async function creerSalon(donnees) {
  const b = await base();
  if (!b) throw new Error('Le jeu en ligne n’est pas activé.');
  for (let essai = 0; essai < 6; essai++) {
    const code = nouveauCode();
    const rep = await fetch(`${b.racine}/salons?documentId=${code}&key=${encodeURIComponent(b.cle)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(champs({ donnees: JSON.stringify({ ...donnees, code }), maj: new Date().toISOString() })) });
    if (rep.ok) return code;
    if (rep.status !== 409) throw new Error('Impossible de créer la partie (Firebase).');
  }
  throw new Error('Impossible de créer la partie : réessaie.');
}

// Modifie le salon sans écraser ce qu'un autre joueur vient d'écrire (on relit et on recommence si besoin).
export async function modifierSalon(code, changer) {
  const b = await base();
  for (let essai = 0; essai < 8; essai++) {
    const lu = await lireDoc(code);
    if (!lu) throw new Error('Cette partie n’existe plus.');
    const nouveau = changer(structuredClone(lu.salon));
    if (nouveau === null) return lu.salon;                          // rien à changer
    const rep = await fetch(`${b.racine}/salons/${code}?key=${encodeURIComponent(b.cle)}&currentDocument.updateTime=${encodeURIComponent(lu.version)}`,
      { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(champs({ donnees: JSON.stringify(nouveau), maj: new Date().toISOString() })) });
    if (rep.ok) return nouveau;
    if (rep.status === 403) throw new Error('Firebase refuse ce coup.');
    await new Promise(r => setTimeout(r, 150 + Math.random() * 300));
  }
  throw new Error('Le réseau est trop lent : réessaie.');
}

// Suit le salon : appelle quand(salon) à chaque changement. Renvoie la fonction qui arrête de suivre.
export function suivreSalon(code, quand, { toutesLes = 1500 } = {}) {
  let version = null, arret = false, minuteur = null;
  const tour = async () => {
    if (arret) return;
    try {
      const lu = await lireDoc(code);
      if (lu && lu.version !== version) { version = lu.version; quand(lu.salon); }
      if (!lu) quand(null);
    } catch { /* réseau : on réessaie au prochain tour */ }
    if (!arret) minuteur = setTimeout(tour, document.hidden ? toutesLes * 3 : toutesLes);
  };
  tour();
  return () => { arret = true; clearTimeout(minuteur); };
}

// ——— 3. Changement de mot de passe par l'élève (le professeur le reçoit dans l'Atelier) ———
export async function demanderNouveauMotDePasse(code, ancien, nouveau) {
  const b = await base();
  if (!b) throw new Error('Le changement de mot de passe demande Internet.');
  const c = await D.classe();
  const ancienne = await sha256(`${c.sel ?? ''}:${code}:${String(ancien).trim()}`);
  const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const rep = await fetch(`${b.racine}/motsdepasse?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(b.cle)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(champs({ code, ancienne, nouveau: String(nouveau).trim(), date: new Date().toISOString() })) });
  if (!rep.ok) throw new Error('Firebase refuse la demande : réessaie plus tard.');
  return true;
}

// ——— 4. Le classement COMMUN du terrain de pétanque (idée 177, 09/12/2026) ———
// Avant, chaque ordinateur calculait le classement avec les seules parties qu'il connaissait : un élève ne voyait
// jamais les parties des autres. Maintenant chaque partie « les uns contre les autres » est aussi rangée dans un
// dossier commun de la classe (codes et scores seulement, jamais de nom) : tout le monde voit le même classement.
// Même numéro = même partie : jamais comptée deux fois (en ligne, chaque ordinateur l'envoie avec le même numéro).
export async function rangerPartie(p) {
  const b = await base();
  if (!b || !p?.id) return false;
  const propre = { id: p.id, type: 'partie', date: String(p.date ?? ''), code: p.code ?? null, jeu: p.jeu ?? null,
    categorie: p.categorie, joueurs: p.joueurs, scores: p.scores, ...(Array.isArray(p.niveaux) ? { niveaux: p.niveaux.map(String) } : {}) };
  try {
    const rep = await fetch(`${b.racine}/parties?documentId=${encodeURIComponent(p.id)}&key=${encodeURIComponent(b.cle)}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(champs({ json: JSON.stringify(propre), date: propre.date })) });
    return rep.ok || rep.status === 409;
  } catch { return false; }
}
// Toutes les parties de la classe (null si le dossier commun n'est pas joignable : pas d'Internet, règle absente).
export async function lireParties() {
  const b = await base();
  if (!b) return null;
  const liste = [];
  let page = '';
  try {
    do {
      const rep = await fetch(`${b.racine}/parties?pageSize=300&key=${encodeURIComponent(b.cle)}${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`, { cache: 'no-store' });
      if (!rep.ok) return null;
      const corps = await rep.json();
      for (const doc of corps.documents ?? []) { try { liste.push(JSON.parse(objet(doc).json)); } catch { /* document abîmé : ignoré */ } }
      page = corps.nextPageToken ?? '';
    } while (page);
  } catch { return null; }
  return liste;
}

// ——— 5. Les PSEUDOS des élèves (demande d'Anthony du 09/12/2026) ———
// Sur le site, les camarades se voient par leur pseudo (jamais leur prénom). Le pseudo est CHOISI dans une liste de mots
// du jardin (aucun texte libre : rien de moqueur, rien qui trahit l'identité). Dossier commun : code → pseudo.
export async function rangerPseudo(code, pseudo) {
  const b = await base();
  if (!b || !code || !pseudo) return false;
  try {
    const rep = await fetch(`${b.racine}/pseudos/${encodeURIComponent(code)}?key=${encodeURIComponent(b.cle)}`,
      { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(champs({ pseudo: String(pseudo), date: new Date().toISOString() })) });
    return rep.ok;
  } catch { return false; }
}
// { code: pseudo } de toute la classe (null si le dossier commun n'est pas joignable).
export async function lirePseudos() {
  const b = await base();
  if (!b) return null;
  const table = {};
  let page = '';
  try {
    do {
      const rep = await fetch(`${b.racine}/pseudos?pageSize=300&key=${encodeURIComponent(b.cle)}${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`, { cache: 'no-store' });
      if (!rep.ok) return null;
      const corps = await rep.json();
      for (const doc of corps.documents ?? []) { const code = decodeURIComponent(String(doc.name).split('/').pop()); const o = objet(doc); if (o.pseudo) table[code] = String(o.pseudo); }
      page = corps.nextPageToken ?? '';
    } while (page);
  } catch { return null; }
  return table;
}

// ——— 6. Le CLASSEMENT CACHÉ du Memory seul (Anthony, 13/12/2026) ———
// Chaque Memory terminé seul est rangé dans le dossier commun des parties (mêmes règles Firebase, rien à changer) :
// code, module, nombre de paires, coups, date — jamais de nom. Le site ne montre JAMAIS la liste : il dit seulement à
// l'élève sa place (« tu es le 4e plus rapide »). Le type 'memory-seul' n'entre pas dans le classement des parties.
export async function rangerResultatSeul(r) {
  const b = await base();
  if (!b || !r?.code) return false;
  const id = `seul-${r.code}-${Date.now()}`;
  const propre = { id, type: 'memory-seul', date: new Date().toISOString(), code: r.code, categorie: r.categorie, paires: r.paires, coups: r.coups };
  try {
    const rep = await fetch(`${b.racine}/parties?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(b.cle)}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(champs({ json: JSON.stringify(propre), date: propre.date })) });
    return rep.ok || rep.status === 409;
  } catch { return false; }
}

// ——— 7. Le MINUTEUR de l'Horti’Jardi Poursuit (Anthony, 13/12/2026) ———
// À la fin d'une partie, on range seulement deux nombres (questions posées, réponses hors délai) : ni code, ni nom.
// Cela permet de prévenir le professeur si beaucoup d'élèves manquent de temps (jeux/hjp-minuteur.js).
export async function rangerMinuteur({ questions, depasses }) {
  const b = await base();
  if (!b || !questions) return false;
  const id = `minuteur-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const propre = { id, type: 'minuteur', date: new Date().toISOString(), jeu: 'trivial', questions, depasses };
  try {
    const rep = await fetch(`${b.racine}/parties?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(b.cle)}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(champs({ json: JSON.stringify(propre), date: propre.date })) });
    return rep.ok;
  } catch { return false; }
}
