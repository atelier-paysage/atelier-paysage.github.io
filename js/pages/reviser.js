// Réviser un cours, compétence par compétence (idée d'Anthony du 20/11/2026) :
//  1. pour chaque compétence du cours : la relire (parties liées) et s'entraîner (exercices liés) ;
//  2. faire un petit BILAN (questions tirées des exercices de cette compétence, mélangées à chaque fois) ;
//  3. si ce n'est pas encore acquis : la compétence est reformulée simplement, avec ce qu'il faut retravailler ;
//  4. on recommence jusqu'à ce que TOUTES les compétences du cours soient acquises (80 % au bilan).
// Les bilans sont notés dans le journal : le professeur (et plus tard l'Atelier) voit l'avancement de chacun.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import * as qcm from '../exercices/qcm.js';
import { melanger } from '../exercices/outils.js';
import { statutCapacite, TYPES } from '../exercices/moteur.js';
import { avecGain, annoncer } from '../jeu/annonce.js';

export const SEUIL = 80;

// Où en est l'élève sur une compétence : dernier bilan, ou l'évaluation, ou la moyenne des exercices.
export function etatCompetence(code, cours, cap, exercices) {
  const bilans = D.actionsDe(code).filter(a => a.type === 'bilan' && a.cours === cours.id && a.capacite === cap.code);
  const evaluation = cours.evaluation ? D.evaluationRendue(code, cours.evaluation)?.capacites?.find(x => x.code === cap.code) : null;
  const meilleurs = D.meilleursResultats(code);
  const notes = exercices.filter(e => e.capacite === cap.code && meilleurs.has(e.id)).map(e => meilleurs.get(e.id).pct);
  const dernierBilan = bilans.at(-1)?.pct ?? null;
  const pct = Math.max(dernierBilan ?? -1, evaluation?.pct ?? -1);
  const acquis = pct >= SEUIL;
  const reference = pct >= 0 ? pct : notes.length ? Math.round(notes.reduce((a, b) => a + b, 0) / notes.length) : null;
  return { acquis, pct: reference, essais: bilans.length, statut: acquis ? { cle: 'acquis', texte: 'Acquis' } : statutCapacite(reference == null ? null : Math.min(reference, SEUIL - 1)) };
}

// Les questions du bilan d'une compétence, tirées de ses exercices (QCM, vrai/faux, paires → QCM).
function questionsBilan(exercices, nombre = 6) {
  const qs = [];
  for (const e of exercices) {
    if (e.type === 'qcm') qs.push(...e.donnees.questions);
    if (e.type === 'vraifaux') qs.push(...e.donnees.affirmations.map(a => ({ question: `Vrai ou faux : ${a.texte}`, choix: ['Vrai', 'Faux'], bonnes: [a.vrai ? 0 : 1] })));
    if (e.type === 'paires') {
      const p = e.donnees.paires;
      qs.push(...p.map(([mot, def]) => ({ question: `« ${mot} », c'est…`, choix: melanger([def, ...melanger(p.filter(x => x[0] !== mot)).slice(0, 2).map(x => x[1])]), bonnes: [] }))
        .map(q => ({ ...q, bonnes: [q.choix.indexOf(p.find(x => q.question.includes(x[0]))[1])] })));
    }
    if (e.type === 'ordre' && e.donnees.elements.length >= 3) {
      const el = e.donnees.elements, k = Math.floor(Math.random() * (el.length - 1));
      qs.push({ question: `Qu'est-ce qui vient juste après « ${el[k]} » ?`, choix: melanger([el[k + 1], ...melanger(el.filter((_, i) => i !== k + 1 && i !== k)).slice(0, 2)]), bonnes: [] });
      qs.at(-1).bonnes = [qs.at(-1).choix.indexOf(el[k + 1])];
    }
  }
  return melanger(qs).slice(0, nombre);
}

