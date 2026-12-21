// Faire un exercice : consigne, exercice, « Vérifier », correction, « Recommencer » ou « Exercice suivant ».
// Chaque vérification est notée dans le journal (plus tard : envoyée automatiquement à l'Atelier).
import { h, vider, pourcent } from '../dom.js';
import { boutonConsigne } from '../cours/consigne-aide.js';
import * as D from '../donnees.js';
import { TYPES, lancerExercice, appreciation } from '../exercices/moteur.js';
import { avecGain } from '../jeu/annonce.js';

// Le lecteur d'exercice, réutilisé tel quel dans la page « Créer un exercice » (aperçu).
export function lecteur(ex, { surVerification, suivant } = {}) {
  const zone = h('div', { class: 'zone-exercice' });
  const resultat = h('div', { class: 'resultat', role: 'status', 'aria-live': 'polite' });
  const actions = h('div', { class: 'actions-exercice' });
  let instance;

  const demarrer = () => {
    instance = lancerExercice(zone, ex);
    vider(resultat);
    vider(actions, h('button', { class: 'bouton principal large', type: 'button', onclick: verifier }, 'Vérifier'));
  };
  const verifier = () => {
    const r = instance.verifier(true);
    const pct = pourcent(r.score, r.max);
    vider(resultat, h('div', { class: ['bilan', pct >= 80 ? 'bien' : pct >= 50 ? 'moyen' : 'faible'] },
      h('span', { class: 'note' }, `${r.score} / ${r.max}`), h('span', {}, appreciation(pct))));
    vider(actions,
      h('button', { class: 'bouton secondaire', type: 'button', onclick: demarrer }, '↻ Recommencer'),
      suivant ? h('a', { class: 'bouton principal', href: suivant.lien }, suivant.texte) : null);
    surVerification?.(r);
  };
  demarrer();
  return h('div', { class: 'lecteur' },
    h('div', { class: 'consigne' }, h('span', { class: 'icone-type', 'aria-hidden': 'true' }, TYPES[ex.type]?.icone), h('p', {}, ex.consigne)),
    boutonConsigne(ex.consigne, ex),
    zone, resultat, actions);
}

export async function afficher(main, [coursId, exId]) {
  const c = await D.cours(coursId);
  const ex = await D.exercice(exId);
  // Statistiques (idée 153, 18/12/2026) : l'exercice est ouvert. Sans « exercice » terminé ensuite = abandonné.
  if (D.codeConnecte() && !D.profRegarde()) D.noterAction({ type: 'exercice-debut', cours: c.id, exercice: ex.id });
  const rang = c.exercices.indexOf(exId);
  const suivantId = c.exercices[rang + 1];
  const suivant = suivantId
    ? { lien: `#/exercice/${c.id}/${suivantId}`, texte: 'Exercice suivant →' }
    : { lien: `#/cours/${c.id}`, texte: 'Retour au cours' };

  vider(main,
    h('a', { class: 'retour', href: `#/cours/${c.id}` }, `← ${c.titre}`),
    h('p', { class: 'doux petit' }, `Exercice ${rang + 1} sur ${c.exercices.length} · ${TYPES[ex.type]?.nom ?? ''}`),
    h('h1', {}, ex.titre),
    lecteur(ex, {
      suivant,
      surVerification: r => avecGain(D.codeConnecte(), () => D.noterAction({ type: 'exercice', cours: c.id, exercice: ex.id, capacite: ex.capacite ?? null, score: r.score, max: r.max, details: r.details })),
    }));
}
