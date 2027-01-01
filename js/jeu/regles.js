// Les règles du jeu de la forêt. Tout se calcule à partir du journal des actions de l'élève :
// rien n'est stocké à part, donc le professeur (et plus tard l'Atelier) voit exactement la même chose que l'élève.
//
//  GAGNER DES FEUILLES 🍃
//   - lire une partie du cours (« J'ai compris »)                 : +1 (une fois par partie)
//   - un exercice atteint 50 % / 80 % / 100 % (meilleur essai)      : +2 / +3 / +2 (chaque palier une seule fois)
//   - rendre une évaluation                                         : +5, et +5 de plus si elle est réussie à 80 %
//   - jouer une partie à deux au terrain de pétanque                 : +2 (3 parties par jour au plus)
//  DÉPENSER : planter un végétal, poser un élément de décor (fontaine, statue…), tracer une allée (prix par case),
//           changer le dessin d'un bâtiment (100 feuilles et plus, gardé pour toujours, non remboursé : apparences.js).
//  RETIRER : un végétal ou un décor retiré rend la moitié de son prix (arrondie en dessous) ; une case d'allée, tout.
//           Déplacer est gratuit.
//  FAIRE GRANDIR : un arbre grandit avec les feuilles gagnées APRÈS sa plantation (on continue à s'entraîner).
//  S'AGRANDIR : quand la forêt est remplie au tiers, l'élève peut acheter une rangée de cases tout autour
//               (20, 30, 40, 50… feuilles ; jusqu'à 26 × 26). Non remboursé.
//  DÉBLOQUER : de nouveaux végétaux (de plus en plus colorés) apparaissent selon les feuilles gagnées depuis le début.
//  SANTÉ : chaque exercice en retard (date passée, moins de 50 %) fatigue la forêt ; le rattraper la soigne.
import * as D from '../donnees.js';
import { OEUVRES } from './oeuvres.js';
import { feuillesApparences } from './apparences.js';
import { feuillesDuel } from '../jeux/duel-tenues.js';
import { ajouterNouvelles } from './especes-nouvelles.js';

