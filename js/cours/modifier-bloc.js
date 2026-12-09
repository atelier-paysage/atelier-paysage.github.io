// « Vérifier un cours » : modifier un bloc du cours depuis le site (idée 184, demande d'Anthony du 09/12/2026).
// Au-dessus de chaque bloc : ✏️ Modifier (le texte ; un passage en réponse ou plus en réponse ; cacher un tableau ou un
// paragraphe sur le site) et 🙈 Cacher sur le site / 👁 Remettre sur le site (le bloc entier). Chaque changement part à
// l'Atelier (cours-prof.js), qui le range dans l'éditeur. « Caché sur le site » : le bloc reste en classe et à l'impression.
import { h } from '../dom.js';
import { envoyerCoursProf } from '../cours-prof.js';

const TYPES_HTML = new Set(['texte', 'image_texte', 'encadre_modele']);
const TYPES_TEXTE = new Set(['titre', 'grand_titre', 'je_retiens']);
export const modifiable = b => b?.src != null && ((TYPES_HTML.has(b.type) && typeof b.html === 'string') || (TYPES_TEXTE.has(b.type) && typeof b.texte === 'string'));

const MESSAGES = {
  envoyee: '✅ Envoyé à l\'Atelier : la modification arrivera dans l\'éditeur (dans les 30 minutes, Atelier ouvert).',
  'pas-envoyee': '⏳ Pas de réseau : gardé sur cet ordinateur, renvoyé tout seul plus tard.',
  refusee: '⚠️ Firebase a refusé l\'envoi. Réessayez plus tard.',
  'sans-cle': '⚠️ Fermez l\'espace professeur (en haut) puis rouvrez-le avec votre mot de passe, et recommencez.',
};
function annoncer(zone, r) { zone.textContent = MESSAGES[r] ?? r; zone.className = `message-modif ${r === 'envoyee' ? 'ok' : 'attention'}`; }

// Cacher tout un morceau de texte coupé (cours venu de Word) : la marque « caché sur le site » sur chacun de ses éléments.
function basculerTout(html, cacher) {
  const div = document.createElement('div'); div.innerHTML = html;
  for (const n of [...div.childNodes]) {
    if (n.nodeType === 3 && n.nodeValue.trim()) { const p = document.createElement('p'); n.replaceWith(p); p.append(n); }
  }
  for (const el of div.children) el.classList.toggle('masque-site', cacher);
  return div.innerHTML;
}
export const toutCache = b => typeof b.html === 'string' && /class="[^"]*masque-site/.test(b.html) && (() => {
  const div = document.createElement('div'); div.innerHTML = b.html;
  return [...div.children].length > 0 && [...div.children].every(el => el.classList.contains('masque-site'));
})();

// La barre au-dessus d'un bloc. ctx = { c (cours), rafraichir }.
export function barreBloc(b, feuille, ctx) {
  if (b?.src == null) return null;
  const message = h('span', { class: 'message-modif', role: 'status' });
  const envoyer = async m => { const r = await envoyerCoursProf({ cours: ctx.c.id, bloc: b.src, ...(b.morceau != null ? { morceau: b.morceau } : {}), ...m }); annoncer(message, r); if (r !== 'sans-cle') setTimeout(ctx.rafraichir, r === 'envoyee' ? 1800 : 3000); };
  const cache = b.morceau != null ? toutCache(b) : b.masque_site === true;
  const peutCacher = !(b.type === 'titre' && String(b.niveau ?? '1') === '1');   // une grande partie garde son titre
  return h('div', { class: 'barre-modif' },
    modifiable(b) ? h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => ouvrirEdition(b, feuille, envoyer) }, '✏️ Modifier') : null,
    peutCacher ? h('button', { type: 'button', class: ['bouton', 'petit', cache ? 'principal' : 'secondaire'], onclick: () => {
      if (b.morceau != null) envoyer({ op: 'modifier', champ: 'html', valeur: basculerTout(b.html, !cache) });
      else envoyer({ op: 'masquer', masque: !cache });
    } }, cache ? '👁 Remettre sur le site' : '🙈 Cacher sur le site') : null,
    cache ? h('span', { class: 'etiquette-masque' }, 'Caché sur le site (reste en classe et à l\'impression)') : null,
    b.modifie_ici ? h('span', { class: 'doux petit' }, '✏️ modifié ici, en route vers l\'Atelier') : null,
    message);
}

