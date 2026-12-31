// La page d'un cours écrit avec les blocs de l'éditeur de l'Atelier, au style des cours d'Anthony.
// À la fin de chaque grande partie (titre de niveau 1) : un exercice pour vérifier que la partie est comprise
// (questions, schéma à compléter, classement…). Le réussir débloque la partie suivante.
//   - Réussi = au moins SEUIL % de bonnes réponses ;
//   - après une erreur : la notion est reformulée, de plus en plus simplement (« aides » du bloc controle) ;
//   - après ESSAIS_MAX essais, la suite se débloque quand même ; la partie est marquée « à retravailler »
//     (dans le sommaire, à la fin du cours, et le professeur voit le score bas).
// Les niveaux de lecture (Standard, Complété, Simplifié, Imagé) : voir docs/ADAPTER LES COURS.md.
import { h, vider } from '../dom.js';
import { boutonConsigne } from './consigne-aide.js';
import * as D from '../donnees.js';
import { TYPES, lancerExercice } from '../exercices/moteur.js';
import { bilanCours } from '../pages/calculs.js';
import { avecGain } from '../jeu/annonce.js';
import { niveauDe, choisirNiveau, preparerMots, selecteurNiveau } from '../pages/niveaux-lecture.js';
import { remplacerPictos } from './dessins-pictos.js';
import { rendreBloc, blocPourNiveau, decouper, encadre } from './blocs.js';
import { champsACompleter } from './completer.js';
import { cacherReponses, retirerFichesPapier } from './reponses-cachees.js';
import { boutonEcouter, arreterLecture } from './voix.js';
import { ecouterParVegetal } from './ecouter-vegetal.js';
import { ESSAIS_SUFFISENT } from './fiche-synthese.js';
import { titreCorrect } from '../exercices/ecrire-correct.js';
import { activerLearningApps } from './learningapps.js';
import { lancerVisite, visiteSiPremiereFois } from '../visite.js';
import { ouvrirCommentaire } from '../commentaire.js';
import { exercicesDuMilieu } from './milieu-partie.js';
import { lecteur } from '../pages/exercice.js';

const VISITE_COURS = [
  { icone: '📖', titre: 'Un cours', texte: 'Tu lis le cours partie par partie. À la fin de chaque partie, quelques questions débloquent la suite.' },
  { icone: '👓', titre: 'Choisis ta version', cible: '.selecteur-niveau', texte: 'Standard : tu complètes les mots. Complété : tout est écrit. Simplifié : l\'essentiel. Imagé : surtout des images.' },
  { icone: '🔊', titre: 'Écouter', cible: '.bouton-ecouter', texte: 'Touche « Écouter » : l\'ordinateur te lit la partie à voix haute.' },
  { icone: '✏️', titre: 'Les mots à compléter', cible: '.case-mot', texte: 'Tape le mot qui manque, puis « Vérifier mes mots ». Vert : c\'est juste. Rouge : la correction s\'affiche.' },
  { icone: '🧠', titre: 'Je vérifie que j\'ai compris', cible: '.controle-partie', texte: 'Réponds aux questions. Une erreur ? Une explication plus simple t\'aide, puis tu réessaies.' },
  { icone: '🔒', titre: 'La partie suivante', cible: '.partie-verrouillee', texte: 'Elle s\'ouvre quand tu as répondu aux questions de la partie d\'avant.' },
  { icone: '📝', titre: 'À la fin', texte: 'Tu pourras t\'entraîner à l\'évaluation, comme en classe, autant de fois que tu veux.' },
];

export const SEUIL = 50, ESSAIS_MAX = 3;
const cleToutVoir = code => `site.toutvoir.${code}`;

// L'état du contrôle d'une partie : { fait, reussi, debloque, aRetravailler, pct, essais }.
export function etatControle(meilleurs, exId) {
  if (!exId) return { fait: false, reussi: true, debloque: true, aRetravailler: false, pct: null, essais: 0 };
  const m = meilleurs.get(exId);
  const pct = m?.pct ?? null, essais = m?.essais ?? 0;
  const reussi = pct != null && pct >= SEUIL, debloque = reussi || essais >= ESSAIS_MAX;
  return { fait: essais > 0, reussi, debloque, aRetravailler: debloque && !reussi, pct, essais };
}

