// La boîte de Leitner du site (proposition n° 2, d'après la boîte en papier d'Anthony et sa formation neurosciences :
// « tester plutôt que relire », révisions à intervalles croissants, le sommeil consolide).
//   - Les cartes viennent des cours que l'élève a commencés (une partie lue ou un exercice fait) : mots du métier
//     (paires), QCM à une bonne réponse, vrai ou faux. Le professeur n'a rien à écrire de plus.
//   - 5 boîtes. Bonne réponse : la carte monte d'une boîte et revient plus tard ; erreur : elle retourne en boîte 1.
//     Boîte 1 : tous les jours · 2 : tous les 3 jours · 3 : chaque semaine · 4 : toutes les 2 semaines · 5 : chaque mois.
//   - Au plus 10 nouvelles cartes par jour (on ne noie pas l'élève) ; une séance = 10 cartes environ (5 minutes).
//   - Tout est rejoué depuis le journal (actions « leitner » : { carte, cours, juste, boite }) : rien d'autre à garder.
import * as D from '../donnees.js';

export const INTERVALLES = { 1: 1, 2: 3, 3: 7, 4: 15, 5: 30 };       // jours avant de revoir la carte
export const NOMS_BOITES = { 1: 'tous les jours', 2: 'tous les 3 jours', 3: 'chaque semaine', 4: 'toutes les 2 semaines', 5: 'chaque mois' };
export const NOUVELLES_PAR_JOUR = 10, CARTES_PAR_SEANCE = 10;

const JOUR = 86400000;
const jourDe = date => Math.floor((new Date(date).getTime() - new Date().getTimezoneOffset() * 60000) / JOUR);
const aujourdhui = () => jourDe(new Date());
// Un identifiant stable pour une carte (le même tant que la question ne change pas).
function empreinte(texte) {
  let h = 5381;
  for (const c of texte) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(36);
}
const nettoyer = s => String(s ?? '').replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, '').trim();

// Les cours commencés par l'élève.
function coursCommences(code) {
  return new Set(D.actionsDe(code).filter(a => (a.type === 'lecture' || a.type === 'exercice') && a.cours).map(a => a.cours));
}

// Toutes les cartes possibles d'un cours.
async function cartesDuCours(c) {
  const ids = [...new Set([...(c.exercices ?? []), ...(c.controles ?? []), ...(c.entrainement_evaluation?.questions ?? []).map(q => q.exercice)])];
  const cartes = [];
  for (const id of ids) {
    const ex = await D.exercice(id).catch(() => null);
    if (!ex) continue;
    if (ex.type === 'paires') {
      const paires = ex.donnees.paires.map(([a, b]) => [nettoyer(a), nettoyer(b)]).filter(([a, b]) => a && b);
      for (const [a, b] of paires) {
        const autres = paires.filter(([x]) => x !== a).map(([, y]) => y);
        if (autres.length < 1) continue;
        cartes.push({ question: `« ${a} », c'est…`, reponse: b, autres, cours: c.id, coursTitre: c.titreCourt ?? c.titre });
      }
    } else if (ex.type === 'qcm') {
      for (const q of ex.donnees.questions) if (q.bonnes?.length === 1 && q.choix.length >= 2)
        cartes.push({ question: q.question, reponse: q.choix[q.bonnes[0]], autres: q.choix.filter((_, i) => i !== q.bonnes[0]), explication: q.explication, cours: c.id, coursTitre: c.titreCourt ?? c.titre });
    } else if (ex.type === 'vraifaux') {
      for (const a of ex.donnees.affirmations)
        cartes.push({ question: `Vrai ou faux : ${a.texte}`, reponse: a.vrai ? 'Vrai' : 'Faux', autres: [a.vrai ? 'Faux' : 'Vrai'], vraiFaux: true, explication: a.explication, cours: c.id, coursTitre: c.titreCourt ?? c.titre });
    }
  }
  return cartes;
}

// L'état de chaque carte déjà vue : { boite, jour de la dernière révision, réussites }.
export function etats(code) {
  const res = new Map();
  for (const a of D.actionsDe(code)) {
    if (a.type !== 'leitner') continue;
    res.set(a.carte, { boite: a.boite, jour: jourDe(a.date), vue: (res.get(a.carte)?.vue ?? 0) + 1 });
  }
  return res;
}

// Toutes les cartes de l'élève, avec leur boîte et si elles sont à revoir aujourd'hui.
export async function maBoite(code) {
  const commences = coursCommences(code);
  const tous = (await D.tousLesCours()).filter(c => commences.has(c.id));
  const vues = etats(code);
  const auj = aujourdhui();
  const nouvellesDuJour = new Set(D.actionsDe(code).filter(a => a.type === 'leitner' && a.nouvelle && jourDe(a.date) === auj).map(a => a.carte));
  let placesNouvelles = Math.max(0, NOUVELLES_PAR_JOUR - nouvellesDuJour.size);
  const cartes = [];
  const dejaVu = new Set();
  for (const c of tous) for (const carte of await cartesDuCours(c)) {
    carte.id = empreinte(`${carte.cours}|${carte.question}`);
    if (dejaVu.has(carte.id)) continue;
    dejaVu.add(carte.id);
    const e = vues.get(carte.id);
    if (e) {
      carte.boite = e.boite;
      carte.dans = Math.max(0, e.jour + INTERVALLES[e.boite] - auj);         // dans combien de jours elle revient
      carte.aRevoir = carte.dans === 0;
    } else {
      carte.boite = 0;                                                       // pas encore entrée dans la boîte
      carte.nouvelle = true;
      carte.aRevoir = placesNouvelles > 0;
      if (carte.aRevoir) placesNouvelles--;
    }
    cartes.push(carte);
  }
  return cartes;
}

// Les cartes de la séance : d'abord celles des petites boîtes (les plus fragiles), puis les nouvelles.
export function cartesDeLaSeance(cartes, max = CARTES_PAR_SEANCE) {
  const dues = cartes.filter(c => c.aRevoir && !c.nouvelle).sort((a, b) => a.boite - b.boite);
  const nouvelles = cartes.filter(c => c.aRevoir && c.nouvelle);
  return [...dues, ...nouvelles].slice(0, max);
}

export const nombreARevoir = async code => (await maBoite(code)).filter(c => c.aRevoir).length;

// Noter une réponse : la carte monte d'une boîte (au plus 5) ou retourne en boîte 1.
export function repondre(carte, juste) {
  const boite = juste ? Math.min(5, Math.max(1, carte.boite) + 1) : 1;      // une nouvelle carte réussie va en boîte 2
  D.noterAction({ type: 'leitner', carte: carte.id, cours: carte.cours, juste, boite, ...(carte.nouvelle ? { nouvelle: true } : {}) });
  return boite;
}
