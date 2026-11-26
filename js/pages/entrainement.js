// Le MODE ÉVALUATION (demande d'Anthony, 23/11/2026) : à la fin d'un chapitre, quand toutes les parties sont validées,
// l'élève s'entraîne sur l'évaluation du cours, dans le style des contrôles d'Anthony
// (voir atelier-paysage/docs/ANALYSE DES ÉVALUATIONS D'ANTHONY.md).
//   1. Mode FOCUS : l'en-tête, le pied de page et la musique disparaissent ; un exercice à la fois (comme une copie),
//      on avance et on revient librement ; rien n'est corrigé avant la fin.
//   2. « Je rends ma copie » : l'élève estime sa note (+0,5 si l'estimation est juste à 1 point près, comme en classe).
//   3. La correction : la note (/x et /20), la grille TBM · MS · MF · DM · MI, et pour CHAQUE exercice sous la moitié
//      des points, une RÉEXPLICATION de la partie du cours qui n'a pas été comprise (reformulée, de plus en plus simple),
//      puis « Je refais cet exercice » (pour apprendre : la note de la copie ne change pas).
// En version Simplifiée ou Imagée : « Évaluation adaptée » (chaque exercice prend sa variante adaptée).
// Format, dans le cours : "entrainement_evaluation": { "accroche", "questions": [{ "contexte", "exercice", "points", "bonus", "partie" }] }
// « partie » (numéro de la partie du cours, à partir de 0) : si elle manque, on la devine d'après les mots de l'exercice.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { lancerExercice } from '../exercices/moteur.js';
import { niveauDe } from './niveaux-lecture.js';
import { exercicePourNiveau, phrasesCles } from '../cours/page-cours.js';
import { decouper, blocPourNiveau, encadre } from '../cours/blocs.js';
import { boutonConsigne } from '../cours/consigne-aide.js';

const NIVEAUX_MAITRISE = [['TBM', 'Très bonne maîtrise', 90], ['MS', 'Maîtrise satisfaisante', 70], ['MF', 'Maîtrise fragile', 50], ['DM', 'Début de maîtrise', 25], ['MI', 'Maîtrise insuffisante', 0]];
const maitrise = pct => NIVEAUX_MAITRISE.find(([, , seuil]) => pct >= seuil)[0];
const demi = x => Math.round(x * 2) / 2;
const nombre = x => String(x).replace('.', ',');
const sansAccents = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function consigne(texte, points, bonus, horsNote = false) {
  const [verbe, ...reste] = String(texte ?? '').split(' ');
  return h('p', { class: 'eval-consigne' },
    h('span', {}, h('b', { class: 'verbe' }, verbe), reste.length ? ` ${reste.join(' ')}` : ''),
    h('span', { class: 'bareme' }, horsNote ? '✎ relue par ton professeur' : `${bonus ? 'Bonus ' : ''}/${nombre(points)}`));
}

// La partie du cours la plus proche d'un exercice (quand le professeur ne l'a pas indiquée) : celle qui contient le plus
// de mots longs de l'exercice.
function devinerPartie(ex, parties) {
  const mots = [...new Set(sansAccents(JSON.stringify(ex.donnees ?? {})).match(/[a-z]{6,}/g) ?? [])];
  let meilleure = null, max = 0;
  parties.forEach((p, n) => { const t = sansAccents(p.html); const s = mots.filter(m => t.includes(m)).length; if (s > max) { max = s; meilleure = n; } });
  return meilleure;
}

// Le mode focus : on cache tout ce qui distrait (en-tête, pied de page, musique), jusqu'à la sortie de la page.
function modeFocus(actif) {
  document.body.classList.toggle('mode-focus', actif);
  if (actif) window.addEventListener('hashchange', () => document.body.classList.remove('mode-focus'), { once: true });
}