// Les végétaux de la pépinière. forme = dessin (voir arbres.js) ; fleurs = couleur des fleurs, s'il y en a.
// debloque = feuilles GAGNÉES (depuis le début, même si elles ont été dépensées) pour que le végétal apparaisse
// dans la pépinière. Au départ : les classiques (2 conifères, 3 feuillus, quelques arbustes et fleurs simples) ;
// les plus jolis et les plus colorés (arbres en fleurs…) se débloquent petit à petit, en travaillant.
export const ESPECES = {
  // — Fleurs et vivaces —
  lavande:     { nom: 'Lavande',             categorie: 'fleurs',   forme: 'buisson',  couleur: '#6f8f5a', fleurs: '#9b7fd1', prix: 3,  debloque: 0,   phrase: 'Petite, parfumée, aime le soleil.' },
  graminee:    { nom: 'Graminée',            categorie: 'fleurs',   forme: 'touffe',   couleur: '#b9b46a', prix: 4,  debloque: 0,   phrase: 'Une touffe qui ondule au vent.' },
  tulipe:      { nom: 'Tulipes',             categorie: 'fleurs',   forme: 'tiges',    couleur: '#5f9a48', fleurs: '#e0413a', prix: 4,  debloque: 8,   phrase: 'Les premières couleurs du printemps.' },
  rosier:      { nom: 'Rosier',              categorie: 'fleurs',   forme: 'buisson',  couleur: '#4d7f3a', fleurs: '#d8344a', prix: 6,  debloque: 15,  phrase: 'Des fleurs rouges tout l\'été.' },
  iris:        { nom: 'Iris',                categorie: 'fleurs',   forme: 'tiges',    couleur: '#5a8f5a', fleurs: '#6a4fc4', prix: 6,  debloque: 25,  phrase: 'Feuilles en épée, fleurs violettes.' },
  echinacee:   { nom: 'Échinacée',           categorie: 'fleurs',   forme: 'tiges',    couleur: '#5f8f42', fleurs: '#e2709e', coeur: '#8a4a1e', prix: 7, debloque: 40, phrase: 'Une marguerite rose au cœur bombé.' },
  pivoine:     { nom: 'Pivoine',             categorie: 'fleurs',   forme: 'buisson',  couleur: '#4f8a40', fleurs: '#f08fb4', grosses: true, prix: 8, debloque: 60, phrase: 'D\'énormes fleurs roses parfumées.' },
  dahlia:      { nom: 'Dahlia',              categorie: 'fleurs',   forme: 'tiges',    couleur: '#4f7f3a', fleurs: '#f08a2c', coeur: '#f6d04a', prix: 9, debloque: 85, phrase: 'Des pompons orange jusqu\'à l\'automne.' },
  agapanthe:   { nom: 'Agapanthe',           categorie: 'fleurs',   forme: 'tiges',    couleur: '#5a9a52', fleurs: '#5f86e0', prix: 10, debloque: 110, phrase: 'Des boules bleues au bout de longues tiges.' },
  // — Arbustes —
  buis:        { nom: 'Buis',                categorie: 'arbustes', forme: 'buisson',  couleur: '#4f8a3c', prix: 5,  debloque: 0,   phrase: 'Petit, rond, toujours vert.' },
  troene:      { nom: 'Troène',              categorie: 'arbustes', forme: 'ovale',    couleur: '#5e9645', prix: 5,  debloque: 0,   phrase: 'L\'arbuste des haies, facile à tailler.' },
  fusain:      { nom: 'Fusain panaché',      categorie: 'arbustes', forme: 'buisson',  couleur: '#7fa64a', fleurs: '#e8e2a0', prix: 6, debloque: 0, phrase: 'Feuilles vertes bordées de crème.' },
  hortensia:   { nom: 'Hortensia',           categorie: 'arbustes', forme: 'buisson',  couleur: '#5a8f48', fleurs: '#7fa6e0', grosses: true, prix: 8, debloque: 10, phrase: 'De grosses boules de fleurs bleues.' },
  photinia:    { nom: 'Photinia',            categorie: 'arbustes', forme: 'buisson',  couleur: '#4f7f3a', fleurs: '#c8402e', prix: 9,  debloque: 20,  phrase: 'Ses jeunes pousses sont rouges.' },
  forsythia:   { nom: 'Forsythia',           categorie: 'arbustes', forme: 'eventail', couleur: '#6f9a3c', fleurs: '#f2c81e', prix: 10, debloque: 30,  phrase: 'Tout jaune à la fin de l\'hiver.' },
  lilas:       { nom: 'Lilas',               categorie: 'arbustes', forme: 'ovale',    couleur: '#4f8a40', fleurs: '#b48ad8', grappes: true, prix: 12, debloque: 45, phrase: 'Des grappes mauves qui sentent bon.' },
  weigela:     { nom: 'Weigela',             categorie: 'arbustes', forme: 'eventail', couleur: '#5a8a3a', fleurs: '#e8609a', prix: 12, debloque: 60,  phrase: 'Des branches couvertes de clochettes roses.' },
  ceanothe:    { nom: 'Céanothe',            categorie: 'arbustes', forme: 'buisson',  couleur: '#3f6f3a', fleurs: '#4a6fd8', prix: 14, debloque: 80,  phrase: 'Le « lilas de Californie », bleu intense.' },
  rhododendron:{ nom: 'Rhododendron',        categorie: 'arbustes', forme: 'buisson',  couleur: '#2f6a3a', fleurs: '#d0307e', grosses: true, prix: 15, debloque: 100, phrase: 'Des bouquets fuchsia au printemps.' },
  camelia:     { nom: 'Camélia',             categorie: 'arbustes', forme: 'ovale',    couleur: '#2f5f34', fleurs: '#e8495a', prix: 16, debloque: 130, phrase: 'Fleurit en plein hiver, rouge vif.' },
  // — Haies (une case = un tronçon ; posées côte à côte, elles forment une haie continue) —
  haie_basse:  { nom: 'Haie basse feuillue',  categorie: 'arbustes', forme: 'haie', hauteur: 'basse', feuillage: 'feuillu',  couleur: '#5e9645', prix: 6,  debloque: 0,  phrase: 'Troène taillé bas : pour border une allée.' },
  haie_haute:  { nom: 'Haie haute feuillue',  categorie: 'arbustes', forme: 'haie', hauteur: 'haute', feuillage: 'feuillu',  couleur: '#4f8a3a', prix: 9,  debloque: 10, phrase: 'Charmille : un mur vert qui cache la vue.' },
  haie_if:     { nom: 'Haie basse de conifères', categorie: 'arbustes', forme: 'haie', hauteur: 'basse', feuillage: 'conifere', couleur: '#2f5a3a', prix: 7, debloque: 20, phrase: 'If taillé au cordeau, vert sombre.' },
  haie_thuya:  { nom: 'Haie haute de conifères', categorie: 'arbustes', forme: 'haie', hauteur: 'haute', feuillage: 'conifere', couleur: '#3f6e3a', prix: 10, debloque: 35, phrase: 'Thuya : brise-vent et brise-vue toute l\'année.' },
  // — Arbres —
  pin:         { nom: 'Pin sylvestre',       categorie: 'arbres',   forme: 'conifere', couleur: '#2f6b45', prix: 10, debloque: 0,   phrase: 'Un conifère qui ne perd pas ses aiguilles.' },
  sapin:       { nom: 'Sapin',               categorie: 'arbres',   forme: 'sapin',    couleur: '#24573a', prix: 12, debloque: 0,   phrase: 'Pointu, sombre, un arbre des montagnes.' },
  bouleau:     { nom: 'Bouleau',             categorie: 'arbres',   forme: 'bouleau',  couleur: '#8cbf4a', prix: 12, debloque: 0,   phrase: 'Tronc blanc, feuillage léger.' },
  hetre:       { nom: 'Hêtre',               categorie: 'arbres',   forme: 'rond',     couleur: '#4f8f3a', prix: 14, debloque: 0,   phrase: 'Écorce lisse et grise, belle ombre.' },
  chene:       { nom: 'Chêne',               categorie: 'arbres',   forme: 'rond',     couleur: '#3f7a32', prix: 15, debloque: 0,   phrase: 'Le roi de la forêt.' },
  cypres:      { nom: 'Cyprès',              categorie: 'arbres',   forme: 'colonne',  couleur: '#2e5e3a', prix: 18, debloque: 15,  phrase: 'Haut et étroit comme une flamme.' },
  erable:      { nom: 'Érable',              categorie: 'arbres',   forme: 'rond',     couleur: '#c8572e', prix: 22, debloque: 25,  phrase: 'Il rougit à l\'automne.' },
  olivier:     { nom: 'Olivier',             categorie: 'arbres',   forme: 'rond',     couleur: '#8a9a6a', tronc: '#8a7a62', prix: 28, debloque: 40, phrase: 'Feuillage argenté, arbre du Sud.' },
  saule:       { nom: 'Saule pleureur',      categorie: 'arbres',   forme: 'pleureur', couleur: '#8ab84e', prix: 32, debloque: 55,  phrase: 'Ses branches tombent comme un rideau.' },
  pommier:     { nom: 'Pommier à fleurs',    categorie: 'arbres',   forme: 'rond',     couleur: '#5f9a40', fleurs: '#fbe3ea', dense: true, prix: 35, debloque: 70, phrase: 'Des nuages de fleurs blanches et roses.' },
  mimosa:      { nom: 'Mimosa',              categorie: 'arbres',   forme: 'rond',     couleur: '#7f9a5a', fleurs: '#f6d21e', dense: true, prix: 38, debloque: 90, phrase: 'Des pompons jaunes en plein hiver.' },
  cerisier:    { nom: 'Cerisier du Japon',   categorie: 'arbres',   forme: 'rond',     couleur: '#e58fb0', fleurs: '#fff1f6', dense: true, prix: 40, debloque: 110, phrase: 'Couvert de fleurs roses au printemps.' },
  judee:       { nom: 'Arbre de Judée',      categorie: 'arbres',   forme: 'rond',     couleur: '#c4579a', fleurs: '#e88cc4', dense: true, prix: 42, debloque: 130, phrase: 'Ses fleurs poussent même sur le tronc.' },
  erablejapon: { nom: 'Érable du Japon',     categorie: 'arbres',   forme: 'rond',     couleur: '#b8202e', couleurs: ['#8e1a28', '#d8402e'], prix: 45, debloque: 150, phrase: 'Un petit arbre rouge vif.' },
  liquidambar: { nom: 'Liquidambar',         categorie: 'arbres',   forme: 'rond',     couleur: '#e08a2a', couleurs: ['#b8302a', '#8a3a7a'], prix: 48, debloque: 175, phrase: 'À l\'automne : rouge, orange et violet.' },
  magnolia:    { nom: 'Magnolia',            categorie: 'arbres',   forme: 'rond',     couleur: '#4f7f3a', fleurs: '#f6e1ea', grosses: true, prix: 50, debloque: 200, phrase: 'De grandes fleurs blanches et roses.' },
  ginkgo:      { nom: 'Ginkgo',              categorie: 'arbres',   forme: 'rond',     couleur: '#f0c43a', couleurs: ['#d8a020', '#f6dc6a'], prix: 52, debloque: 220, phrase: 'L\'arbre aux feuilles d\'or, très ancien.' },
  jacaranda:   { nom: 'Jacaranda',           categorie: 'arbres',   forme: 'rond',     couleur: '#8a78d8', fleurs: '#b8a8f0', dense: true, prix: 55, debloque: 245, phrase: 'Un nuage de fleurs bleu-violet.' },
  sequoia:     { nom: 'Séquoia',             categorie: 'arbres',   forme: 'conifere', couleur: '#3a5e3a', tronc: '#9a4f2e', prix: 60, debloque: 280, phrase: 'Le géant : il peut vivre 2 000 ans.' },
};

