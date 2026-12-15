// MODE DÉMO (idée 218) — LES TEXTES MODIFIABLES de la démonstration (demande d'Anthony du 15/12/2026).
// Les textes d'origine sont écrits dans parcours.js. Anthony peut en changer un depuis l'espace professeur du site
// (page « Les textes de la démonstration », #/demo-textes) : la modification part vers l'Atelier (signée), qui l'écrit
// dans contenu/demo-textes.json, puis le fichier part en ligne avec son accord. La démonstration lit ce fichier au
// démarrage et remplace les textes d'origine par les siens.
//
// Une clé par bulle :
//   'accueil'                l'écran d'accueil (titre + paragraphes séparés par une ligne vide)
//   'etape:N'                la bulle d'ouverture de l'étape N (titre de l'étape + son introduction)
//   'etape:N:K'              une bulle propre à la visite (point K de l'étape N)
//   'page:<route>:<id>'      l'explication d'un élément d'une page (pastille bleue, et visite guidée)
// Chaque modification garde « origine » (le titre d'origine au moment de la modification) : si parcours.js change un
// jour et que la bulle n'est plus la même, la modification n'est pas appliquée au mauvais endroit.
import { ACCUEIL, EXPLICATIONS, ETAPES } from './parcours.js';

const copie = o => JSON.parse(JSON.stringify(o));
// Les textes d'origine, gardés AVANT toute modification (pour « Revenir au texte d'origine »).
const ORIGINE = { accueil: copie(ACCUEIL), etapes: ETAPES.map(e => ({ titre: e.titre, intro: e.intro, points: (e.points ?? []).map(p => (p?.bulle ? copie(p.bulle) : null)) })), pages: copie(EXPLICATIONS) };

export const cleEtape = n => `etape:${n}`;
export const cleBulle = (n, k) => `etape:${n}:${k}`;
export const clePage = (route, id) => `page:${route}:${id}`;

// La bulle d'origine d'une clé : { titre, texte } (ou null si la clé ne correspond plus à rien).
export function texteDOrigine(cle) {
  const [type, a, b] = String(cle).split(':');
  if (type === 'accueil') return { titre: ORIGINE.accueil.titre, texte: ORIGINE.accueil.textes.join('\n\n') };
  if (type === 'etape' && b == null) { const e = ORIGINE.etapes[a]; return e ? { titre: e.titre, texte: e.intro } : null; }
  if (type === 'etape') { const p = ORIGINE.etapes[a]?.points[b]; return p ? { titre: p.titre, texte: p.texte } : null; }
  if (type === 'page') {
    const route = String(cle).slice(5, String(cle).lastIndexOf(':')), id = String(cle).slice(String(cle).lastIndexOf(':') + 1);
    const x = ORIGINE.pages[route]?.find(y => y.id === id);
    return x ? { titre: x.titre, texte: x.texte } : null;
  }
  return null;
}

// Où écrire le texte d'une clé, dans les objets de parcours.js (ceux que lit le guide).
function cibleDe(cle) {
  const [type, a, b] = String(cle).split(':');
  if (type === 'accueil') return { lire: () => ({ titre: ACCUEIL.titre }), ecrire: (t, x) => { ACCUEIL.titre = t; ACCUEIL.textes = x.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean); } };
  if (type === 'etape' && b == null) { const e = ETAPES[a]; return e && { ecrire: (t, x) => { e.titre = t; e.intro = x; } }; }
  if (type === 'etape') { const p = ETAPES[a]?.points?.[b]; return p?.bulle && { ecrire: (t, x) => { p.bulle.titre = t; p.bulle.texte = x; } }; }
  if (type === 'page') {
    const i = String(cle).lastIndexOf(':'), route = String(cle).slice(5, i), id = String(cle).slice(i + 1);
    const y = EXPLICATIONS[route]?.find(z => z.id === id);
    return y && { ecrire: (t, x) => { y.titre = t; y.texte = x; } };
  }
  return null;
}

// modifs = { cle: { titre, texte, origine } } → remplace les textes d'origine (seulement là où la bulle est la même).
export function appliquer(modifs) {
  let n = 0;
  for (const [cle, m] of Object.entries(modifs ?? {})) {
    const o = texteDOrigine(cle), c = cibleDe(cle);
    if (!o || !c || typeof m?.titre !== 'string' || typeof m?.texte !== 'string') continue;
    if (m.origine != null && m.origine !== o.titre) continue;
    c.ecrire(m.titre.trim() || o.titre, m.texte.trim() || o.texte); n++;
  }
  return n;
}

// Les modifications publiées (contenu/demo-textes.json), puis celles faites sur CET ordinateur par le professeur et
// pas encore revenues de l'Atelier (le bac à sable de la démonstration les a lues avant de cacher la vraie mémoire).
export async function chargerModifs() {
  let publiees = {};
  try { const r = await fetch('contenu/demo-textes.json', { cache: 'no-cache' }); if (r.ok) publiees = (await r.json()).textes ?? {}; } catch { /* rien */ }
  const locales = window.DEMO_TEXTES_LOCAUX ?? {};
  const toutes = { ...publiees };
  for (const [cle, m] of Object.entries(locales)) { if (m?.retour) delete toutes[cle]; else toutes[cle] = m; }
  return toutes;
}
