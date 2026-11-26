// L'évaluation : plusieurs parties sur une page, pas de correction avant la fin, un seul essai.
// Organisation d'Anthony : 1. je relie, 2. les définitions, 3. la compétence centrale (information technique),
// 4. une analyse de situation en lien avec le thème. Chaque partie a une version standard et une version aidée.
// Individualisation : chaque élève commence TOUJOURS par la version standard ; s'il en a besoin, il peut demander
// la version aidée, mais seulement pour les parties que le professeur a permises (classe.json → aide_evaluation).
// Le compte rendu dit, partie par partie, quelle version a été faite (pour pousser au maximum vers le standard).
// À la fin : note, détail, capacités acquises ou non ; gardé et envoyé au professeur.
import { h, vider, pourcent } from '../dom.js';
import * as D from '../donnees.js';
import { lancerExercice, statutCapacite } from '../exercices/moteur.js';
import { avecGain } from '../jeu/annonce.js';

// Les parties de l'évaluation : nouveau format (« parties ») ou ancien (« exercices »).
async function partiesDe(ev) {
  if (ev.parties) return Promise.all(ev.parties.map(async (p, n) => ({ ...p, numero: n + 1, standard: await D.exercice(p.exercices.standard), aide: p.exercices.aide ? await D.exercice(p.exercices.aide).catch(() => null) : null })));
  return Promise.all(ev.exercices.map(async (id, n) => { const ex = await D.exercice(id); return { titre: ex.titre, numero: n + 1, standard: ex, aide: null }; }));
}

export async function afficher(main, [coursId]) {
  const code = D.codeConnecte();
  const c = await D.cours(coursId);
  const ev = await D.exercice(c.evaluation);
  const parties = await partiesDe(ev);
  const permises = new Set((await D.infosEleve(code))?.aide_evaluation ?? []);
  const deja = D.evaluationRendue(code, ev.id);
  const retour = h('a', { class: 'retour', href: `#/cours/${c.id}` }, `← ${c.titre}`);

  if (deja && ev.une_seule_tentative) return vider(main, retour, compteRendu(c, ev, deja));

  vider(main, retour,
    h('section', { class: 'carte intro-evaluation' },
      h('h1', {}, ev.titre),
      h('p', {}, ev.consigne),
      h('ol', {}, parties.map(p => h('li', {}, `${p.titre} — ${p.standard.points ?? 1} point${(p.standard.points ?? 1) > 1 ? 's' : ''}`, p.aide && permises.has(p.numero) ? h('span', { class: 'pastille-aide' }, 'version aidée possible') : null))),
      h('button', { class: 'bouton principal large', type: 'button', onclick: commencer }, 'Commencer l\'évaluation')));

  function commencer() {
    const instances = [];
    const versions = parties.map(() => 'standard');
    const sections = parties.map((p, n) => {
      const zone = h('div', { class: 'zone-exercice' });
      const consigne = h('p', { class: 'consigne-simple' }, p.standard.consigne);
      instances[n] = lancerExercice(zone, p.standard);
      const boutonAide = p.aide && permises.has(p.numero) ? h('button', { type: 'button', class: 'bouton secondaire petit-bouton', onclick: ev2 => {
        if (!confirm('Passer à la version aidée de cette partie ? Essaie d\'abord la version normale si tu peux.')) return;
        versions[n] = 'aide';
        instances[n] = lancerExercice(zone, p.aide);
        consigne.textContent = p.aide.consigne;
        ev2.currentTarget.replaceWith(h('span', { class: 'pastille-aide' }, 'Version aidée'));
      } }, '🤝 J\'ai besoin de la version aidée') : null;
      return h('section', { class: 'carte partie-evaluation' },
        h('h2', {}, h('span', { class: 'numero' }, n + 1), p.titre, h('span', { class: 'points' }, `/ ${p.standard.points ?? 1}`)),
        p.competence ? h('p', { class: 'competence-partie' }, `Compétence évaluée : ${p.competence} — ${c.capacites?.find(x => x.code === p.competence)?.libelle ?? ''}`) : null,
        p.situation ? h('div', { class: 'situation encadre a-retenir', html: `<strong>La situation</strong>${p.situation}` }) : null,
        consigne, zone, boutonAide);
    });
    const rendre = () => {
      if (!confirm('Rendre ta copie ? Tu ne pourras plus la modifier.')) return;
      const resultats = parties.map((p, n) => {
        const ex = versions[n] === 'aide' ? p.aide : p.standard;
        const r = instances[n].verifier(true);
        const points = p.standard.points ?? 1;
        return { exercice: ex.id, partie: p.titre, titre: ex.titre, version: versions[n], capacite: p.competence ?? ex.capacite ?? null, score: r.score, max: r.max, points,
          obtenu: Math.round((r.score / r.max) * points * 2) / 2, details: r.details, aRelire: !!r.aRelire };
      });
      const total = resultats.reduce((s, r) => s + r.points, 0);
      const note = resultats.reduce((s, r) => s + r.obtenu, 0);
      const capacites = [...new Set(resultats.map(r => r.capacite).filter(Boolean))].map(cap => {
        const rs = resultats.filter(r => r.capacite === cap);
        return { code: cap, pct: pourcent(rs.reduce((s, r) => s + r.obtenu, 0), rs.reduce((s, r) => s + r.points, 0)) };
      });
      let action;
      avecGain(code, () => { action = D.noterAction({ type: 'evaluation', cours: c.id, evaluation: ev.id, note, total, capacites, resultats, versionsAidees: resultats.filter(r => r.version === 'aide').length }); });
      vider(main, retour, compteRendu(c, ev, action));
      scrollTo({ top: 0, behavior: 'smooth' });
    };
    vider(main, retour, h('h1', {}, ev.titre), sections,
      h('div', { class: 'rendre' }, h('button', { class: 'bouton principal large', type: 'button', onclick: rendre }, 'Rendre ma copie')));
  }
}

