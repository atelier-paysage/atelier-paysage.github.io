// Ma formation (idée 235) : les boîtes de Leitner d'Anthony et le degré de certitude (Leclercq).
// Mêmes 5 boîtes et mêmes intervalles que la boîte à réviser des élèves (js/jeu/leitner.js), écrits une seule fois là-bas.
// Fonctions « pures » (rien n'est lu ni écrit ici) : faciles à tester. Les dates sont des jours « AAAA-MM-JJ » locaux.
//   - Juste et sûr (ou plutôt sûr) : la carte monte d'une boîte. Juste mais hésitant ou au hasard : elle reste.
//   - Faux : retour en boîte 1 ; si on était sûr de soi, c'est une « erreur sûre » (à reprendre en priorité).
//   - Stabilité et difficulté (FSRS) sont calculées par l'Atelier : on les recopie sans les changer.
import { INTERVALLES, NOMS_BOITES } from '../jeu/leitner.js';

export { INTERVALLES, NOMS_BOITES };
export const NOUVELLES_PAR_JOUR = 10, CARTES_PAR_SEANCE = 20;
// Le degré de certitude, choisi AVANT de voir la réponse (4 = sûr … 1 = au hasard, comme formation_reponses.certitude).
export const CERTITUDES = [
  { valeur: 4, texte: 'Sûr', icone: '💪' },
  { valeur: 3, texte: 'Plutôt sûr', icone: '🙂' },
  { valeur: 2, texte: 'Hésitant', icone: '🤔' },
  { valeur: 1, texte: 'Au hasard', icone: '🎲' },
];
export const estSur = certitude => Number(certitude) >= 3;

const deux = n => String(n).padStart(2, '0');
export const jourDe = (d = new Date()) => { const x = new Date(d); return `${x.getFullYear()}-${deux(x.getMonth() + 1)}-${deux(x.getDate())}`; };
export function ajouterJours(jour, n) {
  const [a, m, j] = jour.split('-').map(Number);
  return jourDe(new Date(a, m - 1, j + n));
}
export const joursEntre = (de, a) => Math.round((new Date(`${a}T12:00:00`) - new Date(`${de}T12:00:00`)) / 86400000);
// Une date ISO avec le décalage horaire (« 2026-12-17T20:41:00+01:00 ») : c'est elle qui départage deux écritures.
export function maintenantISO(d = new Date()) {
  const dec = -d.getTimezoneOffset(), s = dec >= 0 ? '+' : '-', a = Math.abs(dec);
  return `${jourDe(d)}T${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}${s}${deux(Math.floor(a / 60))}:${deux(a % 60)}`;
}
const instant = iso => { const t = Date.parse(iso ?? ''); return Number.isNaN(t) ? 0 : t; };

// La nouvelle « fiche » d'une carte après une réponse.
export function repondre(etat, juste, certitude, maintenant = new Date()) {
  const avant = etat ?? null;
  const boiteAvant = avant?.boite ?? 0;                       // 0 = jamais vue
  let boite;
  if (!juste) boite = 1;
  else if (estSur(certitude)) boite = Math.min(5, Math.max(1, boiteAvant) + 1);   // une nouvelle carte sûre et juste va en boîte 2
  else boite = Math.max(1, boiteAvant);
  const jour = jourDe(maintenant);
  return {
    boite,
    echeance: ajouterJours(jour, INTERVALLES[boite]),
    derniere: maintenantISO(maintenant),
    premiere: avant?.premiere ?? jour,
    nb: (avant?.nb ?? 0) + 1,
    oublis: (avant?.oublis ?? 0) + (juste ? 0 : 1),
    ...(avant?.stabilite != null ? { stabilite: avant.stabilite } : {}),
    ...(avant?.difficulte != null ? { difficulte: avant.difficulte } : {}),
    maj: maintenantISO(maintenant),
    par: 'site',
  };
}

// Deux listes d'états (carte → état, ou étape → état) : pour chaque élément, la plus récente gagne. Rien ne se perd :
// un élément présent d'un seul côté est gardé.
export function fusionnerEtats(a = {}, b = {}) {
  const sortie = { ...a };
  for (const [id, e] of Object.entries(b ?? {})) {
    if (!sortie[id] || instant(e?.maj) > instant(sortie[id]?.maj)) sortie[id] = e;
  }
  return sortie;
}

// Dans quel document de progression est rangée une carte (cartes-0, cartes-1…).
export function fragment(id, n = 1) {
  let s = 0;
  for (const c of String(id)) s += c.codePointAt(0);
  return s % Math.max(1, n);
}

// Les cartes de la séance du jour : d'abord celles dont l'échéance est passée (les plus petites boîtes d'abord),
// puis les nouvelles, au plus NOUVELLES_PAR_JOUR par jour (celles vues pour la première fois aujourd'hui comptent).
export function cartesDuJour(cartes, etats, jour = jourDe(), { max = CARTES_PAR_SEANCE, nouvelles = NOUVELLES_PAR_JOUR } = {}) {
  const dues = [], neuves = [];
  let dejaNeuves = 0;
  for (const c of cartes) {
    const e = etats[c.id];
    if (!e) neuves.push(c);
    else {
      if (e.premiere === jour) dejaNeuves++;
      if (e.echeance <= jour) dues.push(c);
    }
  }
  dues.sort((x, y) => (etats[x.id].boite - etats[y.id].boite) || (etats[x.id].echeance < etats[y.id].echeance ? -1 : 1));
  const places = Math.max(0, nouvelles - dejaNeuves);
  return [...dues, ...neuves.slice(0, places)].slice(0, max);
}

// Combien de cartes dans chaque boîte : [jamais vues, boîte 1, …, boîte 5].
export function compterBoites(cartes, etats) {
  const n = [0, 0, 0, 0, 0, 0];
  for (const c of cartes) n[etats[c.id]?.boite ?? 0]++;
  return n;
}

// La maîtrise d'un groupe de cartes (un chercheur, un module), en 4 niveaux comme dans l'Atelier.
export function maitrise(cartes, etats) {
  if (!cartes.length) return null;
  const moyenne = cartes.reduce((s, c) => s + (etats[c.id]?.boite ?? 0), 0) / cartes.length;
  if (moyenne >= 4) return { niveau: 4, texte: 'Maîtrisé' };
  if (moyenne >= 2.5) return { niveau: 3, texte: 'Bien en route' };
  if (moyenne >= 1) return { niveau: 2, texte: 'En cours' };
  return { niveau: 1, texte: 'Pas encore révisé' };
}

// L'état d'une étape du rétro-planning : 'faite', 'en-retard' (pas cochée, date de fin passée), 'en-cours', 'a-venir'.
export function etatEtape(etape, etat, jour = jourDe()) {
  if (etat?.faite) return 'faite';
  if (etape.fin_prevue && etape.fin_prevue < jour) return 'en-retard';
  if (etape.debut_prevu && etape.debut_prevu > jour) return 'a-venir';
  return 'en-cours';
}