// Un exercice tel qu'il se présente au niveau choisi (variante « niveaux » de l'exercice, même identifiant).
export function exercicePourNiveau(ex, niveau) {
  const v = niveau === 'image' ? (ex.niveaux?.image ?? ex.niveaux?.simplifie) : ex.niveaux?.[niveau];
  return v ? { ...ex, ...v, donnees: v.donnees ?? ex.donnees } : ex;
}

// Le contrôle automatique d'une partie : les phrases qui contiennent ses mots en rouge (la « réponse » dans les cours
// d'Anthony) deviennent un texte à trous ; l'élève choisit le bon mot dans la liste. Il faut au moins 2 mots rouges.
function exerciceDesMotsRouges(html, titre, partie) {
  const div = document.createElement('div'); div.innerHTML = html;
  const court = x => { const t = x.textContent.trim(); return t.length >= 2 && t.length <= 30; };
  // 1. Des phrases (assez de texte autour du mot rouge) → texte à trous.
  const phrases = [];
  let mots = 0;
  for (const el of div.querySelectorAll('p, li')) {
    const reps = [...el.querySelectorAll('.rep')].filter(court);
    const autour = el.textContent.length - reps.reduce((n, x) => n + x.textContent.length, 0);
    if (!reps.length || autour < 15 || el.textContent.length > 220) continue;
    const copie = el.cloneNode(true);
    [...copie.querySelectorAll('.rep')].filter(court).forEach(x => { x.textContent = `*${x.textContent.trim().replace(/\*/g, '')}*`; });
    phrases.push(copie.textContent.replace(/\s+/g, ' ').trim());
    mots += reps.length;
    if (phrases.length >= 5) break;
  }
  if (mots >= 2) return { type: 'trous', titre: `Complétez les phrases — ${titreCorrect(titre)}`, consigne: 'Lisez chaque phrase en entier. Pour chaque trou, ouvrez la liste et choisissez le mot du cours qui convient.', partie, donnees: { mode: 'liste', texte: phrases.join(' ') } };
  // 2. Des tableaux dont une case est en rouge → relier la ligne à sa réponse.
  const paires = [];
  for (const tr of div.querySelectorAll('tr')) {
    const cases = [...tr.children];
    const rouge = cases.find(td => td.querySelector('.rep') && court(td));
    const autre = cases.find(td => td !== rouge && !td.querySelector('.rep') && td.textContent.trim().length >= 2 && td.textContent.trim().length <= 60);
    if (rouge && autre) paires.push([autre.textContent.replace(/\s+/g, ' ').trim(), rouge.textContent.replace(/\s+/g, ' ').trim()]);
    if (paires.length >= 6) break;
  }
  if (paires.length >= 3) return { type: 'paires', titre: `Reliez — ${titreCorrect(titre)}`, consigne: 'Reliez chaque élément de gauche à la réponse qui lui correspond à droite : touchez d’abord l’élément, puis sa réponse.', partie, donnees: { paires } };
  return null;
}

// Le contrôle de fin de partie que voient les élèves : celui écrit dans l'Atelier, sinon celui proposé automatiquement
// (même calcul que dans afficher, plus bas). p : une partie de decouper(c.blocs). → { ex, auto } ou null.
// Sert aussi à la page professeur « Vérifier un cours et ses exercices » (pages/propositions.js).
export async function controleDePartie(c, p, n) {
  if (p.controle) { const ex = await D.exercice(p.controle).catch(() => null); return ex ? { ex, auto: false } : null; }
  try {
    const exo = exerciceDesMotsRouges(c.parties[n]?.html ?? '', p.titre, n);   // idée 240 : plus de proposition au hasard non relue (seulement les mots en rouge d’Anthony)
    return exo ? { ex: { ...exo, id: `${c.id}-auto-p${n + 1}` }, auto: true } : null;
  } catch { return null; }
}

