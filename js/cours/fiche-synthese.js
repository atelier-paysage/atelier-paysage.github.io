// Idée 245 (18/12/2026) — LA FICHE DE SYNTHÈSE d'un cours, débloquée quand l'élève a fini le cours.
// Préparée dans l'Atelier (éditeur → « Révisions » → « Fiche de synthèse »), relue et VALIDÉE par Anthony, elle arrive
// dans le champ « fiche » du cours. Le site ne montre qu'une fiche au statut « validee ».
//
// QUAND ELLE SE DÉBLOQUE (choix d'Anthony, 18/12/2026) : « quand il a lu toutes les parties du cours et que le contrôle
// de chaque partie est réussi (50 % ou plus) ». Une partie débloquée après 3 essais ratés ne suffit pas : il faut la
// retravailler et réussir son contrôle. Le professeur (mode tout débloqué) la voit toujours.
// AUTRE RÈGLE PRÊTE (« cours lu, contrôles faits » : réussi OU essayé 3 fois, parties à retravailler en orange sur la
// fiche), relayée par une autre séance le 18/12 : il suffit de passer ESSAIS_SUFFISENT à true.
//
// Forme d'une fiche : { statut, essentiel: [..], capacites: [codes], mots: [{ mot, definition, picto? }],
//   encadres: [{ titre, icone?, texte, image?, passage? }], tableau?: { titre, colonnes, lignes, interdites?, passage? },
//   erreurs: [{ non, oui }], niveaux?: { simplifie?: {…}, image?: {…} } }
import * as D from '../donnees.js';
import { decouper } from './blocs.js';

export const ESSAIS_SUFFISENT = false;
export const fichePrete = c => !!c?.fiche && c.fiche.statut === 'validee';

// L'état du déblocage, sans rien lire (testable) :
//   parties : [{ titre, controle: identifiant de l'exercice de contrôle ou null }]
//   lues : Set des numéros de parties lues ; meilleurs : Map exercice → { pct, essais }.
// → { debloquee, faites, total, manque: [{ n, titre, raison: 'lire' | 'reussir', pct }], aRetravailler: [{ n, titre, pct }] }
// seuil : celui des contrôles de partie (page-cours.js, SEUIL = 50 %) ; essaisMax : si donné, un contrôle essayé autant
// de fois sans réussir compte comme fait, et la partie est rangée dans « aRetravailler » (en orange sur la fiche).
export function etatFiche(parties, lues, meilleurs, seuil = 50, essaisMax = null) {
  const manque = [], aRetravailler = [];
  (parties ?? []).forEach((p, n) => {
    if (p.controle) {
      const m = meilleurs?.get(p.controle);
      if (m?.pct >= seuil) return;
      if (essaisMax && (m?.essais ?? 0) >= essaisMax) aRetravailler.push({ n, titre: p.titre, pct: m?.pct ?? 0 });
      else manque.push({ n, titre: p.titre, raison: 'reussir', pct: m?.pct ?? null, essais: m?.essais ?? 0 });
    } else if (!lues?.has(n)) manque.push({ n, titre: p.titre, raison: 'lire', pct: null });
  });
  const total = (parties ?? []).length;
  return { debloquee: total > 0 && !manque.length, faites: total - manque.length, total, manque, aRetravailler };
}

// Le même calcul pour l'élève connecté et un cours (avec les contrôles automatiques des mots en rouge).
export async function etatFichePour(code, c) {
  if (D.estToutDebloque(code)) return { debloquee: true, faites: 0, total: 0, manque: [], aRetravailler: [], professeur: true };
  const { SEUIL, ESSAIS_MAX, controleDePartie } = await import('./page-cours.js');   // chargé ici : page-cours importe beaucoup
  const { parties } = decouper(c.blocs ?? []);
  const avecControle = await Promise.all(parties.map(async (p, n) => ({ titre: p.titre, controle: (await controleDePartie(c, p, n))?.ex?.id ?? null })));
  return etatFiche(avecControle, D.partiesLues(code, c.id), D.meilleursResultats(code), SEUIL, ESSAIS_SUFFISENT ? ESSAIS_MAX : null);
}

// La fiche au niveau de lecture choisi : les cases écrites pour ce niveau remplacent celles de la version normale.
// Imagé sans version écrite : on prend le Simplifié s'il existe.
export function ficheAuNiveau(fiche, niveau) {
  if (!fiche) return null;
  const v = niveau === 'image' ? (fiche.niveaux?.image ?? fiche.niveaux?.simplifie) : niveau === 'simplifie' ? fiche.niveaux?.simplifie : null;
  return v ? { ...fiche, ...Object.fromEntries(Object.entries(v).filter(([, x]) => x != null)) } : fiche;
}

// Idée 283 : un texte de la fiche → ses lignes { picto?, mot?, texte }.
//  - Imagé (préparé dans l'Atelier) : déjà une liste de lignes ;
//  - Simplifié : un texte avec une phrase par ligne (« \n ») ;
//  - fiche envoyée avant l'idée 283 (sans versions) : en Simplifié / Imagé, une phrase par ligne au moins.
export function lignesDe(valeur, niveau = 'standard') {
  if (Array.isArray(valeur)) return valeur.filter(l => l && String(l.texte ?? '').trim()).map(l => ({ ...l, texte: String(l.texte) }));
  const t = String(valeur ?? '').trim();
  if (!t) return [];
  if (niveau === 'standard' || niveau === 'complete') return [{ texte: t }];
  return t.split(/\n+|\s*·\s*|(?<=[.!?…])\s+(?=[A-ZÀ-Ý«*])/u).map(x => x.trim()).filter(Boolean).map(texte => ({ texte }));
}

// Le texte d'une case → HTML sûr : tout est échappé, seuls les **mots en gras** deviennent du gras.
export function enRiche(texte) {
  const sur = String(texte ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return sur.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

// Temps de relecture (en minutes, au moins 1), à 120 mots par minute.
export function minutesDeRelecture(fiche) {
  const textes = [...(fiche?.essentiel ?? []), ...(fiche?.mots ?? []).flatMap(m => [m.mot, m.definition]),
    ...(fiche?.encadres ?? []).flatMap(e => [e.titre, e.texte]), ...(fiche?.tableau?.lignes ?? []).flat(),
    ...(fiche?.erreurs ?? []).flatMap(e => [e.non, e.oui])];
  const mots = textes.map(x => (Array.isArray(x) ? x.map(l => l?.texte ?? '').join(' ') : x ?? '')).join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(mots / 120));
}