// Le décor : à la taille des arbres (une statue est un peu plus petite qu'un arbre adulte). Voir objets.js.
export const OBJETS = {
  banc:      { nom: 'Banc',                       categorie: 'decor', prix: 8,  phrase: 'Pour s\'asseoir à l\'ombre.' },
  lanterne:  { nom: 'Lanterne',                   categorie: 'decor', prix: 10, phrase: 'Elle éclaire les allées.' },
  amphore:   { nom: 'Amphore grecque',            categorie: 'decor', prix: 12, phrase: 'Le grand vase de l\'Antiquité.' },
  colonne:   { nom: 'Colonne dorique',            categorie: 'decor', prix: 20, phrase: 'La colonne des temples grecs.' },
  buste:     { nom: 'Buste antique',              categorie: 'decor', prix: 25, phrase: 'Une tête de marbre sur son socle.' },
  fontaine:  { nom: 'Fontaine',                   categorie: 'decor', prix: 30, phrase: 'Un bassin et son jet d\'eau.' },
  bassin:    { nom: 'Bassin',                     categorie: 'decor', prix: 35, phrase: 'Des poissons et des nénuphars. Plante autour : les libellules viendront.' },
  venus:     { nom: 'Statue drapée',              categorie: 'decor', prix: 40, phrase: 'Inspirée des déesses grecques en marbre.' },
  discobole: { nom: 'Le lanceur de disque',       categorie: 'decor', prix: 45, phrase: 'Inspiré du célèbre Discobole grec.' },
  vasque:    { nom: 'Grande fontaine à étages',   categorie: 'decor', prix: 60, cases: 2, phrase: 'Trois vasques, l\'eau qui ruisselle. Prend 2 × 2 cases.' },
};