// Les phrases d'une partie qui contiennent un mot important (gras ou rouge), pour la reformulation automatique.
export function phrasesCles(html) {
  const div = document.createElement('div'); div.innerHTML = html;
  const res = [];
  for (const el of div.querySelectorAll('p, li')) {
    if (!el.querySelector('b, strong, .rep')) continue;
    el.querySelectorAll('.rep').forEach(x => { x.outerHTML = `<b>${x.textContent}</b>`; });
    if (el.textContent.length < 220) res.push(el.innerHTML.trim());
    if (res.length >= 5) break;
  }
  return res;
}

// La consigne au style d'Anthony : le premier verbe en gras souligné (« Complétez le schéma… »).
function consigne(texte) {
  const [verbe, ...reste] = String(texte ?? '').split(' ');
  return h('p', { class: 'consigne-anthony' }, h('b', { class: 'verbe' }, verbe), reste.length ? ` ${reste.join(' ')}` : '');
}

export async function afficher(main, c, rerendre) {
  arreterLecture();
  const code = D.codeConnecte();
  const niveau = await niveauDe(code);
  const { intro, parties } = decouper(c.blocs);
  const titreDe = p => (blocPourNiveau(p.titreBloc, niveau) ?? p.titreBloc).texte;   // le titre au niveau choisi
  const meilleurs = D.meilleursResultats(code);
  // Une partie sans contrôle écrit par le professeur (cours exporté de l'Atelier, par exemple) reçoit un contrôle
  // proposé automatiquement à partir de ses MOTS EN ROUGE (les réponses marquées par Anthony dans son Word), avec un
  // identifiant fixe pour que le suivi reste le même. Depuis l’idée 240 (18/12/2026), plus de contrôle tiré au hasard
  // des mots en gras sans relecture : sans mots rouges, la partie reste ouverte. Sa reformulation : les phrases clés.
  parties.forEach((p, n) => {
    if (p.controle) return;
    try {
      const exo = exerciceDesMotsRouges(c.parties[n]?.html ?? '', p.titre, n);   // idée 240 : plus de proposition au hasard non relue (seulement les mots en rouge d’Anthony)
      if (!exo) return;
      p.controle = `${c.id}-auto-p${n + 1}`;
      p.auto = { ...exo, id: p.controle };
      const cles = phrasesCles(c.parties[n]?.html ?? '');
      if (cles.length) p.aidesAuto = [`<p>Relis ces phrases importantes de la partie :</p><ul>${cles.map(x => `<li>${x}</li>`).join('')}</ul>`];
    } catch { /* pas de proposition possible : la partie reste ouverte */ }
  });
  let toutVoir = false;
  try { toutVoir = D.estToutDebloque(code) || (D.estCompteTest(code) && sessionStorage.getItem(cleToutVoir(code)) === '1'); } catch { /* rien */ }

  // Jusqu'où l'élève peut lire : la première partie dont le contrôle n'est pas encore débloqué.
  const etats = parties.map(p => etatControle(meilleurs, p.controle));
  let ouvertes = parties.length;
  if (!toutVoir) { ouvertes = 1; while (ouvertes < parties.length && etats[ouvertes - 1].debloque) ouvertes++; }
  const toutFini = D.estToutDebloque(code) || (ouvertes === parties.length && (etats.at(-1)?.debloque ?? true));

  let numeroImage = 0;
  const rendre = blocs => blocs.map(b => blocPourNiveau(b, niveau)).filter(Boolean)
    .map(b => rendreBloc(b, { numero: b.type === 'image_texte' ? ++numeroImage : 0, niveau })).join('');

  // ——— Le contrôle de fin de partie ———
  function controle(n, exBrut, bloc) {
    const ex = exercicePourNiveau(exBrut, niveau);
    const aides = bloc ? ((blocPourNiveau(bloc, niveau) ?? bloc).aides ?? []) : (parties[n].aidesAuto ?? []);
    let essais = meilleurs.get(ex.id)?.essais ?? 0;
    const etat = etats[n];
    const boite = h('section', { class: 'controle-partie', 'aria-label': `Je vérifie que j'ai compris la partie ${n + 1}` });
    const titre = h('div', { class: 'controle-titre' }, h('img', { src: 'images/pictos/question.png', alt: '' }),
      h('div', {}, h('strong', {}, 'Je vérifie que j\'ai compris'), h('span', { class: 'doux petit' }, ` · ${TYPES[ex.type]?.nom ?? ''}`)));
    // La reformulation qui correspond au nombre d'essais ratés (1re erreur → aide 1, 2e erreur → aide 2…).
    const aideActuelle = () => {
      if (!essais || etat.reussi || !aides.length) return null;
      const k = Math.min(essais, aides.length) - 1;
      return h('div', { class: 'reformulation', html: encadre({ genre: 'pensee', titre: k ? 'Je reformule encore, étape par étape' : 'Je reformule', html: aides[k] }) });
    };

    const demarrer = () => {
      const zone = h('div', { class: 'zone-exercice' });
      const resultat = h('div', { class: 'resultat', role: 'status', 'aria-live': 'polite' });
      const actions = h('div', { class: 'actions-exercice' });
      const instance = lancerExercice(zone, ex);
      const valider = () => {
        const r = instance.verifier(true);
        const pct = r.max ? Math.round((r.score / r.max) * 100) : 0;
        essais++;
        const reussi = pct >= SEUIL, debloque = reussi || essais >= ESSAIS_MAX;
        const dejaLu = D.partiesLues(code, c.id).has(n);
        avecGain(code, () => {
          D.noterAction({ type: 'exercice', cours: c.id, exercice: ex.id, capacite: ex.capacite ?? null, score: r.score, max: r.max, details: r.details, controle: true, partie: n, niveau });
          if (debloque && !dejaLu) D.noterAction({ type: 'lecture', cours: c.id, partie: n });
        });
        const suite = n + 1 < parties.length ? `Partie ${n + 2} débloquée` : 'Tu as terminé le cours';
        vider(resultat, h('div', { class: ['bilan', pct >= 80 ? 'bien' : pct >= SEUIL ? 'moyen' : 'faible'] },
          h('span', { class: 'note' }, `${r.score} / ${r.max}`),
          h('span', {}, reussi ? `Bravo, c'est compris ! ${suite}.`
            : debloque ? `Ce n'est pas encore tout à fait ça. ${suite} quand même : cette partie est notée « à retravailler ». Tu pourras la reprendre à la fin du cours.`
              : `Pas encore. Lis l'explication ci-dessous, puis réessaie (essai ${essais} sur ${ESSAIS_MAX}).`)),
          !reussi && !debloque ? aideActuelle() : null);
        vider(actions,
          debloque ? h('button', { type: 'button', class: 'bouton principal', onclick: () => rerendre(n + 1) }, n + 1 < parties.length ? 'Continuer ↓' : 'Voir la fin du cours ↓') : null,
          h('button', { type: 'button', class: debloque ? 'bouton secondaire' : 'bouton principal', onclick: demarrer }, debloque ? '↻ Recommencer' : '↻ Réessayer'));
      };
      vider(actions, h('button', { type: 'button', class: 'bouton principal', onclick: valider }, 'Valider mes réponses'));
      vider(boite, titre, !etat.debloque ? aideActuelle() : null, consigne(ex.consigne), boutonConsigne(ex.consigne, ex), zone, resultat, actions);
    };

    if (etat.fait && etat.debloque) {
      vider(boite, titre, h('p', { class: ['controle-fait', etat.aRetravailler && 'a-retravailler'] },
        etat.reussi ? `✓ Compris (${etat.pct} %)` : `⚠ Partie à retravailler (${etat.pct} %) : relis-la, puis refais le contrôle.`,
        h('button', { type: 'button', class: 'bouton secondaire petit', onclick: demarrer }, 'Refaire')));
    } else demarrer();
    return boite;
  }

  // ——— Un exercice au milieu d'une partie : l'élève le fait pendant sa lecture ; il ne bloque pas la suite ———
  function exerciceMilieu(n, exBrut) {
    const ex = exercicePourNiveau(exBrut, niveau);
    const m = meilleurs.get(ex.id);
    return h('section', { class: 'exercice-milieu', 'aria-label': `Exercice : ${ex.titre}` },
      h('div', { class: 'controle-titre' }, h('span', { class: 'icone-milieu', 'aria-hidden': 'true' }, '✏️'),
        h('div', {}, h('strong', {}, 'Je m\'entraîne'), h('span', { class: 'doux petit' }, ` · ${ex.titre}${m ? ` · déjà fait (${m.pct} %)` : ''}`))),
      lecteur(ex, { surVerification: r => avecGain(code, () => D.noterAction({ type: 'exercice', cours: c.id, exercice: ex.id, capacite: ex.capacite ?? null, score: r.score, max: r.max, details: r.details, partie: n, niveau })) }));
  }

  // ——— Les parties ———
  const sections = [];
  for (let n = 0; n < parties.length; n++) {
    const p = parties[n];
    if (n >= ouvertes) {
      sections.push(h('section', { class: 'partie-verrouillee', id: `partie-${n}` },
        h('span', { class: 'cadenas', 'aria-hidden': 'true' }, '🔒'),
        h('div', {}, h('strong', {}, `${n + 1}. ${titreDe(p)}`),
          n === ouvertes ? h('span', { class: 'doux petit' }, 'Réponds aux questions de la partie précédente pour débloquer la suite.') : null)));
      continue;
    }
    const ex = p.auto ?? (p.controle ? await D.exercice(p.controle) : null);
    const titreHtml = rendreBloc(blocPourNiveau(p.titreBloc, niveau) ?? p.titreBloc, { numeroTitre: `${n + 1}.` });
    // Exercices placés par le professeur au milieu de la partie (04/12/2026) : le texte est coupé à ces endroits.
    const milieu = exercicesDuMilieu(D.exercicesAjoutes(c), n, p.blocs);
    let texte;
    if (!milieu.size) texte = h('div', { class: 'feuille-web', html: titreHtml + rendre(p.blocs) });
    else {
      const morceaux = []; let debut = 0;
      for (const a of [...milieu.keys()].sort((x, y) => x - y)) {
        morceaux.push(h('div', { class: 'feuille-web', html: (debut ? '' : titreHtml) + rendre(p.blocs.slice(debut, a + 1)) }), milieu.get(a).map(x => exerciceMilieu(n, x)));
        debut = a + 1;
      }
      morceaux.push(h('div', { class: 'feuille-web', html: rendre(p.blocs.slice(debut)) }));
      texte = h('div', { class: 'texte-partie' }, morceaux);
    }
    sections.push(h('section', { class: ['partie-anthony', etats[n].aRetravailler && 'a-retravailler'], id: `partie-${n}` },
      etats[n].aRetravailler ? h('p', { class: 'bandeau-retravailler' }, '⚠ Partie à retravailler') : null,
      h('div', { class: 'outils-partie' }, boutonEcouter(texte)),
      texte,
      ex ? controle(n, ex, p.controleBloc) : null));
  }

  // ——— La fin : les parties à retravailler, s'entraîner encore, l'entraînement à l'évaluation ———
  let fin = null;
  if (toutFini) {
    const b = await bilanCours(code, c);
    const entrainement = b.exercices.filter(e => !c.controles.includes(e.id));
    const evaluation = c.evaluation ? await D.exercice(c.evaluation) : null;
    const aRevoir = parties.map((p, n) => ({ p, n })).filter(({ n }) => etats[n].aRetravailler);
    fin = h('section', { id: 'exercices', class: 'fin-cours' },
      aRevoir.length ? h('div', { class: 'carte a-retravailler-liste' },
        h('h2', {}, '⚠ À retravailler en priorité'),
        h('p', { class: 'doux' }, 'Avant de refaire les exercices, reprends ces parties : relis-les, écoute-les, puis refais leur contrôle.'),
        h('ul', {}, aRevoir.map(({ p, n }) => h('li', {}, h('a', { href: `#/cours/${c.id}`, onclick: e => { e.preventDefault(); rerendre(n); } }, `Partie ${n + 1} — ${titreDe(p)}`), h('span', { class: 'doux petit' }, ` (${etats[n].pct} %)`))))) : null,
      // Le mode évaluation s'ouvre quand toutes les parties sont validées (aucune « à retravailler »).
      c.entrainement_evaluation ? (aRevoir.length && !D.estToutDebloque(code)
        ? h('div', { class: 'carte carte-entrainement-eval verrouillee' },
          h('strong', {}, '🔒 Mode évaluation'),
          h('span', {}, `Valide d’abord ${aRevoir.length > 1 ? `les ${aRevoir.length} parties` : 'la partie'} à retravailler (plus haut) : le mode évaluation s’ouvrira ensuite.`))
        : h('a', { class: 'carte carte-entrainement-eval', href: `#/entrainement/${c.id}` },
          h('strong', {}, '🎯 Mode évaluation'),
          h('span', {}, 'Toutes les parties sont validées : entraîne-toi sur l’évaluation, en mode focus, comme en classe (mêmes exercices, même barème). Si un exercice est raté, on te réexplique.'))) : null,
      // Idée 245 : la fiche de synthèse (validée par Anthony), ouverte quand chaque contrôle de partie est réussi.
      c.fiche?.statut === 'validee' ? (aRevoir.length && !ESSAIS_SUFFISENT && !D.estToutDebloque(code)
        ? h('div', { class: 'carte carte-fiche verrouillee' }, h('strong', {}, '🔒 Fiche de synthèse'),
          h('span', {}, `Réussis le contrôle ${aRevoir.length > 1 ? `des ${aRevoir.length} parties` : 'de la partie'} à retravailler (50 % ou plus) : ta fiche pour réviser s’ouvrira.`))
        : h('a', { class: 'carte carte-fiche', href: `#/fiche/${encodeURIComponent(c.id)}` }, h('strong', {}, '🌿 Ma fiche de synthèse'),
          h('span', {}, 'Tout l’essentiel du cours sur une seule page illustrée, à relire en quelques minutes.'))) : null,
      h('h2', {}, 'Je m\'entraîne encore'),
      entrainement.length ? h('div', { class: 'liste-exercices' }, entrainement.map(e => {
        const m = b.meilleurs.get(e.id);
        const lie = e.partie != null && etats[e.partie]?.aRetravailler;
        return h('a', { class: ['ligne-exercice', 'carte', lie && 'conseille'], href: `#/exercice/${c.id}/${e.id}` },
          h('span', { class: 'icone-type', 'aria-hidden': 'true' }, TYPES[e.type]?.icone ?? '?'),
          h('span', { class: 'quoi' }, h('strong', {}, e.titre), h('span', { class: 'doux petit' }, lie ? `${TYPES[e.type]?.nom} · conseillé : partie ${e.partie + 1} à retravailler` : TYPES[e.type]?.nom)),
          h('span', { class: ['score', m ? (m.pct >= 80 ? 'bien' : 'moyen') : 'vide'] }, m ? `${m.pct} %` : 'À faire'));
      })) : h('p', { class: 'doux' }, 'Pas d\'autre exercice pour ce cours.'),
      h('a', { class: 'carte lien-reviser', href: `#/reviser/${c.id}` }, h('strong', {}, '🎯 Réviser ce cours'), h('span', { class: 'doux petit' }, 'Entraînement par compétence, petit bilan, et on recommence jusqu’à tout acquérir.')),
      evaluation ? h('a', { class: ['carte-evaluation', b.evaluation && 'rendue'], href: `#/evaluation/${c.id}` },
        h('strong', {}, evaluation.titre),
        h('span', {}, b.evaluation ? `Rendue — ${b.evaluation.note} / ${b.evaluation.total}. Voir mon compte rendu` : 'Quand tu es prêt : un seul essai.')) : null);
  }

  const aller = n => e => { e.preventDefault(); document.getElementById(`partie-${n}`)?.scrollIntoView({ behavior: 'smooth' }); };
  const introZone = h('div', { class: 'feuille-web', html: rendre(intro) });
  vider(main,
    h('a', { class: 'retour', href: c.mp ? `#/batiment/${c.mp}` : '#/' }, c.mp ? `← ${c.mp}` : '← Mon village'),
    h('article', { class: ['cours-anthony', `niveau-${niveau}`] },
      D.profRegarde() ? null : h('button', { type: 'button', class: 'bouton-aide-cours', onclick: () => ouvrirCommentaire() }, '💬 Commentaire'),   // pas quand le professeur regarde
      h('button', { type: 'button', class: 'bouton-aide-cours', onclick: () => lancerVisite('cours', code, VISITE_COURS) }, '❓ Aide'),
      h('div', { class: 'g-entete-web' }, h('span', { class: 'g-titre-cours' }, `${c.mp ? `${c.mp} – ` : ''}${c.titreCourt ?? c.titre}`), h('span', {}, c.diplome ?? '')),
      selecteurNiveau(niveau, nv => { choisirNiveau(code, nv); rerendre(); }),
      h('div', { class: 'outils-partie' }, boutonEcouter(introZone)),
      introZone,
      h('nav', { class: 'sommaire-anthony', 'aria-label': 'Sommaire du cours' },
        h('strong', {}, 'Sommaire'),
        h('ol', {}, parties.map((p, n) => h('li', { class: n >= ouvertes ? 'verrou' : etats[n].aRetravailler ? 'retravailler' : etats[n].reussi && etats[n].fait ? 'compris' : '' },
          n < ouvertes ? h('a', { href: `#/cours/${c.id}`, onclick: aller(n) }, titreDe(p)) : h('span', {}, `🔒 ${titreDe(p)}`),
          n < ouvertes && etats[n].aRetravailler ? h('span', { class: 'etiquette-retravailler' }, 'à retravailler') : null)))),
      sections,
      D.estCompteTest(code) && !D.estToutDebloque(code) ? h('p', { class: 'outil-test-cours' }, h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => {
        try { sessionStorage.setItem(cleToutVoir(code), toutVoir ? '0' : '1'); } catch { /* rien */ }
        rerendre();
      } }, toutVoir ? '🔒 Remettre les verrous (compte de test)' : '🔓 Tout débloquer (compte de test)')) : null),
    fin);
  // Standard : les mots à trouver se tapent ; Complété : surlignés ; Simplifié et Imagé : cachés, on touche pour voir.
  // Les schémas d'Anthony (versions Standard et Complété) : s'ils manquent sur cet ordinateur, le schéma simplifié prend
  // leur place (data-secours).
  remplacerPictos(main);   // idée 289 : les dessins de la base à la place des émojis (version Imagé)
  for (const img of main.querySelectorAll('img[data-secours]')) {
    const secours = () => { if (img.src.endsWith(img.dataset.secours)) return; img.src = img.dataset.secours; };
    img.addEventListener('error', secours, { once: true });
    if (img.complete && !img.naturalWidth) secours();
  }
  visiteSiPremiereFois('cours', code, VISITE_COURS);
  // Les exercices LearningApps d'Anthony, intégrés dans la page (avec Internet seulement).
  activerLearningApps(main);
  // Imagé automatique : les petits pictogrammes décoratifs du Word (icônes d'encadrés) sont retirés une fois chargés.
  for (const img of main.querySelectorAll('.images-auto img')) {
    const verifier = () => { if (img.naturalWidth && img.naturalWidth < 140 && img.naturalHeight < 140) img.closest('figure')?.remove(); };
    if (img.complete) verifier(); else img.addEventListener('load', verifier, { once: true });
  }
  for (const z of main.querySelectorAll('.feuille-web')) {
    retirerFichesPapier(z); cacherReponses(z, niveau);
    if (niveau === 'standard') champsACompleter(z); else preparerMots(z, niveau);
    ecouterParVegetal(z);   // idée 321
  }
}
