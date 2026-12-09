// Propositions automatiques d'exercices pour UNE partie numérotée d'un cours.
// Tout est calculé dans le navigateur à partir du texte de la partie (rien n'est envoyé ailleurs) :
//   définitions (liste dt/dd ou « Mot : explication »)  → relier par paires
//   liste numérotée (étapes)                             → remettre dans l'ordre
//   « Pour creuser : la bêche, la pelle… » ou « … (a, b, c) : … » → classer par groupes
//   mots en gras dans les phrases                         → texte à trous (choisir / écrire), QCM, vrai ou faux
// La liste rendue est rangée de la proposition la plus adaptée à la moins adaptée. Le professeur valide ou passe à la suivante.
import { melanger, normaliser } from './outils.js';
import { titreCorrect, phraseCorrecte, enPhrases, ponctuer, accentuer } from './ecrire-correct.js';

const propre = t => String(t ?? '').replace(/\s+/g, ' ').trim();
const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);
const sansArticle = t => propre(t).replace(/^(le |la |les |l'|l’|un |une |des |du |de la |de l'|d')/i, '');
const motCourt = t => t.length >= 2 && t.length <= 32 && t.split(' ').length <= 3;

function lire(html) {
  return new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html').body.firstElementChild;
}

// Petits mots qui ne font jamais une bonne réponse (« Les », « De plus », « que nous »…).
const MOTS_VIDES = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'de', 'd', 'du', 'et', 'ou', 'a', 'à', 'en', 'au', 'aux', 'plus', 'ainsi',
  'donc', 'mais', 'il', 'elle', 'ils', 'elles', 'on', 'nous', 'vous', 'ce', 'ces', 'son', 'sa', 'ses', 'que', 'qui', 'quel', 'quelle', 'quels',
  'quelles', 'dans', 'sur', 'sous', 'pour', 'par', 'avec', 'sans', 'chez', 'est', 'sont', 'y', 'ne', 'pas', 'se', 'leur', 'leurs', 'cela', 'ceci']);
