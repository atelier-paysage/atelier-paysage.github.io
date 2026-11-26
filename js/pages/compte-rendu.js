// Le compte rendu d'un élève (demande d'Anthony, 23/11/2026) : ASSIDUITÉ, PROGRÈS, badges, lucidité, points de vigilance.
// Calculé depuis le journal (rien d'autre à saisir). Montré dans l'espace professeur (un élève à la fois, imprimable) ;
// une version courte et positive est montrée à l'élève dans « Ma progression ».
import { h } from '../dom.js';
import * as D from '../donnees.js';
import { badgesDe, NIVEAUX } from '../jeu/badges.js';

const TRAVAIL = ['lecture', 'exercice', 'leitner', 'leitner-seance', 'entrainement-evaluation', 'evaluation', 'bilan', 'partie', 'partie-coop'];
const jour = d => String(d).slice(0, 10);
const pct = a => (a.max ? Math.round((a.score / a.max) * 100) : null);
const moyenne = l => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null);
const virgule = n => String(n).replace('.', ',');
const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

export async function calculerCompteRendu(code) {
  const actions = D.actionsDe(code);
  const travail = actions.filter(a => TRAVAIL.includes(a.type));
  const jours = [...new Set(travail.map(a => jour(a.date)))].sort();
  const aujourdhui = new Date();
  const ilYa = n => { const d = new Date(aujourdhui); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
  const jours14 = jours.filter(j => j >= ilYa(13)).length;
  // Semaines actives depuis la première activité (régularité).
  const semaine = j => { const d = new Date(j); const debut = new Date(d.getFullYear(), 0, 1); return `${d.getFullYear()}-${Math.ceil(((d - debut) / 86400000 + debut.getDay() + 1) / 7)}`; };
  const semainesActives = new Set(jours.map(semaine)).size;
  const semainesTotal = jours.length ? Math.max(1, Math.ceil((aujourdhui - new Date(jours[0])) / (7 * 86400000))) : 0;

  // Progrès sur les exercices : premier essai → meilleur essai.
  const parExercice = new Map();
  for (const a of actions.filter(x => x.type === 'exercice' && x.max)) {
    const e = parExercice.get(a.exercice) ?? { premier: pct(a), meilleur: 0, essais: 0 };
    e.meilleur = Math.max(e.meilleur, pct(a)); e.essais++;
    parExercice.set(a.exercice, e);
  }
  const ex = [...parExercice.values()];
  const evals = actions.filter(a => a.type === 'entrainement-evaluation' && a.total).map(a => ({ date: a.date, sur20: Math.round((a.note / a.total) * 200) / 10, cours: a.cours }));
  const confiances = actions.filter(a => a.type === 'entrainement-evaluation').flatMap(a => a.confiances ?? []);
  const surs = confiances.filter(c => c.confiance === 'sur');
  const programme = new Map();
  for (const a of actions.filter(x => x.type === 'programme-revision')) programme.set(`${a.cours}|${a.notion}`, a);
  const aidesConsigne = actions.filter(a => a.type === 'aide-consigne');
  const consignesDifficiles = [...aidesConsigne.reduce((m, a) => m.set(a.exercice ?? '?', (m.get(a.exercice ?? '?') ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
  const leitner = new Map();
  for (const a of actions.filter(x => x.type === 'leitner')) leitner.set(a.carte, a.boite);
  const coop = D.partiesCoopDe(code);
  return {
    jours: jours.length, jours14, derniere: jours.at(-1) ?? null, semainesActives, semainesTotal,
    exercices: ex.length, essais: ex.reduce((s, e) => s + e.essais, 0),
    premierEssai: moyenne(ex.map(e => e.premier)), meilleurEssai: moyenne(ex.map(e => e.meilleur)),
    progresses: ex.filter(e => e.meilleur > e.premier).length,
    evals,
    lectures: new Set(actions.filter(a => a.type === 'lecture').map(a => `${a.cours}#${a.partie}`)).size,
    cartes: leitner.size, cartesAcquises: [...leitner.values()].filter(b => b === 5).length,
    seances: new Set(actions.filter(a => a.type === 'leitner-seance').map(a => jour(a.date))).size,
    lucidite: { surs: surs.length, sursJustes: surs.filter(c => c.reussi).length, total: confiances.length, bonus: actions.filter(a => a.type === 'entrainement-evaluation').reduce((s, a) => s + (a.lucidite ?? 0), 0) },
    pasEncore: [...programme.values()].filter(a => a.etat === 'pasEncore').map(a => a.notion),
    questions: [...programme.values()].filter(a => a.etat === 'question').map(a => a.notion),
    aidesConsigne: aidesConsigne.length, consignesDifficiles: consignesDifficiles.slice(0, 3),
    parties: D.partiesDe(code).length, coop: coop.length, coopGagnees: coop.filter(p => p.gagne).length,
    badges: (await badgesDe(code)).filter(b => b.niveau >= 0),
  };
}

const ligne = (etiquette, valeur) => h('tr', {}, h('th', {}, etiquette), h('td', {}, valeur));

// Pour le professeur : tout, avec les points de vigilance.
export async function compteRenduProf(code) {
  const r = await calculerCompteRendu(code);
  return h('section', { class: 'carte compte-rendu' },
    h('div', { class: 'entete-compte-rendu' }, h('h2', {}, `Compte rendu · ${code}`), h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => window.print() }, '🖨 Imprimer')),
    h('h3', {}, '📅 Assiduité'),
    h('table', { class: 'tableau-compte-rendu' },
      ligne('Jours de travail', `${r.jours} jour${r.jours > 1 ? 's' : ''} (dont ${r.jours14} ces 14 derniers jours)`),
      ligne('Régularité', r.semainesTotal ? `${r.semainesActives} semaine${r.semainesActives > 1 ? 's' : ''} active${r.semainesActives > 1 ? 's' : ''} sur ${r.semainesTotal}` : '—'),
      ligne('Dernière activité', r.derniere ? dateFr(r.derniere) : 'aucune')),
    h('h3', {}, '📈 Progrès'),
    h('table', { class: 'tableau-compte-rendu' },
      ligne('Parties de cours lues', r.lectures),
      ligne('Exercices', r.exercices ? `${r.exercices} exercice${r.exercices > 1 ? 's' : ''}, ${r.essais} essai${r.essais > 1 ? 's' : ''} · réussite moyenne : ${r.premierEssai} % au 1er essai → ${r.meilleurEssai} % au meilleur (${r.progresses} exercice${r.progresses > 1 ? 's' : ''} amélioré${r.progresses > 1 ? 's' : ''})` : '—'),
      ligne('Évaluations d’entraînement', r.evals.length ? r.evals.map(e => `${virgule(e.sur20)} / 20`).join(' → ') : '—'),
      ligne('Boîte à réviser', r.cartes ? `${r.cartesAcquises} carte${r.cartesAcquises > 1 ? 's' : ''} acquise${r.cartesAcquises > 1 ? 's' : ''} sur ${r.cartes} · ${r.seances} séance${r.seances > 1 ? 's' : ''} de révision` : '—'),
      ligne('Jeux', `${r.parties} partie${r.parties > 1 ? 's' : ''} en compétition · ${r.coop} en équipe (${r.coopGagnees} gagnée${r.coopGagnees > 1 ? 's' : ''})`)),
    h('h3', {}, '🔍 Lucidité (savoir dire « je ne suis pas sûr »)'),
    h('p', {}, r.lucidite.total ? `Quand il se dit sûr, il a raison ${r.lucidite.surs ? Math.round((r.lucidite.sursJustes / r.lucidite.surs) * 100) : 0} % du temps (${r.lucidite.sursJustes} / ${r.lucidite.surs}). Bonus de lucidité gagnés : ${String(r.lucidite.bonus).replace('.', ',')} point${r.lucidite.bonus > 1 ? 's' : ''}.` : 'Pas encore d’évaluation d’entraînement avec « Es-tu sûr ? ».'),
    h('h3', {}, '⚠ Points de vigilance'),
    h('ul', {},
      r.questions.length ? h('li', {}, h('strong', {}, 'A une question sur : '), r.questions.join(' · ')) : null,
      r.pasEncore.length ? h('li', {}, h('strong', {}, 'Dit ne pas encore savoir : '), r.pasEncore.join(' · ')) : null,
      r.aidesConsigne ? h('li', {}, `A demandé ${r.aidesConsigne} fois de l’aide sur une consigne${r.consignesDifficiles.length ? ` (surtout : ${r.consignesDifficiles.map(([e, n]) => `${e} ×${n}`).join(', ')})` : ''}.`) : null,
      r.derniere && r.derniere < new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10) ? h('li', {}, 'Aucune activité depuis plus de 2 semaines.') : null,
      !r.questions.length && !r.pasEncore.length && !r.aidesConsigne ? h('li', { class: 'doux' }, 'Rien de particulier.') : null),
    h('h3', {}, '🏅 Badges'),
    r.badges.length ? h('p', {}, r.badges.map(b => h('span', { class: 'pastille-niveau', style: `--c:${NIVEAUX[b.niveau].couleur}` }, `${b.icone} ${b.nom} · ${NIVEAUX[b.niveau].nom}`))) : h('p', { class: 'doux' }, 'Pas encore de badge.'));
}

// Pour l'élève : court et positif (son assiduité et ses progrès).
export async function compteRenduEleve(code) {
  const r = await calculerCompteRendu(code);
  if (!r.jours) return null;
  return h('section', { class: 'carte compte-rendu-eleve' },
    h('h2', {}, '🌱 Mon parcours'),
    h('div', { class: 'chiffres' },
      h('div', { class: 'chiffre' }, h('strong', {}, r.jours), h('span', { class: 'doux petit' }, `jour${r.jours > 1 ? 's' : ''} de travail`)),
      h('div', { class: 'chiffre' }, h('strong', {}, r.lectures), h('span', { class: 'doux petit' }, 'parties lues')),
      h('div', { class: 'chiffre' }, h('strong', {}, r.exercices), h('span', { class: 'doux petit' }, 'exercices faits')),
      r.cartes ? h('div', { class: 'chiffre' }, h('strong', {}, r.cartesAcquises), h('span', { class: 'doux petit' }, 'cartes acquises')) : null,
      h('div', { class: 'chiffre' }, h('strong', {}, r.badges.length), h('span', { class: 'doux petit' }, `badge${r.badges.length > 1 ? 's' : ''}`))),
    r.progresses ? h('p', {}, `📈 Tu as amélioré ton score sur ${r.progresses} exercice${r.progresses > 1 ? 's' : ''} en réessayant : ${r.premierEssai} % → ${r.meilleurEssai} % en moyenne. Bravo pour ta persévérance !`) : null,
    r.evals.length > 1 ? h('p', {}, `📝 Tes entraînements à l’évaluation : ${r.evals.map(e => virgule(e.sur20)).join(' → ')} sur 20.`) : null);
}