// Les allées : prix par case.
export const MATIERES = {
  sable:   { nom: 'Sable',              prix: 1, couleur: '#e3cf9a' },
  gravier: { nom: 'Gravier',            prix: 1, couleur: '#b8b2a5' },
  beton:   { nom: 'Béton',              prix: 2, couleur: '#c9c7c2' },
  pave:    { nom: 'Pavés',              prix: 2, couleur: '#9a8f86' },
  dalle:   { nom: 'Dalles',             prix: 3, couleur: '#d8cfc0' },
  pierre:  { nom: 'Pierres naturelles', prix: 3, couleur: '#a39a8b' },
  autobloquant: { nom: 'Pavés autobloquants', prix: 3, couleur: '#8f8a84' },
  opus:    { nom: 'Opus incertum',      prix: 4, couleur: '#f1ece0' },   // couleur = celle des joints (mortier clair)
};

// Les œuvres d'art célèbres (onglet « Œuvres d'art ») : du décor de prestige, qui se débloque avec les feuilles gagnées.
for (const [cle, o] of Object.entries(OEUVRES)) OBJETS[cle] = { nom: o.nom, categorie: 'art', prix: o.prix, debloque: o.debloque, phrase: o.phrase, ...(o.cases ? { cases: o.cases } : {}) };
ajouterNouvelles(ESPECES);      // 20 végétaux de plus, et les haies souples
export const CATALOGUE = { ...ESPECES, ...OBJETS };
export const estVegetal = cle => cle in ESPECES;
export const nomDe = cle => CATALOGUE[cle]?.nom ?? cle;
// Côté occupé par un élément (1 case, ou 2 × 2 pour la grande fontaine), et la liste de ses cases.
export const casesCote = cle => CATALOGUE[cle]?.cases ?? 1;
export function casesDe(e) {
  const t = casesCote(e.espece), res = [];
  for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) res.push([e.x + i, e.y + j]);
  return res;
}

