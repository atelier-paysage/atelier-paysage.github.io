// La salle d'attente d'une partie en ligne (« chacun sur son ordinateur », 27/11/2026).
// L'élève qui crée la partie reçoit 4 lettres (ex. K7QM) à donner à ses camarades ; ils les tapent dans
// « Rejoindre ». Quand tout le monde est là, celui qui a créé la partie la lance : tous les ordinateurs démarrent.
import { h, vider } from '../dom.js';
import * as C from '../en-commun.js';
import { nomAffiche } from '../pseudo.js';
import { avecNiveauxCartes, choixNiveauCartes, niveauCartes } from './niveaux-cartes.js';

let suivi = null;                                  // le salon suivi (un seul à la fois)
const arreter = () => { suivi?.(); suivi = null; };
export const arreterAttente = arreter;

function salleAttente(main, code, { moi, deux = false, lancer, retour }) {
  arreter();
  const liste = h('ul', { class: 'liste-joueurs salon-joueurs', 'aria-live': 'polite' });
  const message = h('p', { class: 'doux', role: 'status' });
  const zoneNiveau = h('div', { class: 'niveau-salon' });   // Memory des végétaux : MON niveau de cartes (idée 205)
  let monNiveau = null, niveauDessine = false;   // aucun niveau présélectionné : l'élève clique lui-même (Anthony, 13/12/2026)
  const choisirNiveau = cle => {
    monNiveau = cle; dessinerNiveau();
    C.modifierSalon(code, x => (x.niveauxCartes?.[moi] === cle ? null : (x.niveauxCartes = { ...x.niveauxCartes, [moi]: cle }, x))).catch(() => null);
  };
  const dessinerNiveau = () => vider(zoneNiveau, h('h2', {}, monNiveau ? '🃏 Ton niveau de cartes' : '🃏 Choisis ton niveau de cartes'), choixNiveauCartes(monNiveau, choisirNiveau));
  const boutonLancer = h('button', { type: 'button', class: 'bouton principal large', hidden: true, onclick: async () => {
    boutonLancer.disabled = true;
    try {
      await C.modifierSalon(code, s => {
        if (s.joueurs.length < 2) return null;
        if (avecNiveauxCartes(s.jeu, s.categorie) && s.joueurs.some(j => !s.niveauxCartes?.[j])) return null;
        if (deux && s.joueurs.length > 2) s.joueurs = s.joueurs.slice(0, 2);
        s.etat = 'jeu'; s.coups = []; return s;
      });
    } catch (e) { message.textContent = e.message; boutonLancer.disabled = false; }
  } }, '▶️ Lancer la partie');
  const quitter = async () => {
    arreter();
    await C.modifierSalon(code, s => {
      if (s.hote === moi && s.etat === 'attente') { s.etat = 'annule'; return s; }
      if (s.etat !== 'attente') return null;
      s.joueurs = s.joueurs.filter(j => j !== moi); return s;
    }).catch(() => null);
    retour();
  };
  vider(main,
    h('button', { type: 'button', class: 'retour lien', onclick: quitter }, '← Quitter'),
    h('section', { class: 'carte salle-attente' },
      h('p', { class: 'module' }, '🌐 Partie en ligne'),
      h('h1', {}, 'Les 4 lettres de la partie'),
      h('p', { class: 'code-salon', 'aria-label': `Code de la partie : ${code.split('').join(' ')}` }, code),
      h('p', {}, 'Tes camarades choisissent « Chacun sur son ordinateur », tapent ces 4 lettres puis « Rejoindre ».'),
      h('h2', {}, 'Les joueurs'), liste, zoneNiveau, message, boutonLancer));
  suivi = C.suivreSalon(code, s => {
    if (!s || s.etat === 'annule') { arreter(); vider(main, h('section', { class: 'carte' }, h('h2', {}, 'La partie a été annulée.'), h('button', { type: 'button', class: 'bouton secondaire', onclick: retour }, 'Retour'))); return; }
    if (s.etat === 'jeu') { arreter(); lancer({ ...s, code }); return; }
    const niveaux = avecNiveauxCartes(s.jeu, s.categorie);
    const nv = j => niveauCartes(s.niveauxCartes?.[j]);
    vider(liste, s.joueurs.map(j => h('li', { class: j === moi ? 'moi' : null }, `${nomAffiche(j)}${j === moi ? ' (toi)' : ''}${j === s.hote ? ' · a créé la partie' : ''}${!niveaux ? '' : s.niveauxCartes?.[j] ? ` · ${nv(j).icone} ${nv(j).nom}` : ' · ⏳ choisit son niveau…'}`)));
    if (niveaux && !niveauDessine) { niveauDessine = true; monNiveau = s.niveauxCartes?.[moi] ?? null; dessinerNiveau(); }
    const sansNiveau = niveaux ? s.joueurs.filter(j => !s.niveauxCartes?.[j]) : [];
    const hote = s.hote === moi;
    boutonLancer.hidden = !hote;
    boutonLancer.disabled = s.joueurs.length < 2 || sansNiveau.length > 0;
    message.textContent = s.joueurs.length < 2 ? 'On attend au moins un camarade…'
      : sansNiveau.includes(moi) ? '👆 Clique sur ton niveau de cartes : la partie ne peut pas commencer avant.'
      : sansNiveau.length ? `On attend que ${sansNiveau.map(nomAffiche).join(', ')} ${sansNiveau.length > 1 ? 'choisissent leur' : 'choisisse son'} niveau de cartes…`
      : deux && s.joueurs.length > 2 ? 'Ce jeu se joue à deux : seuls les 2 premiers joueurs joueront.'
      : hote ? 'Tout le monde est là ? Lance la partie !' : `On attend que ${nomAffiche(s.hote)} lance la partie…`;
  });
}