export async function afficher(main, [coursId]) {
  const code = D.codeConnecte();
  const c = await D.cours(coursId);
  const ent = c.entrainement_evaluation;
  if (!ent) { vider(main, h('p', {}, 'Pas d\'évaluation d\'entraînement pour ce cours.')); return; }
  const niveau = await niveauDe(code);
  const adaptee = niveau === 'simplifie' || niveau === 'image';
  const { parties: partiesBlocs } = decouper(c.blocs);
  const questions = await Promise.all(ent.questions.map(async q => {
    const ex = exercicePourNiveau(await D.exercice(q.exercice), niveau);
    return { ...q, ex, partie: q.partie ?? devinerPartie(ex, c.parties ?? []) };
  }));
  // « horsNote » : une question à rédiger, relue par le professeur (réponse attendue inconnue du site) : hors de la note.
  const total = questions.filter(q => !q.bonus && !q.horsNote).reduce((s, q) => s + q.points, 0);
  const aRediger = questions.filter(q => q.horsNote).length;
  const titreCours = c.titreCourt ?? c.titre;

  // Les réexplications d'une partie : les reformulations du contrôle de la partie (écrites par le professeur, de plus
  // en plus simples), sinon les phrases importantes de la partie (mots en gras ou en rouge).
  function reexplications(n) {
    const p = partiesBlocs[n];
    if (!p) return [];
    const bloc = p.controleBloc ? (blocPourNiveau(p.controleBloc, niveau) ?? p.controleBloc) : null;
    const aides = [...(bloc?.aides ?? [])];
    if (!aides.length) {
      const cles = phrasesCles(c.parties?.[n]?.html ?? '');
      if (cles.length) aides.push(`<p>Voici l’essentiel de cette partie :</p><ul>${cles.map(x => `<li>${x}</li>`).join('')}</ul>`);
    }
    return aides;
  }
  const titrePartie = n => { const p = partiesBlocs[n]; return p ? (blocPourNiveau(p.titreBloc, niveau) ?? p.titreBloc).texte : ''; };

  // ——— 1. La copie : un exercice à la fois ———
  const instances = [];
  // « Es-tu sûr de toi ? » (proposition 6) : avant de rendre, l'élève dit s'il est sûr, un peu sûr ou pas sûr.
  // À la correction : reconnaître qu'on n'était pas sûr adoucit un peu la note (+0,5 de lucidité sur un exercice raté).
  const confiances = questions.map(() => null);
  const CONFIANCES = [['sur', '😎 Sûr de moi'], ['unpeu', '🤔 Un peu'], ['passur', '😟 Pas sûr']];
  const choixConfiance = n => {
    const boite = h('div', { class: 'choix-confiance', role: 'radiogroup', 'aria-label': 'Es-tu sûr de ta réponse ?' });
    const dessiner = () => vider(boite, h('span', { class: 'doux petit' }, 'Avant de passer : es-tu sûr de ta réponse ?'),
      CONFIANCES.map(([cle, texte]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(confiances[n] === cle), class: ['bouton-confiance', confiances[n] === cle && 'actif'], onclick: () => { confiances[n] = cle; dessiner(); } }, texte)));
    dessiner();
    return boite;
  };
  const pages = questions.map((q, n) => {
    const zone = h('div', { class: 'zone-exercice' });
    instances[n] = lancerExercice(zone, q.ex);
    return h('section', { class: ['eval-question', q.bonus && 'bonus'] },
      h('div', { class: 'eval-numero' }, q.bonus ? 'Bonus' : `${n + 1}.`),
      h('div', { class: 'eval-corps' }, q.contexte ? h('p', { class: 'eval-contexte' }, q.contexte) : null, consigne(q.ex.consigne, q.points, q.bonus, q.horsNote), boutonConsigne(q.ex.consigne, q.ex), zone,
        q.horsNote ? null : choixConfiance(n)));
  });
  let page = 0;
  const points = h('nav', { class: 'focus-points', 'aria-label': 'Les exercices' });
  const cadre = h('div', { class: 'focus-cadre cours-anthony evaluation-anthony' });
  const navigation = h('div', { class: 'focus-navigation' });

  function montrerPage() {
    vider(cadre, pages[page]);
    vider(points, questions.map((q, n) => h('button', { type: 'button', class: ['point-focus', n === page && 'actif'], 'aria-label': `Exercice ${n + 1}`, 'aria-current': n === page ? 'step' : null, onclick: () => { page = n; montrerPage(); } }, q.bonus ? '★' : String(n + 1))));
    vider(navigation,
      h('button', { type: 'button', class: 'bouton secondaire', disabled: page === 0, onclick: () => { page--; montrerPage(); } }, '← Exercice précédent'),
      h('span', { class: 'doux' }, `Exercice ${page + 1} sur ${questions.length}`),
      page < questions.length - 1
        ? h('button', { type: 'button', class: 'bouton principal', onclick: () => { page++; montrerPage(); } }, 'Exercice suivant →')
        : h('button', { type: 'button', class: 'bouton principal', onclick: rendre }, '📤 Je rends ma copie'));
    window.scrollTo({ top: 0 });
  }

  // ——— 2. Rendre la copie : estimer sa note ———
  function rendre() {
    const estimation = h('input', { type: 'number', min: 0, max: total, step: 0.5, class: 'case-note', id: 'estimation', 'aria-label': 'Estimation de ma note' });
    vider(main, barre(), h('section', { class: 'carte focus-rendre' },
      h('h1', {}, '📤 Tu rends ta copie'),
      h('p', {}, 'Avant la correction, comme en classe : quelle note penses-tu avoir ? Si tu es juste (à 1 point près), tu gagnes 0,5 point.'),
      h('p', { class: 'ligne-estimation' }, h('label', { for: 'estimation' }, 'Mon estimation : '), estimation, ` / ${nombre(total)}`),
      h('div', { class: 'actions-village' },
        h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { vider(main, barre(), points, cadre, navigation); montrerPage(); } }, '← Revoir ma copie'),
        h('button', { type: 'button', class: 'bouton principal', onclick: () => corriger(estimation.value) }, '✓ Voir ma correction'))));
    estimation.focus();
  }

  // ——— 3. La correction, exercice par exercice, avec les réexplications ———
  function corriger(valeurEstimation) {
    let note = 0, bonus = 0;
    const parCap = new Map(), resultats = [];
    questions.forEach((q, n) => {
      const r = instances[n].verifier(true);
      if (q.horsNote) {                                                    // gardée pour le professeur, pas notée ici
        resultats.push(null);
        D.noterAction({ type: 'exercice', cours: c.id, exercice: q.ex.id, score: null, max: null, details: r.details, niveau, aRelire: true, evaluation: true });
        return;
      }
      const obtenu = demi(q.points * (r.max ? r.score / r.max : 0));
      resultats.push(obtenu);
      if (q.bonus) bonus += obtenu; else note += obtenu;
      const cap = q.ex.capacite;
      if (cap && !q.bonus) { const a = parCap.get(cap) ?? [0, 0]; parCap.set(cap, [a[0] + obtenu, a[1] + q.points]); }
    });
    const estim = Number(String(valeurEstimation).replace(',', '.'));
    const estimJuste = valeurEstimation !== '' && Math.abs(estim - note) <= 1;
    const sous = n => resultats[n] != null && resultats[n] < questions[n].points / 2;
    // La lucidité : un exercice raté dont l'élève avait dit « pas sûr » rapporte +0,5 (au plus le quart de ses points).
    const lucidite = questions.map((q, n) => (sous(n) && confiances[n] === 'passur' ? Math.min(0.5, demi(q.points / 4)) : 0));
    const bonusLucidite = lucidite.reduce((a, b) => a + b, 0);
    const finale = Math.min(total, note + bonus + bonusLucidite + (estimJuste ? 0.5 : 0));
    const sur20 = total ? nombre(Math.round((finale / total) * 20 * 10) / 10) : "—";   // que des questions à rédiger : pas de note
    const aRevoir = questions.map((q, n) => n).filter(sous);
    const messageConfiance = n => {
      const ok = !sous(n), c = confiances[n];
      if (!c || resultats[n] == null) return null;
      if (ok && c === 'sur') return '😎 Tu étais sûr, et tu avais raison.';
      if (ok) return '🌱 Tu en savais plus que tu ne le pensais !';
      if (c === 'passur') return `🔍 Tu avais senti que ce n’était pas sûr : bien vu (+${nombre(lucidite[n])} de lucidité).`;
      if (c === 'sur') return '⚠ Tu pensais savoir : relis bien la réexplication, c’est là qu’on apprend le plus.';
      return null;
    };
    D.noterAction({ type: 'entrainement-evaluation', cours: c.id, note: finale, total, adaptee, niveau, mode: 'focus', aRevoir: aRevoir.map(n => questions[n].exercice),
      confiances: questions.map((q, n) => (confiances[n] && resultats[n] != null ? { confiance: confiances[n], reussi: !sous(n) } : null)).filter(Boolean), lucidite: bonusLucidite });

    const grille = h('tbody', {}, (c.capacites ?? []).map(cap => {
      const [obt, max] = parCap.get(cap.code) ?? [0, 0];
      const niv = max ? maitrise(Math.round((obt / max) * 100)) : null;
      return h('tr', {}, h('td', {}, h('b', {}, `${cap.code}- `), cap.libelle), NIVEAUX_MAITRISE.map(([cle]) => h('td', { class: ['niv', `niv-${cle}`, cle === niv && 'coche'] }, cle === niv ? '✕' : '')));
    }));

    const corrections = questions.map((q, n) => {
      const zone = pages[n].querySelector('.zone-exercice');                      // la copie, avec sa correction
      zone.querySelectorAll('input, textarea, select, button').forEach(el => { el.disabled = true; });
      const aides = sous(n) ? reexplications(q.partie) : [];
      let k = 0;
      const reexpl = h('div', { class: 'reexplication' });
      const montrerAide = () => {
        vider(reexpl,
          h('div', { html: encadre({ genre: 'pensee', titre: k ? 'Je réexplique encore, plus simplement' : `Je réexplique : ${titrePartie(q.partie) || 'cette notion'}`, html: aides[k] }) }),
          h('div', { class: 'actions-exercice' },
            k < aides.length - 1 ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { k++; montrerAide(); } }, '🤔 Je n’ai toujours pas compris') : null,
            h('button', { type: 'button', class: 'bouton principal', onclick: refaire }, '🔁 Je refais cet exercice'),
            q.partie != null ? h('a', { class: 'bouton secondaire', href: `#/cours/${c.id}` }, `📖 Relire la partie ${q.partie + 1} du cours`) : null));
      };
      const refaire = () => {
        const nouvelle = h('div', { class: 'zone-exercice' });
        const inst = lancerExercice(nouvelle, q.ex);
        const retour = h('p', { class: 'retour-question', role: 'status' });
        vider(reexpl, h('p', { class: 'doux' }, 'Pour apprendre : ta note ne change pas.'), nouvelle,
          h('div', { class: 'actions-exercice' }, h('button', { type: 'button', class: 'bouton principal', onclick: e => {
            e.currentTarget.disabled = true;
            const r = inst.verifier(true), pct = r.max ? Math.round((r.score / r.max) * 100) : 0;
            D.noterAction({ type: 'exercice', cours: c.id, exercice: q.ex.id, capacite: q.ex.capacite ?? null, score: r.score, max: r.max, details: r.details, niveau, reprise: true });
            if (pct >= 50) { retour.textContent = `Bravo, c’est compris (${pct} %) ! 🌱`; return; }
            retour.textContent = `Encore un effort (${pct} %).`;
            k = Math.min(k + 1, Math.max(0, aides.length - 1));
            retour.after(h('button', { type: 'button', class: 'bouton secondaire', onclick: () => (aides.length ? montrerAide() : refaire()) }, aides.length ? '💡 Relire la réexplication' : '🔁 Réessayer'));
          } }, 'Valider')), retour);
      };
      if (sous(n)) { if (aides.length) montrerAide(); else vider(reexpl, h('button', { type: 'button', class: 'bouton principal', onclick: refaire }, '🔁 Je refais cet exercice')); }
      return h('section', { class: ['eval-question', 'corrigee', q.bonus && 'bonus', sous(n) && 'sous-moitie'] },
        h('div', { class: 'eval-numero' }, q.bonus ? 'Bonus' : `${n + 1}.`),
        h('div', { class: 'eval-corps' },
          h('div', { class: 'ligne-correction' }, consigne(q.ex.consigne, q.points, q.bonus, q.horsNote),
            q.horsNote ? h('span', { class: 'points relire' }, '✎ À relire')
              : h('span', { class: ['points', resultats[n] === q.points ? 'bien' : !sous(n) ? 'moyen' : 'faible'] }, `${nombre(resultats[n])} / ${nombre(q.points)}`)),
          zone, messageConfiance(n) ? h('p', { class: 'message-confiance' }, messageConfiance(n)) : null,
          sous(n) ? h('p', { class: 'alerte-moitie' }, '⚠ Moins de la moitié des points : on reprend cette notion ensemble.') : null, reexpl));
    });

    vider(main, barre(true), h('article', { class: ['cours-anthony', 'evaluation-anthony', `niveau-${niveau}`] },
      h('div', { class: 'g-entete-web' }, h('span', { class: 'g-titre-cours' }, `${c.mp ? `${c.mp} – ` : ''}${titreCours} · mode évaluation`), h('span', {}, c.diplome ?? '')),
      h('div', { class: 'entete-note' },
        h('span', {}, `Estimation de la note : ${valeurEstimation === '' ? '___' : nombre(estim)} / ${nombre(total)}`),
        h('span', { class: ['bonus-estimation', estimJuste && 'gagne'] }, estimJuste ? '☑ +0,5' : '☐ +0,5'),
        h('span', {}, h('b', {}, 'Note finale : '), h('span', { class: 'case-note remplie' }, nombre(demi(finale))), ` / ${nombre(total)} ➢ `, h('span', { class: 'case-note remplie' }, sur20), ' / 20')),
      adaptee ? h('p', { class: 'mention-adaptee' }, 'Évaluation adaptée') : null,
      h('div', { class: 'bilan-entrainement' },
        h('p', {}, h('strong', {}, `Ta note : ${nombre(demi(finale))} / ${nombre(total)}, soit ${sur20} / 20.`)),
        h('p', { class: 'doux' }, valeurEstimation === '' ? 'La prochaine fois, estime ta note avant la correction : à 1 point près, tu gagnes 0,5 point.'
          : estimJuste ? 'Tu as bien estimé ta note : +0,5 point !' : `Tu avais estimé ${nombre(estim)} : la prochaine fois, relis tes réponses avant d'estimer.`),
        bonusLucidite ? h('p', {}, `🔍 +${nombre(bonusLucidite)} de lucidité : tu as su dire quand tu n’étais pas sûr.`) : null,
        aRevoir.length ? h('p', {}, `🔁 ${aRevoir.length} exercice${aRevoir.length > 1 ? 's' : ''} sous la moitié des points : une réexplication t’attend dans ${aRevoir.length > 1 ? 'chacun' : 'cet exercice'}, plus bas.`)
          : h('p', {}, '🌳 Tous les exercices corrigés ont au moins la moitié des points. Bravo !'),
        aRediger ? h('p', { class: 'doux' }, `✎ ${aRediger} réponse${aRediger > 1 ? 's' : ''} rédigée${aRediger > 1 ? 's' : ''} : ton professeur les relira. Compare-les avec ton cours.`) : null),
      (c.capacites ?? []).length ? h('div', { class: 'enc st-plein arrondi sans-picto grille-objectifs', style: '--bord:#76923C;--fond:#fff;--titre:#76923C' },
        h('div', { class: 'enc-corps' }, h('div', { class: 'enc-titre' }, 'Objectifs du chapitre :'),
          h('div', { class: 'defile' }, h('table', { class: 'grille-maitrise' },
            h('thead', {}, h('tr', {}, h('th', {}, 'Capacité'), NIVEAUX_MAITRISE.map(([cle, nom]) => h('th', { title: nom, class: `niv-${cle}` }, cle)))), grille)))) : null,
      corrections,
      h('div', { class: 'actions-exercice' },
        h('button', { type: 'button', class: 'bouton principal', onclick: () => afficher(main, [coursId]) }, '↻ Recommencer l’évaluation'),
        h('a', { class: 'bouton secondaire', href: `#/cours/${c.id}` }, 'Retour au cours'))));
    window.scrollTo({ top: 0 });
  }

  // La barre du mode focus (toujours visible en haut) : le titre et la sortie.
  function barre(fini = false) {
    return h('div', { class: 'barre-focus' },
      h('span', {}, h('strong', {}, '🎯 Mode évaluation'), ` · ${titreCours}${adaptee ? ' · adaptée' : ''}`),
      h('a', { class: 'bouton secondaire petit', href: `#/cours/${c.id}`, onclick: e => { if (!fini && !confirm('Quitter le mode évaluation ? Tes réponses ne seront pas gardées.')) e.preventDefault(); } }, '✕ Quitter le mode focus'));
  }

  // ——— Le PROGRAMME DE RÉVISION (évaluation par contrat de confiance, formation CAPPEI) ———
  // Avant l'évaluation, l'élève voit la liste de ce qui sera évalué (rien d'autre) et dit pour chaque notion :
  // « Je sais », « Pas encore » (lien pour revoir la partie du cours) ou « J'ai une question » (pour son professeur).
  // Le mode focus s'ouvre quand toutes les notions ont une réponse.
  const cleProgramme = `site.programme.${code}.${c.id}`;
  let programme = {};
  try { programme = JSON.parse(localStorage.getItem(cleProgramme)) ?? {}; } catch { /* rien */ }
  const notions = questions.map((q, n) => ({ n, titre: q.ex.titre || q.ex.consigne, partie: q.partie }));
  const ETATS = [['sais', '✅ Je sais'], ['pasEncore', '🔁 Pas encore'], ['question', '❓ J’ai une question']];
  function accueil() {
    const toutRepondu = notions.every(x => programme[x.n]);
    const ligne = x => h('li', { class: ['notion-programme', programme[x.n]] },
      h('span', { class: 'titre-notion' }, x.titre),
      h('div', { class: 'etats-notion', role: 'radiogroup', 'aria-label': x.titre }, ETATS.map(([cle, texte]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(programme[x.n] === cle), class: ['bouton-confiance', programme[x.n] === cle && 'actif'],
        onclick: () => {
          programme[x.n] = cle;
          try { localStorage.setItem(cleProgramme, JSON.stringify(programme)); } catch { /* rien */ }
          D.noterAction({ type: 'programme-revision', cours: c.id, notion: x.titre, etat: cle });
          accueil();
        } }, texte))),
      programme[x.n] === 'pasEncore' && x.partie != null ? h('a', { class: 'lien petit', href: `#/cours/${c.id}` }, `📖 Revoir la partie ${x.partie + 1} du cours`) : null,
      programme[x.n] === 'question' ? h('span', { class: 'doux petit' }, 'Ton professeur verra ta question dans ton compte rendu. Tu peux aussi la poser en classe.') : null);
    const sais = notions.filter(x => programme[x.n] === 'sais').length;
    vider(main,
      h('a', { class: 'retour', href: `#/cours/${c.id}` }, `← ${titreCours}`),
      h('section', { class: 'carte focus-accueil' },
        h('p', { class: 'icone-regles', 'aria-hidden': 'true' }, '🎯'),
        h('h1', {}, `Mode évaluation · ${titreCours}`),
        ent.accroche ? h('p', { class: 'eval-accroche' }, ent.accroche) : null,
        h('h2', {}, '📋 Mon programme de révision'),
        h('p', { class: 'doux' }, 'Voici tout ce qui sera évalué : rien d’autre. Pour chaque notion, dis où tu en es. Sois honnête : c’est pour toi.'),
        h('ol', { class: 'programme-revision' }, notions.map(ligne)),
        h('p', { class: 'petit' }, `${sais} notion${sais > 1 ? 's' : ''} sur ${notions.length} que tu dis savoir.`),
        h('h2', {}, 'Comment ça se passe'),
        h('ol', { class: 'liste-regles' },
          h('li', {}, `${questions.length} exercices, comme l’évaluation en classe (corrigés automatiquement sur ${nombre(total)}${aRediger ? ` ; ${aRediger} question${aRediger > 1 ? 's' : ''} à rédiger, relue${aRediger > 1 ? 's' : ''} par ton professeur` : ''}).`),
          h('li', {}, 'Mode focus : rien d’autre à l’écran, un exercice à la fois. Tu peux revenir en arrière.'),
          h('li', {}, 'Avant de passer à l’exercice suivant, dis si tu es sûr de toi : être lucide rapporte un petit bonus.'),
          h('li', {}, 'Quand tu as fini, tu rends ta copie et tu estimes ta note (+0,5 si tu es juste).'),
          h('li', {}, 'Un exercice sous la moitié des points ? On te réexplique la partie du cours, autrement, puis tu le refais.')),
        adaptee ? h('p', { class: 'mention-adaptee' }, 'Évaluation adaptée') : null,
        toutRepondu ? null : h('p', { class: 'doux' }, '👆 Réponds d’abord pour chaque notion du programme : le mode focus s’ouvrira ensuite.'),
        h('button', { type: 'button', class: 'bouton principal large', disabled: !toutRepondu, onclick: () => { modeFocus(true); vider(main, barre(), points, cadre, navigation); montrerPage(); } }, '🎯 Entrer en mode focus')));
  }
  accueil();
}
