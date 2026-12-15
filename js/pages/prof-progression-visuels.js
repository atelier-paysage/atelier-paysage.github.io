// Les comptes rendus visuels de la progression (idée 224, choisis par Anthony le 15/12/2026) :
//  B · les anneaux de la classe (un par élève, à toucher pour sa fiche) ;
//  C · chapitre par chapitre : combien d'élèves ont terminé, commencé, pas commencé ;
//  D · la fiche d'un élève : son anneau, son point fort, ce qu'il doit reprendre, son dernier travail.
// Tout est calculé à partir des bilans déjà lus (bilanCours) : rien n'est envoyé nulle part.
import { h } from '../dom.js';
import { boutonGrandEcran } from '../grand-ecran.js';

const SVG = 'http://www.w3.org/2000/svg';
const s = (nom, attrs = {}) => { const el = document.createElementNS(SVG, nom); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); return el; };

export const niveau = v => (v >= 80 ? 'bien' : v >= 40 ? 'moyen' : v > 0 ? 'faible' : 'vide');
const TERMINE = 80;           // un chapitre « terminé » : 80 % de progression ou plus

// Un anneau qui se remplit (0 à 100 %), le pourcentage au milieu.
export function anneau(pct, taille = 64) {
  const v = Math.max(0, Math.min(100, Math.round(pct ?? 0)));
  const r = taille / 2 - taille * 0.1, tour = 2 * Math.PI * r, c = taille / 2;
  const svg = s('svg', { width: taille, height: taille, viewBox: `0 0 ${taille} ${taille}`, class: `anneau anneau-${niveau(v)}`, role: 'img', 'aria-label': `${v} %` });
  svg.append(s('circle', { cx: c, cy: c, r, class: 'anneau-fond', 'stroke-width': taille * 0.13 }),
    s('circle', { cx: c, cy: c, r, class: 'anneau-plein', 'stroke-width': taille * 0.13, 'stroke-dasharray': `${(tour * v) / 100} ${tour}`, transform: `rotate(-90 ${c} ${c})` }));
  const t = s('text', { x: c, y: c + taille * 0.08, 'text-anchor': 'middle', class: 'anneau-texte', 'font-size': taille * 0.24 });
  t.textContent = `${v} %`;
  svg.append(t);
  return svg;
}

const moyenne = (l, cours) => (cours.length ? cours.reduce((t, c) => t + (l.bilans.get(c.id)?.avancement ?? 0), 0) / cours.length : 0);

// B · Les anneaux de la classe.
export function anneauxClasse(lignes, cours, montrer) {
  return h('section', { class: 'carte visuel-progression zoomable' }, boutonGrandEcran(),
    h('h2', {}, '⭕ Les anneaux de la classe'),
    h('p', { class: 'doux petit' }, 'La progression de chaque élève sur les chapitres regardés. Touchez un anneau pour ouvrir sa fiche. ⚠️ À ne pas projeter devant la classe : les résultats de chacun seraient visibles.'),
    h('div', { class: 'grille-anneaux' }, lignes.map(l => h('button', { type: 'button', class: 'anneau-eleve', title: `Ouvrir la fiche de ${l.code}`, onclick: () => montrer(l.code) },
      anneau(moyenne(l, cours)), h('span', {}, l.code)))));
}

// C · Chapitre par chapitre.
export function etatChapitre(lignes, c) {
  const av = lignes.map(l => l.bilans.get(c.id)?.avancement ?? 0);
  const termines = av.filter(v => v >= TERMINE).length, commences = av.filter(v => v > 0 && v < TERMINE).length;
  return { termines, commences, pasCommences: av.length - termines - commences, total: av.length };
}