export async function creer(main, reglages, options) {
  const code = await C.creerSalon({ ...reglages, etat: 'attente', coups: [] });
  salleAttente(main, code, options);
}

export async function rejoindre(main, code, options) {
  if (!C.codeSalonValable(code)) throw new Error('Tape les 4 lettres de la partie (ex. K7QM).');
  const lu = await C.lireSalon(code);
  if (!lu || lu.salon.etat === 'annule') throw new Error('Cette partie n’existe pas (vérifie les 4 lettres).');
  const s = lu.salon;
  if (s.etat === 'jeu' && s.joueurs.includes(options.moi)) { options.lancer({ ...s, code }); return; }   // retour dans sa partie
  if (s.etat !== 'attente') throw new Error('Cette partie a déjà commencé : demande à tes camarades d’en créer une nouvelle.');
  if (s.joueurs.length >= 8) throw new Error('Cette partie est complète (8 joueurs).');
  // Memory des végétaux : l'élève qui rejoint choisit son niveau dans la salle d'attente (aucun présélectionné).
  await C.modifierSalon(code, x => (x.joueurs.includes(options.moi) ? null
    : (x.joueurs.push(options.moi), options.niveauCartes ? (x.niveauxCartes = { ...x.niveauxCartes, [options.moi]: options.niveauCartes }) : null, x)));
  salleAttente(main, code, { ...options, deux: s.jeu === 'quiestce' });
}

// L'hôte relance une manche : nouveaux coups, nouvelle graine (nouvelles questions).
export function rejouer(code) {
  return C.modifierSalon(code, s => { s.coups = []; s.graine = Math.floor(Math.random() * 2 ** 31); s.etat = 'jeu'; return s; });
}
// Sur l'écran des résultats : quand l'hôte relance, on repart avec lui.
export function attendreRelance(code, graine, partir) {
  arreter();
  suivi = C.suivreSalon(code, s => {
    if (s && s.etat === 'jeu' && s.graine !== graine) { arreter(); partir(s); }
  }, { toutesLes: 2500 });
}
