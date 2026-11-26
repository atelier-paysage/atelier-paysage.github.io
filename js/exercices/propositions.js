// Propositions automatiques d'exercices pour UNE partie numérotée d'un cours.
// Tout est calculé dans le navigateur à partir du texte de la partie (rien n'est envoyé ailleurs) :
//   définitions (liste dt/dd ou « Mot : explication »)  → relier par paires
//   liste numérotée (étapes)                             → remettre dans l'ordre
//   « Pour creuser : la bêche, la pelle… » ou « … (a, b, c) : … » → classer par groupes
//   mots en gras dans les phrases                         → texte à trous (choisir / écrire), QCM, vrai ou faux
// La liste rendue est rangée de la proposition la plus adaptée à la moins adaptée. Le professeur valide ou passe à la suivante.
import { melanger, normaliser } from './outils.js';

const propre = t => String(t ?? '').replace(/\s+/g, ' ').trim();
const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);
const sansArticle = t => propre(t).replace(/^(le |la |les |l'|l’|un |une |des |du |de la |de l'|d')/i, '');
const motCourt = t => t.length >= 2 && t.length <= 32 && t.split(' ').length <= 3;

function lire(html) {
  return new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html').body.firstElementChild;
}

// Les mots en gras de tout le cours : réserve de « mauvaises réponses » pour les QCM et les vrai/faux.
export function reserveDeMots(cours) {
  const mots = cours.parties.flatMap(p => [...lire(p.html).querySelectorAll('b, strong')].map(b => propre(b.textContent)));
  return [...new Map(mots.filter(motCourt).map(m => [normaliser(m), m])).values()];
}

// Les phrases utiles : un paragraphe ou un élément de liste (sans liste imbriquée) qui contient des mots en gras courts.
function phrasesAvecGras(racine) {
  return [...racine.querySelectorAll('p, li, dd')].filter(el => !el.querySelector('ul, ol') && !el.closest('.encadre strong'))
    .map(el => {
      const gras = [...el.querySelectorAll('b, strong')].map(b => propre(b.textContent)).filter(motCourt);
      const copie = el.cloneNode(true);
      copie.querySelectorAll('b, strong').forEach(b => { const t = propre(b.textContent); b.replaceWith(motCourt(t) ? `*${t}*` : t); });
      return { texteTrous: propre(copie.textContent), texte: propre(el.textContent), gras };
    })
    .filter(p => p.gras.length && p.texte.length >= 20 && p.texte.length <= 240);
}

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

  const defs = definitions(racine);
  if (defs.length >= 3) ajouter('paires', `${p.titre} : relie les mots`, 'Relie chaque mot à sa définition : touche un mot, puis sa définition.',
    { paires: defs.slice(0, 8) }, `${defs.length} définitions trouvées dans la partie.`);

  const etp = etapes(racine);
  if (etp.length >= 3) ajouter('ordre', `${p.titre} : remets dans l'ordre`, 'Remets les étapes dans le bon ordre avec les flèches.',
    { elements: etp.slice(0, 10) }, `Liste numérotée de ${etp.length} étapes.`);

  const grp = groupes(racine);
  if (grp.length >= 2) ajouter('groupes', `${p.titre} : range dans la bonne boîte`, 'Touche un élément, puis touche la bonne boîte.',
    { groupes: grp.slice(0, 4) }, `${grp.length} catégories trouvées dans les listes.`);

  if (phrases.length) {
    const choix = phrases.slice(0, 5);
    const nbTrous = choix.reduce((s, x) => s + x.gras.length, 0);
    ajouter('trous', `${p.titre} : complète`, 'Choisis le bon mot pour chaque trou.', { mode: 'liste', texte: choix.map(x => x.texteTrous).join(' ') },
      `${nbTrous} mot(s) en gras dans ${choix.length} phrase(s) : l'élève choisit.`);

    const qcm = melanger(phrases).slice(0, 4).map(x => {
      const bonne = x.gras[0];
      const autres = melanger(reserve.filter(m => normaliser(m) !== normaliser(bonne) && !x.gras.some(g => normaliser(g) === normaliser(m)))).slice(0, 3);
      return { question: x.texte.replace(bonne, '_____'), choix: melanger([bonne, ...autres]), bonne };
    }).filter(q => q.choix.length >= 3).map(q => ({ question: q.question, choix: q.choix, bonnes: [q.choix.indexOf(q.bonne)] }));
    if (qcm.length) ajouter('qcm', `${p.titre} : choisis le bon mot`, 'Pour chaque phrase, choisis le mot qui manque.', { questions: qcm },
      `${qcm.length} question(s) ; les mauvaises réponses viennent des autres mots du cours.`);

    const vf = melanger(phrases).slice(0, 4).map((x, i) => {
      const faux = i % 2 === 1 ? melanger(reserve.filter(m => !x.gras.some(g => normaliser(g) === normaliser(m))))[0] : null;
      return faux ? { texte: x.texte.replace(x.gras[0], faux), vrai: false, explication: x.texte }
        : { texte: x.texte, vrai: true, explication: 'C\'est écrit dans le cours.' };
    });
    if (vf.length >= 2) ajouter('vraifaux', `${p.titre} : vrai ou faux ?`, 'Pour chaque phrase, réponds vrai ou faux.', { affirmations: vf },
      'Phrases du cours, dont certaines avec un mot changé.');

    if (nbTrous >= 2) ajouter('trous', `${p.titre} : écris le mot`, 'Écris le mot qui manque.', { mode: 'saisie', texte: choix.map(x => x.texteTrous).join(' ') },
      'Même texte à trous, mais l\'élève écrit lui-même les mots (plus difficile).');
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
