// Aide à la lecture, à la manière de LireCouleur : découper un mot français en SYLLABES ÉCRITES, repérer les SONS
// écrits avec plusieurs lettres (ou, on, an, ch…), les LETTRES MUETTES les plus sûres et les lettres b d p q.
// Règles simples de l'école (pas un dictionnaire) : elles se trompent parfois sur des mots rares — c'est une aide.
// Aucune dépendance : ce fichier est aussi testé avec Node (tests/syllabes.test.mjs).

const VOYELLES = 'aeiouyàâäéèêëîïôöùûüœæ';
const estVoyelle = c => VOYELLES.includes(c);
// Deux consonnes qu'on ne sépare pas (elles commencent la syllabe suivante) : bl, br, ch, cl, cr…
const INSEPARABLES = new Set(['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'vr', 'ch', 'ph', 'th', 'gn', 'rh']);
// Une voyelle accentuée après une autre voyelle se prononce à part : po-è-me, na-ïf, thé-â-tre, ré-el.
const HIATUS_APRES = 'éèêëïüâ';

// Découpe le mot (en minuscules) en unités : { t: texte, v: voyelle ? }.
function unites(m) {
  const u = [];
  for (let i = 0; i < m.length;) {
    const c = m[i], d = m[i + 1];
    if (c === 'q' && d === 'u') { u.push({ t: 'qu', v: false }); i += 2; continue; }
    if (c === 'g' && d === 'u' && 'eiéèêy'.includes(m[i + 2] ?? '-')) { u.push({ t: 'gu', v: false }); i += 2; continue; }
    // y entre deux voyelles (payer, noyau) : il sert de consonne.
    if (c === 'y' && i > 0 && estVoyelle(m[i - 1]) && d && estVoyelle(d)) { u.push({ t: 'y', v: false }); i++; continue; }
    if (estVoyelle(c)) {
      let j = i + 1;
      while (j < m.length && estVoyelle(m[j]) && !(m[j] === 'y' && m[j + 1] && estVoyelle(m[j + 1]))
        && !HIATUS_APRES.includes(m[j]) && !(m[j - 1] === 'é' && m[j] !== 'e')) j++;
      // « ée », « ée(s) » restent ensemble (an-née) ; « éa », « éo »… se séparent (ré-el, thé-â-tre).
      u.push({ t: m.slice(i, j), v: true }); i = j; continue;
    }
    u.push({ t: c, v: false }); i++;
  }
  return u;
}

// Les syllabes écrites d'un mot : un tableau de morceaux du mot ORIGINAL (majuscules et accents gardés).
export function syllabes(mot) {
  const m = mot.toLowerCase();
  if (m.length < 3) return [mot];
  const u = unites(m);
  const noyaux = u.map((x, i) => (x.v ? i : -1)).filter(i => i >= 0);
  if (noyaux.length < 2) return [mot];
  const coupes = [];                         // index d'unité où commence chaque nouvelle syllabe
  for (let k = 0; k < noyaux.length - 1; k++) {
    const a = noyaux[k], b = noyaux[k + 1];
    const cons = u.slice(a + 1, b).map(x => x.t);
    if (cons.length === 0) { coupes.push(b); continue; }                     // po-è-me
    if (cons.length === 1) { coupes.push(a + 1); continue; }                 // ga-zon
    const deux = cons.slice(-2).join('');
    // La dernière paire inséparable part avec la voyelle suivante (ta-bleau, ar-bre) ; sinon on coupe avant la dernière consonne.
    coupes.push(INSEPARABLES.has(deux) ? b - 2 : b - 1);
  }
  const res = []; let pos = 0, debut = 0;
  const longueurs = u.map(x => x.t.length);
  let idx = 0;
  for (const c of coupes) {
    while (idx < c) { pos += longueurs[idx]; idx++; }
    res.push(mot.slice(debut, pos)); debut = pos;
  }
  res.push(mot.slice(debut));
  return res.filter(Boolean);
}

// Les sons écrits avec plusieurs lettres, chacun avec sa « famille » (une couleur par famille).
// Ordre : les plus longs d'abord. « nasal » : le son n'existe que si la lettre suivante n'est ni une voyelle ni n/m.
const SONS = [
  ['eau', 'o'], ['ain', 'in', 1], ['aim', 'in', 1], ['ein', 'in', 1], ['oin', 'oin', 1], ['ill', 'ill'],
  ['ou', 'ou'], ['où', 'ou'], ['oi', 'oi'], ['au', 'o'], ['ai', 'ai'], ['ei', 'ai'], ['eu', 'eu'], ['œu', 'eu'],
  ['an', 'an', 1], ['am', 'an', 1], ['en', 'an', 1], ['em', 'an', 1], ['on', 'on', 1], ['om', 'on', 1],
  ['in', 'in', 1], ['im', 'in', 1], ['un', 'in', 1], ['um', 'in', 1], ['yn', 'in', 1],
  ['ch', 'ch'], ['ph', 'f'], ['gn', 'gn'], ['qu', 'k'],
];
export const FAMILLES_SONS = { ou: 'ou', on: 'on', an: 'an / en', in: 'in / ain / un', oi: 'oi', oin: 'oin', o: 'au / eau', ai: 'ai / ei', eu: 'eu', ill: 'ill', ch: 'ch', f: 'ph', gn: 'gn', k: 'qu' };

// Pour chaque lettre du mot : sa famille de son (ou null) et un numéro de groupe (les lettres d'un même son).
export function sons(mot) {
  const m = mot.toLowerCase();
  const famille = Array(m.length).fill(null), groupe = Array(m.length).fill(-1);
  let g = 0;
  for (let i = 0; i < m.length;) {
    const trouve = SONS.find(([s, , nasal]) => m.startsWith(s, i) && !(nasal && /[aeiouyàâéèêëîïôûùünm]/.test(m[i + s.length] ?? '')));
    // « en » de fin de verbe (« ils plantENT ») ou « ent » muet : on ne colore pas « en » s'il est suivi de « t » final… on laisse : trop incertain.
    if (trouve && !(trouve[0] === 'ill' && i === 0)) {
      for (let k = 0; k < trouve[0].length; k++) { famille[i + k] = trouve[1]; groupe[i + k] = g; }
      g++; i += trouve[0].length;
    } else i++;
  }
  return { famille, groupe };
}

// Les lettres muettes les plus sûres : le e final (arbre, haie, année), le s / x / t / d / p / z de fin de mot
// (gazons, petit, printemps, nez). On ne touche pas aux mots courts ni aux exceptions connues (bus, plus, os…).
const PRONONCES = new Set(['bus', 'plus', 'os', 'ours', 'fils', 'sens', 'mars', 'as', 'hélas', 'cactus', 'humus', 'lys', 'tennis', 'iris', 'maïs', 'virus', 'bonus', 'atlas', 'oasis',
  'est', 'ouest', 'sud', 'net', 'but', 'août', 'huit', 'sept', 'brut', 'chut', 'zut', 'mat', 'fat', 'rap', 'stop', 'cap', 'top', 'gaz', 'jazz', 'quiz', 'tous', 'clos', 'bis', 'vis', 'ananas', 'express']);
export function muettes(mot) {
  const m = mot.toLowerCase();
  const res = Array(m.length).fill(false);
  if (m.length < 3 || PRONONCES.has(m) || !/[aeiouyàâéèêëîïôûùü]/.test(m.slice(0, -1))) return res;
  let i = m.length - 1;
  if ('sx'.includes(m[i])) { res[i] = true; i--; }                                 // arbreS, deuX, gazonS, leS
  if (m[i] === 'e' && i >= 2 && m.slice(0, i + 1) !== 'que') res[i] = true;        // arbrE, haiE, annéE (pas « le », « que »)
  else if ('tdp'.includes(m[i]) && i >= 2) res[i] = true;                          // peTit, granD, chamP, enfanTs, printemPs
  else if (m[i] === 'z' && i === m.length - 1) res[i] = true;                       // neZ, cheZ
  // -ent des verbes au pluriel : trop incertain (souvent / ils plantent), on n'y touche pas.
  return res;
}

// Le découpage d'un texte en morceaux : mots (lettres) et le reste (espaces, ponctuation, chiffres).
export function morceaux(texte) {
  return texte.match(/[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+|[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+/g) ?? [];
}
export const estMot = s => /^[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]/.test(s);
