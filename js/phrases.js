// Une phrase par ligne, et au moins deux mots par ligne, dans toutes les explications du site, sauf les cours (demande d'Anthony, 31/12/2026).
// La règle est posée ici une seule fois : les textes gardent leur écriture normale, un retour à la ligne est ajouté
// à l'écran entre deux phrases. Pour qu'un texte reste d'un seul tenant : lui donner la classe « sans-lignes ».

// Pages dont le texte EST du cours (ou sert à l'écrire) : on n'y touche pas.
const PAGES_DE_COURS = new Set(['cours', 'fiche', 'exercice', 'evaluation', 'guide', 'securite', 'calculs-metier', 'calendrier-jardin', 'plante-du-jour',
  'creer', 'proposer', 'demo-textes', 'stop-verifie']);
// Ce qui est une explication, et ce qui vient des cours à l'intérieur des autres pages (questions, réponses, corrigés).
const EXPLICATIONS = 'p, li, .doux, [role="status"], [role="alert"]';
// Titres, noms et boutons : on ne coupe pas les phrases, mais on garde au moins deux mots par ligne.
// Jamais le texte posé directement dans un bouton : des exercices comparent ce texte, lettre à lettre, à la bonne réponse.
const COURTS = 'h1, h2, h3, h4, strong, b, label, a, span, small';
const SAUF = ['question', 'reponse', 'enonce', 'definition', 'retour', 'corrige', 'exercice'].map(m => `[class*="${m}"]`)
  .concat('.sans-lignes', '[contenteditable]', 'textarea', 'svg', 'pre', 'code', 'table').join(',');

const FIN = /(?:[\p{L}\d%)»’'\uFE0F]|\p{Extended_Pictographic})[ \u00a0\u202f]?[.!?…]+(?:[ \u00a0\u202f]?»)?\s+(?=(?:[«“(]\s?)?(?:\p{Lu}|\p{Extended_Pictographic}|\p{So}))/gu;
const ABREGE = /(?:^|[\s(])(?:ex|etc|cf|n°|p|M|Mme|Mlle|Dr|St|Ste|\p{Lu})\.\s+$/u;
const mots = t => (t.match(/[\p{L}\d][\p{L}\d'’.,-]*/gu) ?? []).length;
const ouvert = (t, a, b) => t.split(a).length > t.split(b).length;

// « A. B ! C » → ['A.', 'B !', 'C']. Jamais à l'intérieur de parenthèses ou de guillemets.
export function phrases(texte) {
  const sortie = []; let debut = 0;
  for (const m of texte.matchAll(FIN)) {
    const fin = m.index + m[0].length, avant = texte.slice(debut, fin);
    if (ABREGE.test(avant) || ouvert(avant, '(', ')') || ouvert(avant, '«', '»')) continue;
    sortie.push(avant.trimEnd()); debut = fin;
  }
  sortie.push(texte.slice(debut));
  // Une phrase d'un seul mot (« Merci ! ») reste à côté de sa voisine : jamais un mot seul sur une ligne.
  const lignes = [];
  for (const p of sortie) if (lignes.length && (mots(p) < 2 || mots(lignes.at(-1)) < 2)) lignes[lignes.length - 1] += ` ${p}`; else lignes.push(p);
  return lignes;
}

// Les deux derniers mots d'une phrase restent ensemble (espace insécable), et un nombre reste avec le mot qui le suit :
// jamais un mot ou un chiffre tout seul sur une ligne (demande d'Anthony, 31/12/2026).
const INSECABLE = '\u00a0';
export function parDeux(phrase) {
  const p = phrase.replace(/ (?=[!?:;»%])/g, INSECABLE).replace(/« /g, `«${INSECABLE}`)
    .replace(/(^|[\s\u00a0(])(\d+) (?=\p{Ll})/gu, `$1$2${INSECABLE}`);
  const net = p.trim(), n = mots(net);
  if (n < 2) return p;
  if (n <= 3 && net.length <= 22) return p.replace(net, net.replaceAll(' ', INSECABLE));   // « Cerisier du Japon », « Boîte 1 »
  return p.replace(/([^ ]+) +([^ ]+)( *)$/u, (tout, a, b, fin) => (mots(b) < 2 && a.length + b.length <= 28 ? `${a}${INSECABLE}${b}${fin}` : tout));
}

function mettreALaLigne(noeud) {
  const parent = noeud.parentElement;
  if (!parent || noeud.data.length < 8 || parent.tagName === 'BUTTON' || parent.closest(SAUF)) return;
  if (!parent.closest(EXPLICATIONS)) {
    if (parent.closest(COURTS)) { const t = parDeux(noeud.data); if (t !== noeud.data) noeud.data = t; }
    return;
  }
  const morceaux = phrases(noeud.data).map(parDeux);
  if (morceaux.length < 2) { if (morceaux[0] !== noeud.data) noeud.data = morceaux[0]; return; }
  // L'espace reste devant le retour à la ligne : la lecture à voix haute et la copie gardent des phrases séparées.
  noeud.replaceWith(...morceaux.flatMap((m, i) => (i ? [document.createElement('br'), m] : [m]).map((x, k, l) => (typeof x === 'string' && i < morceaux.length - 1 ? `${x} ` : x))));
}
function parcourir(racine) {
  if (racine.nodeType === 3) { mettreALaLigne(racine); return; }
  if (racine.nodeType !== 1 || racine.matches('svg, script, style')) return;
  const marche = document.createTreeWalker(racine, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    n => (n.nodeType === 1 ? (n.matches('svg, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT));
  const textes = []; while (marche.nextNode()) textes.push(marche.currentNode);
  textes.forEach(mettreALaLigne);
}

export function installerPhrases() {
  const pageDeCours = () => PAGES_DE_COURS.has(location.hash.replace(/^#\/?/, '').split('/')[0]);
  if (!pageDeCours()) parcourir(document.body);
  new MutationObserver(liste => { if (!pageDeCours()) for (const m of liste) for (const n of m.addedNodes) if (n.isConnected) parcourir(n); })
    .observe(document.body, { childList: true, subtree: true });
}