// Le compte rendu, lisible par l'élève (et, plus tard, reçu tel quel dans l'Atelier).
export function compteRendu(c, ev, a) {
  const libelle = cap => c.capacites?.find(x => x.code === cap)?.libelle ?? cap;
  const aides = a.resultats.filter(r => r.version === 'aide').length;
  return h('section', { class: 'compte-rendu' },
    h('h1', {}, 'Mon compte rendu'),
    h('p', { class: 'doux' }, `${ev.titre} · rendue le ${new Date(a.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`),
    h('div', { class: 'carte note-finale' }, h('span', { class: 'note' }, `${a.note} / ${a.total}`),
      h('span', { class: 'doux' }, aides ? `${a.resultats.length - aides} partie(s) en version normale, ${aides} en version aidée.` : 'Tout en version normale. Bravo !'),
      a.resultats.some(r => r.aRelire) ? h('span', { class: 'doux petit' }, 'Une réponse écrite sera relue par ton professeur : ta note peut encore changer.') : null),
    h('h2', {}, 'Mes capacités'),
    h('ul', { class: 'liste-capacites' }, a.capacites.map(x => {
      const s = statutCapacite(x.pct);
      return h('li', { class: 'carte' }, h('span', { class: 'code-cap' }, x.code), h('span', { class: 'quoi' }, libelle(x.code)), h('span', { class: ['statut', s.cle] }, s.texte));
    })),
    h('a', { class: 'bouton secondaire', href: `#/reviser/${c.id}` }, '🎯 Retravailler ce qui n\'est pas encore acquis'),
    h('h2', {}, 'Le détail'),
    a.resultats.map(r => h('details', { class: 'carte detail-exercice' },
      h('summary', {}, h('span', {}, r.partie ?? r.titre, r.version === 'aide' ? h('span', { class: 'pastille-aide' }, 'aidée') : null), h('strong', {}, `${r.obtenu} / ${r.points}`)),
      h('table', { class: 'tableau-detail' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Question'), h('th', {}, 'Ma réponse'), h('th', {}, 'Réponse attendue'))),
        h('tbody', {}, r.details.map(d => h('tr', { class: d.juste == null ? '' : d.juste ? 'juste' : 'faux' },
          h('td', {}, d.question), h('td', {}, d.donne || '—'), h('td', {}, d.attendu))))))));
}
