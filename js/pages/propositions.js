// « Propositions d'exercices » (espace professeur) : pour chaque partie numérotée d'un cours, une proposition jouable.
// Le professeur choisit : Valider · Une autre proposition · Modifier · Demander à Claude.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { TYPES } from '../exercices/moteur.js';
import { proposer, demandePourClaude } from '../exercices/propositions.js';
import { lecteur } from './exercice.js';

export async function afficher(main, [coursId]) {
  const liste = await D.tousLesCours();
  const c = liste.find(x => x.id === coursId) ?? liste[0];
  const choixCours = h('select', { id: 'p-cours', onchange: () => { location.hash = `#/proposer/${choixCours.value}`; } },
    liste.map(x => h('option', { value: x.id, selected: x.id === c.id }, x.titre)));
  const valides = () => D.exercicesValides()[c.id] ?? [];

  const telecharger = () => {
    const lien = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(valides(), null, 2)], { type: 'application/json' })), download: `exercices-valides-${c.id}.json` });
    lien.click(); setTimeout(() => URL.revokeObjectURL(lien.href), 2000);
  };

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, 'Propositions d\'exercices'),
    h('p', { class: 'doux' }, 'Pour chaque grande partie du cours, le site propose un exercice tiré du texte. Essayez-le, puis validez-le ou demandez-en un autre.'),
    h('div', { class: 'carte barre-cours' },
      h('label', { for: 'p-cours' }, 'Cours'), choixCours,
      h('button', { class: 'bouton secondaire', type: 'button', onclick: telecharger }, 'Télécharger les exercices validés')),
    c.parties.map((p, n) => cartePartie(c, n, valides)));
}

function cartePartie(c, n, valides) {
  const p = c.parties[n];
  const props = proposer(c, n);
  let rang = 0;
  const zone = h('div', { class: 'proposition' });
  const listeValides = h('ul', { class: 'valides' });
  const message = h('p', { class: 'message-proposition', role: 'status' });
  const capacite = h('select', { 'aria-label': 'Capacité du référentiel' },
    h('option', { value: '' }, '— capacité (facultatif) —'),
    (c.capacites ?? []).map(x => h('option', { value: x.code, selected: c.capacites.length === 1 }, `${x.code} · ${x.libelle}`)));

  const rendreValides = () => vider(listeValides, valides().filter(x => x.partie === n).map(x => h('li', {},
    h('span', { class: 'icone-type', 'aria-hidden': 'true' }, TYPES[x.type]?.icone), h('span', { class: 'quoi' }, x.titre),
    h('button', { type: 'button', class: 'lien', onclick: () => { if (confirm(`Retirer « ${x.titre} » du cours ?`)) { D.retirerExercice(c.id, x.id); rendreValides(); } } }, 'Retirer'))));

  const exerciceCourant = () => ({ ...props[rang].exercice, ...(capacite.value ? { capacite: capacite.value } : {}) });

  const rendre = () => {
    if (!props.length) {
      vider(zone, h('p', { class: 'doux' }, 'Pas assez de matière pour une proposition automatique (pas de mots en gras, de définitions ni de liste d\'étapes). Demandez à Claude.'));
      return;
    }
    const pr = props[rang];
    vider(zone,
      h('p', { class: 'entete-proposition' }, h('strong', {}, `Proposition ${rang + 1} sur ${props.length} · ${TYPES[pr.exercice.type].nom}`), h('span', { class: 'doux petit' }, pr.pourquoi)),
      h('div', { class: 'apercu-proposition' }, h('h3', {}, pr.exercice.titre), lecteur(pr.exercice)));
  };

  const demande = h('div', { class: 'demande-claude', hidden: true });
  const ouvrirDemande = () => {
    const souhait = h('textarea', { rows: 3, placeholder: 'Ex. : un exercice avec des photos d\'outils, ou plus difficile, ou sur la sécurité…' });
    const sortie = h('p', { class: 'doux petit', role: 'status' });
    demande.hidden = false;
    vider(demande,
      h('label', {}, 'Ce que vous voudriez à la place (facultatif)'), souhait,
      h('div', { class: 'actions-createur' },
        h('button', { class: 'bouton principal', type: 'button', onclick: async () => {
          const texte = demandePourClaude(c, n, souhait.value.trim());
          try { await navigator.clipboard.writeText(texte); sortie.textContent = 'Demande copiée : collez-la dans votre conversation avec Claude.'; }
          catch { sortie.textContent = ''; vider(sortie, h('span', {}, 'Copiez ce texte pour Claude :'), h('pre', { class: 'texte-demande' }, texte)); }
        } }, 'Copier la demande pour Claude'),
        h('button', { class: 'bouton secondaire', type: 'button', onclick: () => { demande.hidden = true; } }, 'Annuler')),
      sortie);
    souhait.focus();
  };

  const actions = h('div', { class: 'actions-proposition' },
    props.length ? h('button', { class: 'bouton principal', type: 'button', onclick: () => {
      const ex = exerciceCourant();
      D.validerExercice(c.id, ex);
      message.textContent = `✓ « ${ex.titre} » ajouté au cours, juste après la partie ${n + 1}.`;
      rendreValides();
      props.splice(rang, 1);
      if (rang >= props.length) rang = 0;
      rendre();
      if (!props.length) actions.querySelectorAll('[data-besoin-prop]').forEach(b => { b.disabled = true; });
    } , 'data-besoin-prop': '' }, '✓ Valider') : null,
    props.length > 1 ? h('button', { class: 'bouton secondaire', type: 'button', 'data-besoin-prop': '', onclick: () => { rang = (rang + 1) % props.length; message.textContent = ''; rendre(); } }, '↻ Une autre proposition') : null,
    props.length ? h('button', { class: 'bouton secondaire', type: 'button', 'data-besoin-prop': '', onclick: () => {
      try { sessionStorage.setItem('site.brouillon', JSON.stringify({ coursId: c.id, exercice: exerciceCourant() })); } catch { /* rien */ }
      location.hash = '#/creer';
    } }, '✎ Modifier') : null,
    h('button', { class: 'bouton secondaire', type: 'button', onclick: ouvrirDemande }, 'Demander à Claude'));

  rendre(); rendreValides();
  return h('section', { class: 'carte partie-proposition', id: `partie-${n}` },
    h('h2', {}, h('span', { class: 'numero' }, n + 1), p.titre),
    listeValides,
    zone,
    h('div', { class: 'reglage-capacite' }, capacite),
    actions, message, demande);
}