// La zone de modification, à la place du bloc.
function ouvrirEdition(b, feuille, envoyer) {
  const avant = [...feuille.childNodes];
  const fermer = () => feuille.replaceChildren(...avant);
  if (TYPES_TEXTE.has(b.type)) {
    const champ = h('input', { type: 'text', class: 'champ-titre-modif', value: b.texte, 'aria-label': 'Texte' });
    feuille.replaceChildren(h('div', { class: 'zone-modif' }, champ, h('div', { class: 'actions-modif' },
      h('button', { type: 'button', class: 'bouton principal petit', onclick: () => { if (champ.value.trim() && champ.value !== b.texte) envoyer({ op: 'modifier', champ: 'texte', valeur: champ.value.trim() }); else fermer(); } }, '💾 Enregistrer'),
      h('button', { type: 'button', class: 'bouton secondaire petit', onclick: fermer }, 'Annuler'))));
    champ.focus();
    return;
  }
  const zone = h('div', { class: 'texte-modif b-texte', contenteditable: 'true', spellcheck: 'true', html: b.html });
  const aide = h('p', { class: 'doux petit', role: 'status' }, 'Sélectionnez un mot ou une phrase, puis choisissez. Pour cacher un tableau ou un paragraphe, cliquez dedans puis « Cacher ce passage ».');
  const selectionDansZone = () => { const s = getSelection(); return s.rangeCount && zone.contains(s.getRangeAt(0).commonAncestorContainer) ? s : null; };
  const elementDe = n => (n?.nodeType === 3 ? n.parentElement : n);
  const enReponse = () => {
    const s = selectionDansZone();
    if (!s || s.isCollapsed) { aide.textContent = 'Sélectionnez d\'abord le mot ou la phrase à passer en réponse.'; return; }
    const r = s.getRangeAt(0), span = document.createElement('span'); span.className = 'rep';
    try { r.surroundContents(span); } catch { span.append(r.extractContents()); r.insertNode(span); }
    s.removeAllRanges(); aide.textContent = '🔴 Passé en réponse (rouge en version complétée, à trouver par l\'élève).';
  };
  const plusReponse = () => {
    const s = selectionDansZone();
    const rep = elementDe(s?.anchorNode)?.closest('.rep');
    if (!rep || !zone.contains(rep)) { aide.textContent = 'Cliquez dans une réponse (en rouge) pour la remettre en texte normal.'; return; }
    rep.replaceWith(...rep.childNodes); aide.textContent = 'Ce n\'est plus une réponse.';
  };
  const cacherPassage = () => {
    const s = selectionDansZone();
    const el = elementDe(s?.anchorNode);
    if (!el || !zone.contains(el)) { aide.textContent = 'Cliquez d\'abord dans le tableau ou le paragraphe à cacher.'; return; }
    let cible = el.closest('table, ul, ol');
    if (!cible || !zone.contains(cible)) { cible = el; while (cible.parentElement && cible.parentElement !== zone) cible = cible.parentElement; }
    if (cible === zone) return;
    cible.classList.toggle('masque-site');
    aide.textContent = cible.classList.contains('masque-site') ? '🙈 Ce passage sera caché sur le site (il reste dans le cours, en classe).' : '👁 Ce passage sera de nouveau montré sur le site.';
  };
  feuille.replaceChildren(h('div', { class: 'zone-modif' },
    h('div', { class: 'outils-modif' },
      h('button', { type: 'button', class: 'bouton secondaire petit', onmousedown: e => e.preventDefault(), onclick: enReponse }, '🔴 Passer en réponse'),
      h('button', { type: 'button', class: 'bouton secondaire petit', onmousedown: e => e.preventDefault(), onclick: plusReponse }, '⚪ Plus une réponse'),
      h('button', { type: 'button', class: 'bouton secondaire petit', onmousedown: e => e.preventDefault(), onclick: () => document.execCommand('bold') }, h('b', {}, 'G'), ' Gras'),
      h('button', { type: 'button', class: 'bouton secondaire petit', onmousedown: e => e.preventDefault(), onclick: cacherPassage }, '🙈 Cacher ce passage / 👁 le remontrer')),
    aide, zone,
    h('div', { class: 'actions-modif' },
      h('button', { type: 'button', class: 'bouton principal petit', onclick: () => { const html = zone.innerHTML; if (html !== b.html) envoyer({ op: 'modifier', champ: 'html', valeur: html }); else fermer(); } }, '💾 Enregistrer et envoyer à l\'Atelier'),
      h('button', { type: 'button', class: 'bouton secondaire petit', onclick: fermer }, 'Annuler'))));
  zone.focus();
}