const vide = t => normaliser(t).split(/[\s'-]+/).filter(Boolean).every(m => MOTS_VIDES.has(m));

// Le texte d'un élément avec ses mots en gras entre *étoiles*, réparé (09/12/2026) : les Word convertis coupent parfois un
// gras en deux (« piq » + « uetage ») ou le collent au mot voisin ; les espaces au bord du gras sont gardés.
function texteMarque(el) {
  const copie = el.cloneNode(true);
  copie.querySelectorAll('b, strong').forEach(b => {
    const brut = b.textContent.replace(/\s+/g, ' ');
    const t = brut.trim();
    const avant = /^\s/.test(brut) ? ' ' : '', apres = /\s$/.test(brut) ? ' ' : '';
    b.replaceWith(t ? (motCourt(t) && !vide(t) ? `${avant}*${t}*${apres}` : `${avant}${t}${apres}`) : brut);
  });
  let x = propre(copie.textContent).replace(/\*\*/g, '');                       // deux gras collés = un seul mot
  for (let i = 0; i < 3; i++) x = x.replace(/(\p{L})\*([^*]+)\*/gu, '$1$2').replace(/\*([^*]+)\*(\p{L})/gu, '$1$2');   // bout de mot : pas un trou
  return x.replace(/\*([^*]+)\*/g, (m, t) => (motCourt(t.trim()) && !vide(t) ? `*${t.trim()}*` : t));
}
const elementsTexte = racine => [...racine.querySelectorAll('p, li, dd')].filter(el => !el.querySelector('ul, ol') && !el.closest('.encadre strong'));

// Les mots en gras de tout le cours (réparés) : réserve de « mauvaises réponses » pour les QCM et les vrai/faux,
// avec la partie d'où ils viennent (les mots de la même partie sont préférés).
export function reserveDeMots(cours) {
  const vus = new Map();
  cours.parties.forEach((p, partie) => elementsTexte(lire(p.html)).forEach(el => {
    for (const m of texteMarque(el).matchAll(/(\S+)?\s*\*([^*]+)\*/g)) {
      const mot = m[2].replace(/[\s,;:.!?/]+$/, '');
      if (mot.length >= 3 && /^\p{L}/u.test(mot) && !/[:/]/.test(mot) && !vus.has(normaliser(mot))) vus.set(normaliser(mot), { mot, partie, nature: natureDe(mot, m[1]), accord: accordDe(mot, m[1]) });
    }
  }));
  return [...vus.values()];
}

// Les phrases utiles (09/12/2026 : une PHRASE entière, plus tout le paragraphe) : dans un paragraphe ou un élément de
// liste (sans liste imbriquée), chaque phrase qui contient des mots en gras courts. Écrites proprement (ecrire-correct.js).
// texteTrous garde les mots en gras entre *étoiles* (c'est la place exacte du mot : jamais un bout d'un autre mot).
function phrasesAvecGras(racine) {
  return elementsTexte(racine)
    .flatMap(el => enPhrases(texteMarque(el)).map(ph => {
      const texteTrous = phraseCorrecte(ph.replace(/[,;:\s]+$/, ''));
      const gras = [...texteTrous.matchAll(/\*([^*]+)\*/g)].map(m => m[1]);
      return { texteTrous, texte: texteTrous.replace(/\*/g, ''), gras };
    }))
    .filter(p => p.gras.length && p.texte.length >= 25 && p.texte.length <= 220 && p.texte.split(' ').length >= 6
      && !/^(est|sont|permet|permettent|doit|doivent|peut|peuvent|a|ont|sert|servent|et|ou|mais)\s/i.test(p.texte));   // bout de phrase coupé
}
// Une mauvaise réponse « de même nature » que la bonne : un nombre pour un nombre ; sinon un mot du cours avec le même
// nombre de mots, de préférence de la même partie, au même nombre (singulier / pluriel), avec ou sans article comme la
// bonne réponse. Jamais un petit mot vide, ni un mot déjà dans la phrase.
const estNombre = t => /^\d+([,.]\d+)?\s*(%|cm|m|mm|kg|g|l|°c?|ans?|fois|jours?|mois|heures?|h)?$/i.test(t);
const pluriel = t => /[sx]$/i.test(t.split(' ')[0]) || /^(les|des|ses|ces|aux) /i.test(t);
const article = t => /^(le|la|les|l['’]|un|une|des|du|de la|d['’])\s?/i.test(t);
const sansMajuscule = (t, modele) => (/^\p{Ll}/u.test(modele) && !/^\p{Lu}{2,}/u.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);
// Le rôle du mot dans la phrase, d'après le mot juste avant : un nom (après le, la, des, ses, l'…), un verbe à l'infinitif
// (après de, à, pour, faut, doit…), sinon « autre ». Une mauvaise réponse doit avoir le même rôle que la bonne.
const DETERMINANTS = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'ses', 'son', 'sa', 'leur', 'leurs', 'ce', 'cet', 'cette', 'ces', 'aux', 'au', 'nos', 'vos']);
const AVANT_VERBE = new Set(['de', 'd', 'a', 'pour', 'sans', 'faut', 'doit', 'doivent', 'peut', 'peuvent', 'savoir', 'afin']);
function natureDe(mot, avant) {
  if (estNombre(mot)) return 'nombre';
  const brut = String(avant ?? '').replace(/[«»"]/g, '');
  const a = normaliser(brut).split(/[' ]/).filter(Boolean).pop() ?? '';
  if (/^(le|la|les|un|une|des|du)\s/i.test(mot) || /^(l|d)['’]/i.test(mot) || DETERMINANTS.has(a) || /^(l|d|qu)['’]$/i.test(brut)) return 'nom';
  if (AVANT_VERBE.has(a) && /(er|ir|re)$/i.test(mot.split(' ')[0])) return 'verbe';
  return 'autre';
}
// L'accord d'un nom (09/12/2026 : « la conditions », « les lumière » ne doivent plus exister) : le petit mot devant
// (ou l'article du mot lui-même) donne le genre et le nombre : 'fs' (la, une, cette, sa), 'ms' (le, un, du, au, ce, cet, son),
// 'p' (les, des, ses, ces, aux, leurs, nos, vos), 'e' (l', d' : élidé, devant une voyelle). Inconnu → null.
const CATEGORIES = { la: 'fs', une: 'fs', cette: 'fs', sa: 'fs', le: 'ms', un: 'ms', du: 'ms', au: 'ms', ce: 'ms', cet: 'ms', son: 'ms',
  les: 'p', des: 'p', ses: 'p', ces: 'p', aux: 'p', leurs: 'p', nos: 'p', vos: 'p', l: 'e', d: 'e' };
function accordDe(mot, avant) {
  const sonArticle = normaliser(mot).match(/^(?:(la|une|le|un|du|les|des)\s|(l|d)')/);
  if (sonArticle) return { avecArticle: true, cat: CATEGORIES[sonArticle[1] ?? sonArticle[2]] };
  const a = normaliser(String(avant ?? '').replace(/[«»"]/g, '')).split(/[ ]/).filter(Boolean).pop() ?? '';
  const elide = a.match(/(^|')(l|d|qu)'$/) || /^(l|d)'$/.test(a);
  return { avecArticle: false, cat: elide ? 'e' : (CATEGORIES[a.split("'").pop()] ?? null) };
}
const voyelle = t => /^[aeiouyhàâéèêëîïôûü]/i.test(t);
function memeAccord(bonne, c) {
  if (bonne.avecArticle !== c.avecArticle || !bonne.cat || !c.cat) return false;
  if (bonne.cat === 'e') return (c.cat === 'e' || c.cat === 'ms' || c.cat === 'fs') && voyelle(c.mot);
  if (c.cat === 'e') return false;
  if (!bonne.avecArticle && (bonne.cat === 'fs' || bonne.cat === 'ms') && voyelle(c.mot)) return false;   // « la erreur » : non
  return bonne.cat === c.cat;
}
const echapper = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function memeNature(bonne, reserve, phrase, partie = null) {
  if (estNombre(bonne)) {
    const n = Number(bonne.match(/\d+([,.]\d+)?/)[0].replace(',', '.'));
    const unite = bonne.replace(/^[\d,.\s]+/, '');
    const proches = n >= 10 ? [n * 2, Math.round(n / 2), n * 10, Math.round(n / 10)] : [n + 1, n + 2, n * 2, Math.max(1, n - 1)];
    return melanger([...new Set(proches)].filter(x => x !== n && x > 0))
      .map(x => `${String(x).replace('.', ',')}${unite ? ` ${unite}` : ''}`.trim());
  }
  const mots = bonne.split(' ').length;
  const dejaLa = normaliser(phrase.replace(/\*/g, ''));
  const marque = phrase.match(new RegExp(`(\\S+)?\\s*\\*${echapper(bonne)}\\*`));
  const nature = natureDe(bonne, marque?.[1]);
  if (nature === 'autre') return [];                                    // rôle incertain : aucune mauvaise réponse inventée
  const accord = nature === 'nom' ? accordDe(bonne, marque?.[1]) : null;
  const candidats = reserve.filter(({ mot, nature: n }) => n === nature && !estNombre(mot) && !vide(mot) && normaliser(mot) !== normaliser(bonne)
    && Math.abs(mot.split(' ').length - mots) <= 1 && !dejaLa.includes(normaliser(mot)))
    .filter(c => !accord || memeAccord(accord, { ...c.accord, mot: c.mot }));
  const note = ({ mot, partie: p }) => (p === partie ? 3 : 0) + (mot.split(' ').length === mots ? 2 : 0)
    + (pluriel(mot) === pluriel(bonne) ? 1 : 0) + (article(mot) === article(bonne) ? 1 : 0) + Math.random();
  return candidats.map(c => ({ c, n: note(c) })).sort((x, y) => y.n - x.n).map(({ c }) => sansMajuscule(c.mot, bonne));
}
// Mettre une autre réponse À LA PLACE EXACTE du mot en gras (marqué *mot*), sans toucher au reste.
const remplacerGras = (texteTrous, bonne, par) => texteTrous.replace(`*${bonne}*`, par).replace(/\*/g, '');
// Le titre d'un exercice : ce qu'il faut faire, puis la partie (« Complète le texte — Qu’est-ce que le désherbage ? »).
const titreExercice = (action, titrePartie) => `${action} — ${titreCorrect(titrePartie)}`;

function definitions(racine) {
  const res = [];
  racine.querySelectorAll('dl').forEach(dl => dl.querySelectorAll('dt').forEach(dt => {
    const dd = dt.nextElementSibling;
    if (dd?.tagName === 'DD') res.push([propre(dt.textContent), majuscule(propre(dd.textContent).replace(/\.$/, ''))]);
  }));
  racine.querySelectorAll('p, li').forEach(el => {
    // « Pour creuser : la bêche, la pelle… » (plusieurs mots en gras) est une catégorie, pas une définition.
    if ([...el.querySelectorAll('b, strong')].filter(b => motCourt(propre(b.textContent))).length >= 2) return;
    const m = propre(el.textContent).match(/^([A-ZÀ-Üa-zà-ü'’ -]{3,30})\s*:\s+(.{10,140})$/);
    if (m && !/^(attention|à retenir|rappel|remarque|objectif|ta mission)$/i.test(m[1].trim())) res.push([m[1].trim(), majuscule(m[2].replace(/\.$/, ''))]);
  });
  return res;
}

function etapes(racine) {
  const ol = [...racine.querySelectorAll('ol')].find(o => o.children.length >= 3);
  return ol ? [...ol.children].map(li => propre(li.textContent).replace(/\.$/, '')) : [];   // les étapes telles qu'Anthony les a écrites
}

function groupes(racine) {
  const res = [];
  for (const li of racine.querySelectorAll('li')) {
    const t = propre(li.textContent);
    const enParentheses = t.match(/\(([^)]+)\)\s*:\s*(.+)$/);                // « … (forsythia, lilas) : je taille après la floraison. »
    if (enParentheses) { res.push({ nom: majuscule(enParentheses[2].replace(/^(je |j'|j’)\w+\s/i, '').replace(/\.$/, '')), elements: enParentheses[1].split(/,| et /).map(x => majuscule(propre(x))).filter(Boolean) }); continue; }
    const avecDeuxPoints = t.match(/^([^:]{3,40})\s*:\s*(.+)$/);              // « Pour creuser : la bêche, la pelle… »
    const gras = [...li.querySelectorAll('b, strong')].map(b => majuscule(sansArticle(b.textContent))).filter(motCourt);
    if (avecDeuxPoints && gras.length >= 2) res.push({ nom: avecDeuxPoints[1].trim(), elements: gras });
  }
  return res.length >= 2 ? res : [];
}

let numero = 0;
const ident = (coursId, partie, type) => `${coursId}-p${partie + 1}-${type}-${Date.now().toString(36)}${(numero++).toString(36)}`;

// Renvoie la liste des propositions pour la partie n°partie (index à partir de 0).
export function proposer(cours, partie) {
  const p = cours.parties[partie];
  const racine = lire(p.html);
  const reserve = reserveDeMots(cours);
  const phrases = phrasesAvecGras(racine);
  const props = [];
  const ajouter = (type, titre, consigne, donnees, pourquoi) => props.push({
    pourquoi, exercice: { id: ident(cours.id, partie, type), type, titre, consigne, partie, donnees },
  });

  const defs = definitions(racine).map(([a, b]) => [ponctuer(accentuer(a)), ponctuer(accentuer(b))]);
  if (defs.length >= 3) ajouter('paires', titreExercice('Relie les mots à leur définition', p.titre),
    'Relie chaque mot à sa définition. Touche d’abord un mot, puis touche la définition qui lui correspond. Recommence jusqu’au dernier mot.',
    { paires: defs.slice(0, 8) }, `${defs.length} définitions trouvées dans la partie.`);

  const etp = etapes(racine).map(e => ponctuer(accentuer(e)));
  if (etp.length >= 3) ajouter('ordre', titreExercice('Remets les étapes dans l’ordre', p.titre),
    'Remets les étapes dans l’ordre où on les fait sur le chantier, de la première à la dernière. Déplace chaque étape avec les flèches ↑ et ↓.',
    { elements: etp.slice(0, 10) }, `Liste numérotée de ${etp.length} étapes.`);

  const grp = groupes(racine).map(g => ({ nom: ponctuer(accentuer(g.nom)), elements: g.elements.map(e => ponctuer(accentuer(e))) }));
  if (grp.length >= 2) ajouter('groupes', titreExercice('Range chaque élément dans son groupe', p.titre),
    'Range chaque élément dans le bon groupe. Touche un élément, puis touche la boîte du groupe où il doit aller.',
    { groupes: grp.slice(0, 4) }, `${grp.length} catégories trouvées dans les listes.`);

  if (phrases.length) {
    const choix = phrases.slice(0, 5);
    const nbTrous = choix.reduce((s, x) => s + x.gras.length, 0);
    ajouter('trous', titreExercice('Complète le texte', p.titre),
      'Lis tout le texte. Pour chaque trou, ouvre la liste et choisis le mot du cours qui convient.',
      { mode: 'liste', texte: choix.map(x => x.texteTrous).join(' ') },
      `${nbTrous} mot(s) en gras dans ${choix.length} phrase(s) : l'élève choisit.`);

    // Les phrases où l'on peut inventer au moins 2 mauvaises réponses de même rôle que le mot en gras.
    const avecLeurres = phrases.map(x => {
      for (const bonne of x.gras) {
        const leurres = memeNature(bonne, reserve, x.texteTrous, partie);
        if (leurres.length >= 2) return { x, bonne, leurres };
      }
      return null;
    }).filter(Boolean);

    // QCM : la phrase du cours avec un trou ; 2 ou 3 mauvaises réponses de même nature que la bonne.
    const qcm = melanger(avecLeurres).slice(0, 4).map(({ x, bonne, leurres }) => {
      const choix = melanger([bonne, ...leurres.slice(0, 3)]);
      return { question: remplacerGras(x.texteTrous, bonne, '_____'), choix, bonnes: [choix.indexOf(bonne)] };
    });
    if (qcm.length) ajouter('qcm', titreExercice('Choisis le mot qui manque', p.titre),
      'Dans chaque phrase, un mot a été remplacé par un trait (_____). Choisis le mot qui va à cette place. Une seule réponse est juste.',
      { questions: qcm }, `${qcm.length} question(s) ; les mauvaises réponses ont le même rôle dans la phrase (un nom pour un nom, un verbe pour un verbe, un nombre pour un nombre).`);

    // Vrai ou faux : jusqu'à 2 phrases avec un mot changé (de même rôle) et 2 phrases vraies ; l'explication cite le cours.
    const fausses = melanger(avecLeurres).slice(0, 2).map(({ x, bonne, leurres }) => ({
      texte: remplacerGras(x.texteTrous, bonne, leurres[0]), vrai: false,
      explication: `Le cours dit : « ${x.texte} » (« ${bonne} », et non « ${leurres[0]} »).`,
    }));
    const dejaPrises = new Set(fausses.map(f => f.explication));
    const vraies = melanger(phrases.filter(x => ![...dejaPrises].some(e => e.includes(x.texte)))).slice(0, 4 - fausses.length)
      .map(x => ({ texte: x.texte, vrai: true, explication: `Le cours dit bien : « ${x.texte} ».` }));
    const vf = melanger([...fausses, ...vraies]);
    if (vf.length >= 2) ajouter('vraifaux', titreExercice('Vrai ou faux ?', p.titre),
      'Lis chaque phrase. Si elle dit la même chose que le cours, touche « Vrai ». Si un mot a été changé et qu’elle devient fausse, touche « Faux ».',
      { affirmations: vf }, 'Phrases du cours, dont certaines avec un mot changé (de même nature).');

    if (nbTrous >= 2) ajouter('trous', titreExercice('Écris les mots qui manquent', p.titre),
      'Lis tout le texte. Dans chaque trou, écris le mot du cours qui manque. Fais attention à l’orthographe.',
      { mode: 'saisie', texte: choix.map(x => x.texteTrous).join(' ') },
      'Même texte à trous, mais l’élève écrit lui-même les mots (plus difficile).');
  }
  return props;
}

// Le texte prêt à envoyer à Claude quand aucune proposition ne convient.
export function demandePourClaude(cours, partie, souhait = '') {
  const p = cours.parties[partie];
  return [
    `Claude, propose-moi un exercice pour le site des élèves.`,
    `Cours : « ${cours.titre} » (fichier contenu/cours/${cours.id}.json), partie ${partie + 1} : « ${p.titre} ».`,
    souhait ? `Ce que je voudrais : ${souhait}` : `Ce que je voudrais : un exercice plus pertinent que les propositions automatiques.`,
    `Écris-le au format de docs/MODELE DES EXERCICES.md, avec "partie": ${partie}.`,
  ].join('\n');
}
