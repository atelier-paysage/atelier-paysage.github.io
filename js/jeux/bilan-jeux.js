// Le BILAN DES JEUX pour le professeur (idée 191, 09/12/2026) : qui a joué, à quoi, combien de fois, et les questions
// souvent ratées. Calcul pur (sans page) : il reçoit les actions de la classe et la liste des codes.
import { lundiDe } from './elo.js';

const JEU_DES = a => a.jeu ?? '?';
const TYPES = { partie: 'contre', 'partie-coop': 'ensemble', entrainement: 'seul', 'revision-jeux': 'revision' };

// → { eleves: [{ code, contre, ensemble, gagnees, seul, revision, total, semaine, derniere }],
//     jeux: [{ jeu, total, semaine }], ratees: [{ question, bonne, fois, eleves: [codes] }], total, semaine }
export function bilanJeux(actions, codes, aujourdhui = new Date()) {
  const cetteSemaine = lundiDe(aujourdhui);
  const vues = new Set();
  const parEleve = new Map(codes.map(c => [c, { code: c, contre: 0, ensemble: 0, gagnees: 0, seul: 0, revision: 0, total: 0, semaine: 0, derniere: null }]));
  const parJeu = new Map(), ratees = new Map();
  let total = 0, semaine = 0;
  for (const a of actions ?? []) {
    const genre = TYPES[a?.type];
    if (!genre || (a.id && vues.has(a.id))) continue;
    if (a.id) vues.add(a.id);
    const deLaSemaine = lundiDe(a.date) === cetteSemaine;
    const joueurs = genre === 'contre' || genre === 'ensemble' ? (a.joueurs ?? [a.code]) : [a.code];
    if (genre !== 'revision') {
      total++; if (deLaSemaine) semaine++;
      const j = parJeu.get(JEU_DES(a)) ?? { jeu: JEU_DES(a), total: 0, semaine: 0 };
      j.total++; if (deLaSemaine) j.semaine++; parJeu.set(j.jeu, j);
    }
    for (const c of new Set(joueurs)) {
      const e = parEleve.get(c);
      if (!e) continue;
      e[genre]++; if (genre === 'ensemble' && a.gagne) e.gagnees++;
      if (genre !== 'revision') { e.total++; if (deLaSemaine) e.semaine++; }
      if (!e.derniere || String(a.date) > e.derniere) e.derniere = String(a.date);
    }
    for (const r of a.ratees ?? []) {
      if (!r?.question || !parEleve.has(r.c)) continue;
      const q = ratees.get(r.question) ?? { question: r.question, bonne: r.choix?.[r.bonne] ?? '', fois: 0, eleves: new Set() };
      q.fois++; q.eleves.add(r.c); ratees.set(r.question, q);
    }
  }
  return {
    eleves: [...parEleve.values()].sort((x, y) => y.total - x.total || x.code.localeCompare(y.code)),
    jeux: [...parJeu.values()].sort((x, y) => y.total - x.total),
    ratees: [...ratees.values()].map(q => ({ ...q, eleves: [...q.eleves] })).sort((x, y) => y.eleves.length - x.eleves.length || y.fois - x.fois),
    total, semaine,
  };
}
