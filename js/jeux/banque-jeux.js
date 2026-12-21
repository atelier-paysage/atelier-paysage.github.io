// La banque des questions des JEUX (Duel, Trivial, Horti'Jardi Poursuit, le Mot juste… : contenu/questions.json),
// avec les choix du professeur par cours (idée 84, 09/12/2026) : questions refusées, modifiées, ajoutées, remises dans l'ordre.
// Ces choix sont un « exercice » à part du cours, marqué banqueJeux (voir donnees.js : choixBanqueJeux) : il part vers
// l'Atelier par le même chemin signé que les exercices validés, y est gardé avec son historique, et revient avec le cours.
// Ici : lire la banque d'un cours, construire l'objet des choix, et appliquer les choix aux jeux.
import * as D from '../donnees.js';

const simple = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Les questions d'un cours dans la banque : par son adresse, sinon par son titre (un cours renvoyé par l'Atelier peut
// avoir changé d'adresse : « a4-les-materiels… » de la banque = « a571-les-materiels… » en ligne).
export function chapitreDuCours(b, c) {
  if (b?.chapitres?.[c.id]) return b.chapitres[c.id];
  const t = simple(c.titre);
  return Object.values(b?.chapitres ?? {}).find(x => t && simple(x.titre) === t) ?? null;
}

// Les champs « à la NotebookLM » (idée 240) gardés quand le professeur fait ses choix sur le site.
const EN_PLUS = ['niveau', 'pourquoi', 'pourquoiFaux', 'indice', 'passage', 'statut', 'notion', 'capacite'];
const enPlus = q => Object.fromEntries(EN_PLUS.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
// Banque (format des jeux : bonne = un numéro) → format des choix (bonnes = liste, comme un QCM du site).
const versChoix = q => ({ id: q.id, question: q.question, choix: [...q.choix], bonnes: [q.bonne], ...(q.explication ? { explication: q.explication } : {}),
  ...(q.theme ? { theme: q.theme } : {}), ...(q.source ? { source: q.source } : {}), ...enPlus(q) });
const versJeu = q => ({ id: q.id, question: q.question, choix: q.choix, bonne: q.bonnes?.[0] ?? 0, ...(q.explication ? { explication: q.explication } : {}),
  ...(q.theme ? { theme: q.theme } : {}), ...(q.source ? { source: q.source } : {}), ...enPlus(q) });

// L'état de départ du panneau du professeur : ses choix s'il en a fait, sinon la banque telle qu'elle est.
export function etatDuCours(b, c) {
  const choix = D.choixBanqueJeux(c);
  if (choix) {
    const d = choix.donnees;
    return { questions: d.questions ?? [], paires: d.paires ?? [], refusees: d.refusees ?? [], pairesRefusees: d.pairesRefusees ?? [], dejaChoisi: true };
  }
  const base = chapitreDuCours(b, c);
  return { questions: (base?.questions ?? []).map(versChoix), paires: (base?.paires ?? []).map(p => [...p]), refusees: [], pairesRefusees: [], dejaChoisi: false };
}

// L'objet qui voyage (Atelier, historique) : accepté par l'Atelier comme un QCM, jamais montré comme exercice du cours.
export const objetDesChoix = (c, etat) => ({
  id: `${c.id}-banque-jeux`, type: 'qcm', banqueJeux: true, titre: `Questions des jeux — ${c.titre}`, consigne: '',
  donnees: { questions: etat.questions, paires: etat.paires, refusees: etat.refusees, pairesRefusees: etat.pairesRefusees },
});

// Les choix du professeur appliqués à la banque (pour les jeux). cours : les cours du site.
export function appliquerChoix(b, cours) {
  const chapitres = { ...(b?.chapitres ?? {}) };
  const appliquer = (id, choix, base) => {
    chapitres[id] = { ...(base ?? {}), questions: (choix.donnees.questions ?? []).map(versJeu), paires: choix.donnees.paires ?? base?.paires ?? [] };
  };
  for (const c of cours) {
    const base = chapitreDuCours(b, c);
    const choix = D.choixBanqueJeux(c);
    if (choix) appliquer(c.id, choix, base);
    else if (base && !chapitres[c.id]) chapitres[c.id] = base;
  }
  // Un chapitre de la banque dont le cours n'est pas (ou plus) sur le site : les choix faits sur ce navigateur.
  for (const id of Object.keys(b?.chapitres ?? {})) {
    if (cours.some(c => c.id === id)) continue;
    const choix = D.choixBanqueJeux({ id });
    if (choix) appliquer(id, choix, b.chapitres[id]);
  }
  return { ...b, chapitres };
}