export const FEUILLES_PAR_PARTIE = 2, PARTIES_PAR_JOUR = 3;
export const FEUILLES_BILAN = 5;   // bilan de la semaine fait (voir js/bilan.js)
export const PALIERS_EXERCICE = [[50, 2], [80, 3], [100, 2]];
export const STADES = [
  { nom: 'jeune pousse', apres: 0 },
  { nom: 'jeune arbre', apres: 5 },
  { nom: 'arbre adulte', apres: 15 },
];
// La forêt part de 6 × 6 cases. Quand elle est remplie au tiers (33 %), l'élève peut ACHETER une rangée de plus tout autour
// (jusqu'à 26 × 26 : l'île du village grandit avec elle). Chaque agrandissement coûte un peu plus cher que le précédent (voir prixAgrandissement).
// Les positions (x, y) sont comptées depuis l'ancien coin de la forêt : la zone de départ va de 2 à 7.
export const ZONE = { depart: 2, taille: 6, anneauxMax: 10, remplissage: 0.33 };
// Prix de l'agrandissement n° k+1 : 20, 30, 40, 50… (10 de plus à chaque fois).
export const prixAgrandissement = k => 20 + 10 * k;
export const TAILLE_FORET = ZONE.taille + 2 * ZONE.anneauxMax;   // la plus grande taille possible (26)

const pct = a => (a.max ? Math.round((a.score / a.max) * 100) : 0);

// Tous les gains de feuilles d'un élève, dans l'ordre, avec leur date (pour faire grandir les arbres).
export function gains(code) {
  const res = [], lues = new Set(), meilleurs = new Map(), evals = new Set(), acquises = new Set(), seances = new Set(), bilans = new Set();
  for (const a of D.actionsDe(code)) {
    if (a.type === 'lecture') {
      const cle = `${a.cours}#${a.partie}`;
      if (!lues.has(cle)) { lues.add(cle); res.push({ date: a.date, n: 1, pourquoi: 'partie lue' }); }
    } else if (a.type === 'exercice') {
      const avant = meilleurs.get(a.exercice) ?? 0, apres = pct(a);
      const n = PALIERS_EXERCICE.filter(([seuil]) => avant < seuil && apres >= seuil).reduce((s, [, g]) => s + g, 0);
      if (apres > avant) meilleurs.set(a.exercice, apres);
      if (n) res.push({ date: a.date, n, pourquoi: 'exercice' });
    } else if (a.type === 'leitner' && a.boite === 5 && !acquises.has(a.carte)) {   // boîte de Leitner : une notion acquise
      acquises.add(a.carte); res.push({ date: a.date, n: 1, pourquoi: 'carte acquise (boîte 5)' });
    } else if (a.type === 'leitner-seance' && !seances.has(a.date.slice(0, 10))) {   // une séance de révision par jour
      seances.add(a.date.slice(0, 10)); res.push({ date: a.date, n: 1, pourquoi: 'séance de révision' });
    } else if (a.type === 'test-temps' && D.estCompteTest(code)) {      // compte de test : « faire passer le temps »
      res.push({ date: a.date, n: a.n ?? 10, pourquoi: 'temps simulé (compte de test)' });
    } else if (a.type === 'bilan-semaine' && !bilans.has(a.semaine)) {   // bilan de la semaine fait : une fois par semaine
      bilans.add(a.semaine); res.push({ date: a.date, n: FEUILLES_BILAN, pourquoi: 'bilan de la semaine' });
    } else if (a.type === 'evaluation' && !evals.has(a.evaluation)) {
      evals.add(a.evaluation);
      res.push({ date: a.date, n: 5 + (a.total && a.note / a.total >= 0.8 ? 5 : 0), pourquoi: 'évaluation' });
    }
  }
  // Les parties jouées à deux au terrain de pétanque : +2 chacune, 3 parties comptées par jour au plus.
  const parJour = new Map();
  for (const p of [...D.partiesDe(code), ...D.partiesCoopDe(code)].sort((a, b) => a.date.localeCompare(b.date))) {
    const jour = p.date.slice(0, 10), n = parJour.get(jour) ?? 0;
    if (n >= PARTIES_PAR_JOUR) continue;
    parJour.set(jour, n + 1);
    res.push({ date: p.date, n: FEUILLES_PAR_PARTIE, pourquoi: 'partie au terrain de pétanque' });
  }
  return res;
}

