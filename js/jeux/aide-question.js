// Idée 240 (18/12/2026) — Ce qui accompagne une question des jeux, « à la NotebookLM » :
//  - avant de répondre : « 💡 Un indice » (s'il y en a un), qui ne donne pas la réponse ;
//  - après : pourquoi la bonne réponse est juste, pourquoi la réponse choisie est fausse (si le professeur l'a écrit),
//    et « 📖 Revoir le passage » qui ouvre le cours à la bonne partie, dans un nouvel onglet (la partie continue).
// Champs facultatifs d'une question (venus de l'Atelier, questions relues et validées par Anthony) :
//   pourquoi (sinon explication), pourquoiFaux (une explication par mauvaise réponse, dans l'ordre des choix sans la
//   bonne), indice, passage (titre de la partie du cours), chapitre (le cours).
import { h } from '../dom.js';

// L'explication de la bonne réponse.
export const explicationDe = q => String(q?.pourquoi ?? q?.explication ?? '').trim() || null;

// Pourquoi le choix n° i (numéro dans q.choix) est faux, d'après pourquoiFaux.
export function pourquoiFauxDe(q, i) {
  if (!Array.isArray(q?.pourquoiFaux) || !Number.isInteger(i) || i === q.bonne || i < 0) return null;
  return String(q.pourquoiFaux[i < q.bonne ? i : i - 1] ?? '').trim() || null;
}

// Le lien vers le passage du cours (null s'il n'y a ni cours ni passage).
export function lienPassage(q) {
  if (!q?.chapitre || !q?.passage) return null;
  return `#/cours/${encodeURIComponent(q.chapitre)}/${encodeURIComponent(q.passage)}`;
}

// Le bouton « 💡 Un indice » (null sans indice). Un clic montre l'indice à la place du bouton.
export function boutonIndice(q) {
  const indice = String(q?.indice ?? '').trim();
  if (!indice) return null;
  const zone = h('p', { class: 'indice-question' });
  const bouton = h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => { zone.replaceChildren(h('span', {}, `💡 ${indice}`)); } }, '💡 Un indice');
  zone.append(bouton);
  return zone;
}

// Ce qu'on montre après la réponse. choisi : le numéro du choix dans q.choix (null : pas de choix, ou temps dépassé).
export function apresReponse(q, { choisi = null } = {}) {
  const morceaux = [];
  const faux = choisi !== null && choisi !== q?.bonne ? pourquoiFauxDe(q, choisi) : null;
  if (faux) morceaux.push(h('span', { class: 'doux petit pourquoi-faux' }, ` ✗ ${faux}`));
  const expl = explicationDe(q);
  if (expl) morceaux.push(h('span', { class: 'doux petit' }, ` ${expl}`));
  const lien = lienPassage(q);
  if (lien) morceaux.push(' ', h('a', { class: 'revoir-passage petit', href: lien, target: '_blank', rel: 'noopener' }, '📖 Revoir le passage'));
  return morceaux;
}

// La banque telle que l'Atelier l'envoie → les questions des jeux : seulement les validées (ou sans statut : anciennes),
// avec le cours (chapitre) et l'explication (pourquoi, sinon explication).
export function questionsPourLesJeux(liste, chapitre) {
  return (liste ?? []).filter(q => q && (q.statut === undefined || q.statut === 'validee'))
    .map(q => ({ ...q, chapitre: q.chapitre ?? chapitre, ...(q.id && !q.cle ? { cle: `banque:${q.id}` } : {}), ...(explicationDe(q) ? { explication: explicationDe(q) } : {}) }));
}
