// Les mots à deviner du pendu, tirés des paires des cours ([mot, définition]).
// Végétaux (demande d'Anthony, 01/01/2027) : un nom entier est trop long, donc trop facile. On ne garde que le PREMIER mot,
// du nom français (« Robinier faux acacia » → ROBINIER) ou du nom latin (« Robinia pseudoacacia » → ROBINIA), au hasard.
export const normal = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const sansArticle = t => t.replace(/^(?:(?:le|la|les|un|une)\s+|l['’]\s*)/i, '');
const sansDessin = t => t.replace(/\s*\p{Extended_Pictographic}\uFE0F?\s*/gu, ' ').trim();
const bonneTaille = t => /^[\p{L}][\p{L}' ’-]{3,17}$/u.test(t);
const premier = t => (/^[\p{L}]+/u.exec(t) ?? [''])[0];

// « Acer platanoides 'Crimson King' », « Platanus × acerifolia » : un genre, une espèce aux terminaisons latines, rien d'autre
// qu'une variété ou un second nom latin. Les définitions en français (« Rameaux fins ») n'y ressemblent pas.
const LATIN = /^([A-Z][a-z]{2,}) (?:[×x] ?)?[a-z-]+(?:us|um|a|is|ii|or|ur|os|ens|ans|ides|stre|are|ale|ense)(?: ['‘’][^'‘’]+['‘’])?(?: ?\/ ?[A-Z].*)?$/;
const FAMILLE = /^[A-Z]{3,}ACEAE$/;
// { francais, genre, latin, famille } si la paire est un végétal, sinon null.
export function vegetal([nom, def]) {
  const latin = LATIN.exec(def.trim());
  if (!latin && !FAMILLE.test(def.trim())) return null;
  return { francais: premier(sansArticle(sansDessin(nom))), genre: latin?.[1] ?? null, latin: latin ? def.trim() : null, famille: latin ? null : def.trim() };
}
// Un indice ne doit jamais donner la réponse : le mot cherché y est remplacé par « … ».
// Les mots de la même famille aussi (PLATANE et Platanus, ROBINIER et Robinia) : ceux qui commencent par les 5 mêmes lettres.
function cacher(texte, mot) {
  return texte.replace(/\p{L}+/gu, m => (normal(m).slice(0, 5) === normal(mot).slice(0, 5) ? '…' : m));
}
const ditQuelqueChose = t => /\p{L}{3}/u.test(t.replace(/^[^:]*:/, ''));
// hasard : celui de la table (le même sur tous les ordinateurs). Rend { mot, def, genre, complet } :
// genre, ce qu'on cherche (nom latin ou français) ; complet, le nom entier, montré à la fin.
export function motDe(paire, hasard = Math.random) {
  const v = vegetal(paire), auHasard = hasard() < 0.5;
  if (!v) { const mot = sansDessin(sansArticle(sansDessin(paire[0]))); return { mot, def: paire[1], genre: null, complet: null }; }
  const nom = sansDessin(paire[0]), complet = `${nom} = ${v.latin ?? v.famille}`, enLatin = mot => cacher(`nom latin : ${v.latin}`, mot);
  if (v.genre && (auHasard || !bonneTaille(v.francais))) {
    const def = cacher(`en français : ${nom}`, v.genre);
    return { mot: v.genre, def: ditQuelqueChose(def) ? def : enLatin(v.genre), genre: 'latin', complet };   // « Paulownia » est le même mot dans les deux langues
  }
  return { mot: v.francais, def: v.latin ? enLatin(v.francais) : normal(v.famille).slice(0, 5) === normal(v.francais).slice(0, 5) ? 'sa famille porte presque le même nom' : `un végétal de la famille des ${v.famille}`, genre: 'francais', complet };
}
export const QUOI = { latin: '🌿 Un végétal : le premier mot de son nom latin.', francais: '🌿 Un végétal : le premier mot de son nom français.' };
// Les mots de la partie, sans doublon (deux érables donnent un seul ERABLE).
export function motsDeLaPartie(paires, nombre, { melanger = l => l, hasard = Math.random } = {}) {
  const vus = new Set();
  return melanger(paires).map(p => motDe(p, hasard))
    .filter(m => bonneTaille(m.mot) && !/\.{4}|https?:/.test(m.def) && !vus.has(normal(m.mot)) && vus.add(normal(m.mot))).slice(0, nombre);
}