// L'état actuel de la forêt, en rejouant le journal :
//   plantation { espece, x, y, cout }  → un végétal ou un décor apparaît (espece = clé du catalogue)
//   deplacement { cible, x, y }         → il change de case (il garde sa date : il ne repart pas de zéro)
//   retrait { cible }                   → il disparaît : la MOITIÉ de son prix est rendue (arrondie en dessous)
//   allee { matiere, x, y, cout }       → une case d'allée (remplace celle qui y était)
//   allee-retrait { x, y }              → la case d'allée disparaît (remboursée)
export function etatForet(code) {
  const elements = new Map(), allees = new Map();
  let perdues = 0;                     // feuilles non rendues lors des retraits (l'autre moitié du prix)
  for (const a of D.actionsDe(code)) {
    if (a.type === 'plantation') elements.set(a.id, { ...a });
    else if (a.type === 'deplacement' && elements.has(a.cible)) Object.assign(elements.get(a.cible), { x: a.x, y: a.y });
    else if (a.type === 'retrait' && elements.has(a.cible)) { const c = elements.get(a.cible).cout ?? 0; perdues += c - remboursement(c); elements.delete(a.cible); }
    else if (a.type === 'allee') allees.set(`${a.x},${a.y}`, { x: a.x, y: a.y, matiere: a.matiere, cout: a.cout ?? 0 });
    else if (a.type === 'allee-retrait') allees.delete(`${a.x},${a.y}`);
  }
  return { elements: [...elements.values()], allees: [...allees.values()], perdues };
}

// Retirer un végétal ou un décor rend la moitié de son prix, arrondie en dessous (une case d'allée : tout).
export const remboursement = cout => Math.floor((cout ?? 0) / 2);
export const plantations = code => etatForet(code).elements;
// Mode professeur : tout le village est débloqué (comme si toutes les feuilles étaient gagnées).
export const feuillesGagnees = code => (D.estToutDebloque(code) ? 1e6 : gains(code).reduce((s, g) => s + g.n, 0));
// Les agrandissements achetés (action « agrandissement » { cout }) : définitifs, ils ne sont pas remboursés.
export const agrandissementsAchetes = code => D.actionsDe(code).filter(a => a.type === 'agrandissement');
// Ce qui est dans la forêt coûte ; ce qui a été retiré est rendu. Les agrandissements restent payés.
export function feuillesDepensees(code) {
  const { elements, allees, perdues } = etatForet(code);
  return perdues + elements.reduce((s, e) => s + (e.cout ?? 0), 0) + allees.reduce((s, a) => s + a.cout, 0)
    + agrandissementsAchetes(code).reduce((s, a) => s + (a.cout ?? 0), 0) + feuillesApparences(code)
    + feuillesDuel(code);      // couleurs et habits des animaux du duel de questions
}
// Le compte de test du professeur a des feuilles illimitées (Infinity, affiché « ∞ »).
export const solde = code => (D.estCompteTest(code) ? Infinity : feuillesGagnees(code) - feuillesDepensees(code));
// Les végétaux débloqués : ceux dont le seuil est atteint par les feuilles gagnées (le compte de test aussi :
// ses boutons « faire passer le temps » permettent de voir les nouveautés apparaître).
export const estDebloque = (cle, gagnees) => ((ESPECES[cle] ?? OBJETS[cle])?.debloque ?? 0) <= gagnees;
export const especesDebloquees = code => { const g = feuillesGagnees(code); return [...Object.keys(ESPECES).filter(k => !ESPECES[k].choixDe), ...Object.keys(OEUVRES)].filter(k => estDebloque(k, g)); };
export const afficherFeuilles = n => (Number.isFinite(n) ? String(n) : '∞');