export function barresChapitres(lignes, cours, nomChapitre) {
  return h('section', { class: 'carte visuel-progression zoomable' }, boutonGrandEcran(),
    h('h2', {}, '📚 Où en est la classe, chapitre par chapitre'),
    h('p', { class: 'doux petit' }, `Terminé = au moins ${TERMINE} % du chapitre fait.`),
    h('div', { class: 'barres-chapitres' }, cours.map(c => {
      const e = etatChapitre(lignes, c), pc = n => `${e.total ? (n / e.total) * 100 : 0}%`;
      return h('div', { class: 'barre-chapitre' },
        h('span', { class: 'nom-barre', title: c.titre }, nomChapitre(c)),
        h('div', { class: 'piste-barre', title: `${e.termines} terminé, ${e.commences} commencé, ${e.pasCommences} pas commencé` },
          h('i', { class: 'part-termine', style: `width:${pc(e.termines)}` }), h('i', { class: 'part-commence', style: `width:${pc(e.commences)}` })),
        h('span', { class: 'chiffres-barre' }, `${e.termines} ✔ · ${e.commences} ◐ · ${e.pasCommences} ○`));
    })),
    h('p', { class: 'legende-barres petit' }, h('span', { class: 'puce-legende part-termine' }), ' terminé ', h('span', { class: 'puce-legende part-commence' }), ' commencé ', h('span', { class: 'puce-legende part-vide' }), ' pas commencé'));
}

// D · La fiche d'un élève : le point fort (meilleure réussite) et ce qu'il faut reprendre
// (la plus faible réussite sous 80 %, sinon un chapitre commencé mais pas fini).
export function resumeEleve(l, cours) {
  const avec = cours.map(c => ({ c, b: l.bilans.get(c.id) })).filter(x => x.b);
  const notes = avec.filter(x => x.b.moyenne != null).sort((a, b) => b.b.moyenne - a.b.moyenne);
  const fort = notes.find(x => x.b.moyenne >= 50) ?? null;
  const faible = [...notes].reverse().find(x => x.b.moyenne < TERMINE && x !== fort)
    ?? avec.find(x => x.b.avancement > 0 && x.b.avancement < TERMINE && x !== fort) ?? null;
  return { pct: moyenne(l, cours), termines: avec.filter(x => x.b.avancement >= TERMINE).length, commences: avec.filter(x => x.b.avancement > 0).length, fort, faible };
}

const ilYa = date => {
  const jours = Math.floor((Date.now() - new Date(date)) / 86400000);
  return jours <= 0 ? 'aujourd\'hui' : jours === 1 ? 'hier' : `il y a ${jours} jours`;
};

export function ficheEleve(l, cours, actions, nomChapitre) {
  const r = resumeEleve(l, cours);
  const derniere = actions.reduce((m, a) => (!m || a.date > m ? a.date : m), null);
  return h('section', { class: 'carte fiche-eleve-visuelle zoomable' }, boutonGrandEcran(),
    h('h2', {}, `🧑‍🌾 La fiche de ${l.code}`),
    h('div', { class: 'fiche-eleve-corps' }, anneau(r.pct, 96),
      h('ul', { class: 'fiche-eleve-points' },
        h('li', {}, `${r.termines} chapitre${r.termines > 1 ? 's' : ''} terminé${r.termines > 1 ? 's' : ''} sur ${cours.length}, ${r.commences} commencé${r.commences > 1 ? 's' : ''}`),
        h('li', { class: 'point-fort' }, r.fort ? `💪 Point fort : ${nomChapitre(r.fort.c)} (${r.fort.b.moyenne} % de réussite)` : '💪 Point fort : pas encore assez d\'exercices pour le dire'),
        h('li', { class: 'point-a-reprendre' }, r.faible ? `🔁 À reprendre : ${nomChapitre(r.faible.c)} (${r.faible.b.moyenne != null ? `${r.faible.b.moyenne} % de réussite` : `${r.faible.b.avancement} % fait`})` : '🔁 À reprendre : rien de signalé'),
        h('li', { class: 'doux' }, derniere ? `🕒 Dernier travail : ${ilYa(derniere)} (${new Date(derniere).toLocaleDateString('fr-FR')})` : '🕒 Aucun travail pour l\'instant'))));
}