export async function afficher(main, [coursId]) {
  const code = D.codeConnecte();
  const c = await D.cours(coursId);
  const exercices = (await Promise.all((c.exercices ?? []).map(D.exercice))).filter(Boolean);
  const retour = h('a', { class: 'retour', href: `#/cours/${c.id}` }, `← ${c.titre}`);
  const caps = c.capacites ?? [];

  function accueil() {
    const etats = caps.map(cap => ({ cap, ...etatCompetence(code, c, cap, exercices) }));
    const acquises = etats.filter(e => e.acquis).length;
    const meilleurs = D.meilleursResultats(code);
    vider(main, retour,
      h('header', { class: ['entete-cours', `teinte-${c.couleur ?? 'vert'}`] }, h('p', { class: 'module' }, 'Réviser'), h('h1', {}, c.titre),
        h('p', {}, `${acquises} compétence${acquises > 1 ? 's' : ''} acquise${acquises > 1 ? 's' : ''} sur ${caps.length}.`),
        h('div', { class: 'barre', role: 'progressbar', 'aria-valuenow': acquises, 'aria-valuemin': 0, 'aria-valuemax': caps.length }, h('span', { style: `width:${caps.length ? (acquises / caps.length) * 100 : 0}%` }))),
      acquises === caps.length && caps.length ? h('section', { class: 'carte tout-acquis' }, h('h2', {}, '🎉 Tout est acquis !'), h('p', {}, 'Tu maîtrises toutes les compétences de ce cours. Tu peux passer l\'évaluation, ou garder la main avec un bilan de temps en temps.')) : null,
      etats.map(({ cap, acquis, pct, statut, essais }) => {
        const exs = exercices.filter(e => e.capacite === cap.code);
        const parties = c.parties.map((p, n) => ({ p, n })).filter(({ p }) => p.capacite === cap.code);
        return h('section', { class: ['carte', 'competence-revision', acquis && 'acquise'] },
          h('div', { class: 'tete-competence' }, h('span', { class: 'code-cap' }, cap.code), h('strong', {}, cap.reformulation ?? cap.libelle), h('span', { class: ['statut', statut.cle] }, statut.texte)),
          h('p', { class: 'doux petit' }, `${cap.libelle}${pct != null ? ` · ${pct} %` : ''}${essais ? ` · ${essais} bilan${essais > 1 ? 's' : ''}` : ''}`),
          h('div', { class: 'etapes-revision' },
            h('div', {}, h('span', { class: 'etape-num' }, '1'), h('strong', {}, 'Je relis'),
              parties.length ? h('ul', {}, parties.map(({ p, n }) => h('li', {}, h('a', { href: `#/cours/${c.id}`, onclick: () => setTimeout(() => document.getElementById(`partie-${n}`)?.scrollIntoView(), 400) }, p.titre)))) : h('p', { class: 'doux petit' }, 'Tout le cours.')),
            h('div', {}, h('span', { class: 'etape-num' }, '2'), h('strong', {}, 'Je m\'entraîne'),
              exs.length ? h('ul', {}, exs.map(e => h('li', {}, h('a', { href: `#/exercice/${c.id}/${e.id}` }, `${TYPES[e.type]?.icone ?? ''} ${e.titre}`), meilleurs.has(e.id) ? h('span', { class: 'doux petit' }, ` · ${meilleurs.get(e.id).pct} %`) : null))) : h('p', { class: 'doux petit' }, 'Pas encore d\'exercice.')),
            h('div', {}, h('span', { class: 'etape-num' }, '3'), h('strong', {}, 'Je fais le bilan'),
              h('button', { type: 'button', class: ['bouton', acquis ? 'secondaire' : 'principal'], disabled: !questionsBilan(exs).length, onclick: () => bilan(cap, exs) }, acquis ? 'Refaire un bilan' : 'Faire le bilan'))));
      }));
  }

  function bilan(cap, exs) {
    const zone = h('div', { class: 'zone-exercice' });
    const questions = questionsBilan(exs);
    const instance = qcm.creer(zone, { questions });
    const valider = h('button', { type: 'button', class: 'bouton principal large', onclick: () => {
      const r = instance.verifier(true);
      const pct = Math.round((r.score / r.max) * 100);
      avecGain(code, () => D.noterAction({ type: 'bilan', cours: c.id, capacite: cap.code, pct, score: r.score, max: r.max }));
      const acquis = pct >= SEUIL;
      if (acquis) annoncer(`Compétence ${cap.code} acquise ! 🎉`);
      const ratees = r.details.filter(d => !d.juste);
      const meilleurs = D.meilleursResultats(code);
      const aRefaire = exs.filter(e => (meilleurs.get(e.id)?.pct ?? 0) < SEUIL);
      valider.replaceWith(h('section', { class: ['carte', 'resultat-bilan', acquis ? 'acquis' : 'a-retravailler'] },
        h('h2', {}, acquis ? `Bravo : ${pct} %, c'est acquis !` : `${pct} % : pas encore acquis (il faut ${SEUIL} %)`),
        acquis ? h('p', {}, `Tu sais maintenant : ${(cap.reformulation ?? cap.libelle).replace(/^Je sais /, '')}`)
          : [h('p', {}, h('strong', {}, 'Ce que tu dois encore travailler : '), cap.reformulation ?? cap.libelle),
            ratees.length ? h('ul', {}, ratees.map(d => h('li', {}, `${d.question} → la bonne réponse : ${d.attendu}`))) : null,
            aRefaire.length ? h('p', {}, 'Refais d\'abord : ', aRefaire.map((e, i) => [i ? ', ' : '', h('a', { href: `#/exercice/${c.id}/${e.id}` }, e.titre)])) : null,
            h('p', { class: 'doux petit' }, 'Puis refais un bilan : les questions changent à chaque fois.')],
        h('div', { class: 'actions-village' },
          h('button', { type: 'button', class: 'bouton secondaire', onclick: accueil }, '← Mes compétences'),
          acquis ? null : h('button', { type: 'button', class: 'bouton principal', onclick: () => bilan(cap, exs) }, 'Refaire un bilan'))));
    } }, 'Valider mon bilan');
    vider(main, retour, h('h1', {}, `Bilan · ${cap.code}`), h('p', { class: 'consigne-simple' }, cap.reformulation ?? cap.libelle), h('section', { class: 'carte' }, zone), valider);
  }

  accueil();
}