// Les végétaux et décors présents, avec le stade de croissance des végétaux.
export function arbres(code) {
  const g = gains(code);
  return plantations(code).map(p => {
    if (!estVegetal(p.espece)) return { ...p, objet: true, stade: 2, resteAvantStade: 0 };
    const apres = g.filter(x => x.date > p.date).reduce((s, x) => s + x.n, 0);
    const stade = STADES.reduce((k, s, i) => (apres >= s.apres ? i : k), 0);
    const prochain = STADES[stade + 1];
    return { ...p, stade, feuillesDepuis: apres, resteAvantStade: prochain ? prochain.apres - apres : 0 };
  });
}

// La zone de la forêt : de min (inclus) à max (exclu), en positions de forêt.
// Elle a autant de rangées en plus que d'agrandissements achetés (et contient toujours ce qui est déjà planté).
// « proposable » : remplie au tiers (agrandissements compris), on peut en acheter un de plus, au prix « prix ».
export function zone(elements, allees = [], achetes = 0) {
  const { depart, taille, anneauxMax, remplissage } = ZONE;
  const tout = [...elements.flatMap(e => casesDe(e).map(([x, y]) => ({ x, y }))), ...allees];
  let k = Math.min(achetes, anneauxMax);
  while (k < anneauxMax && tout.some(e => e.x < depart - k || e.y < depart - k || e.x >= depart + taille + k || e.y >= depart + taille + k)) k++;
  const t = taille + 2 * k;
  const occupation = elements.reduce((n, e) => n + casesCote(e.espece) ** 2, 0) + allees.length * 0.5;
  const pleine = k === anneauxMax;
  return { anneaux: k, min: depart - k, max: depart + taille + k, taille: t, pleine,
    remplissage: Math.min(1, occupation / t ** 2), seuil: remplissage,
    proposable: !pleine && occupation >= remplissage * t ** 2, prix: pleine ? null : prixAgrandissement(k) };
}
export function zoneDe(code) {
  const { elements, allees } = etatForet(code);
  // Chaque achat note la rangée obtenue (« anneau » : 1, 2, 3…) : on garde la plus grande.
  return zone(elements, allees, Math.max(0, ...agrandissementsAchetes(code).map(a => a.anneau ?? 0)));
}

// Les exercices à faire, avec leur date et leur état (fait / en retard / à venir).
export async function aFaire(code, coursListe) {
  const meilleurs = D.meilleursResultats(code);
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const liste = [];
  for (const c of coursListe) {
    for (const [exId, date] of Object.entries(c.echeances ?? {})) {
      const ex = await D.exercice(exId).catch(() => null);
      if (!ex) continue;
      const fait = (meilleurs.get(exId)?.pct ?? 0) >= 50;
      liste.push({ cours: c, exercice: ex, date, fait, enRetard: !fait && date < aujourdhui });
    }
  }
  return liste.sort((a, b) => a.date.localeCompare(b.date));
}

// La santé de la forêt (0 à 100) et ce qu'on en dit à l'élève.
export function sante(liste) {
  const retards = liste.filter(x => x.enRetard).length;
  const valeur = Math.max(10, 100 - retards * 25);
  const etat = valeur >= 100 ? { cle: 'forme', texte: 'Ta forêt est en pleine forme !' }
    : valeur >= 75 ? { cle: 'fatigue', texte: 'Ta forêt est un peu fatiguée.' }
    : valeur >= 50 ? { cle: 'soif', texte: 'Ta forêt jaunit : elle a besoin de toi.' }
    : { cle: 'malade', texte: 'Ta forêt perd ses feuilles !' };
  return { valeur, retards, ...etat };
}
