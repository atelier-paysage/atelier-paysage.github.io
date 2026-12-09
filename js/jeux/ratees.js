// Les QUESTIONS RATÉES revues (idée 192, 09/12/2026, demande d'Anthony).
// Après chaque partie, les questions ratées par chaque joueur sont rangées dans l'action de la partie (donc dans son
// espace en ligne : elles le suivent d'un ordinateur à l'autre). « Revoir mes questions ratées » (terrain de pétanque)
// les repose en duel, seul ; une question réussie ensuite (en révision ou dans un jeu) sort de la liste.
import * as D from '../donnees.js';

const MAX_PAR_PARTIE = 12;
export const MAX_REVISION = 10;
const court = (t, n) => String(t ?? '').slice(0, n);
const propre = q => ({ question: court(q.question, 400), choix: (q.choix ?? []).slice(0, 6).map(x => court(x, 200)), bonne: q.bonne,
  explication: q.explication ? court(q.explication, 300) : null });

// reponses : [{ qui, q, juste }] (donnés par les jeux) ; seulement : un seul code (partie en ligne : son propre élève).
export function rateesDeLaPartie(reponses, joueurs, seulement = null) {
  const vues = new Set(), liste = [];
  for (const r of reponses ?? []) {
    const c = joueurs[r.qui];
    if (r.juste || !c || !r.q?.choix?.length || (seulement && c !== seulement)) continue;
    const cle = `${c}|${r.q.question}`;
    if (vues.has(cle)) continue;
    vues.add(cle); liste.push({ c, ...propre(r.q) });
  }
  return liste.slice(0, MAX_PAR_PARTIE);
}
// Les bonnes réponses à des questions qu'un joueur avait à revoir : elles sortent de sa liste.
export function reussiesDeLaPartie(reponses, joueurs, seulement = null) {
  const aRevoir = new Map();
  const liste = [];
  for (const r of reponses ?? []) {
    const c = joueurs[r.qui];
    if (!r.juste || !c || (seulement && c !== seulement)) continue;
    if (!aRevoir.has(c)) aRevoir.set(c, new Set(questionsARevoir(c).map(x => x.question)));
    const texte = court(r.q?.question, 400);
    if (aRevoir.get(c).has(texte) && !liste.some(x => x.c === c && x.q === texte)) liste.push({ c, q: texte });
  }
  return liste;
}

// Les questions à revoir d'un élève : ratées un jour, pas réussies depuis. Les plus souvent ratées d'abord.
export function questionsARevoir(code) {
  const liste = new Map();
  const actions = D.journal().slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  for (const a of actions) {
    for (const r of a.ratees ?? []) if (r?.c === code && r.question) liste.set(r.question, { ...r, fois: (liste.get(r.question)?.fois ?? 0) + 1, le: a.date });
    for (const r of a.reussies ?? []) if (r?.c === code) liste.delete(r.q);
  }
  return [...liste.values()].sort((a, b) => b.fois - a.fois || String(b.le).localeCompare(String(a.le)));
}

// Pour la BOÎTE DE LEITNER (idée 194, 09/12/2026, demande d'Anthony) : toutes les questions qu'un élève a ratées aux
// jeux, même réussies depuis, avec la date de la DERNIÈRE erreur. Map : texte de la question → { question, choix,
// bonne, explication, date }. La boîte s'en sert pour faire entrer (ou redescendre) la carte en boîte 1.
export function rateesPourLaBoite(code) {
  const liste = new Map();
  for (const a of D.journal()) for (const r of a.ratees ?? []) {
    if (r?.c !== code || !r.question || !r.choix?.length || r.choix[r.bonne] == null) continue;
    const avant = liste.get(r.question);
    if (!avant || String(a.date) > avant.date) liste.set(r.question, { question: r.question, choix: r.choix, bonne: r.bonne, explication: r.explication ?? null, date: String(a.date) });
  }
  return liste;
}
