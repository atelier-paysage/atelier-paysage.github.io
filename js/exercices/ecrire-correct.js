// Écrire correctement les textes fabriqués automatiquement (titres, phrases des exercices proposés) — demande d'Anthony
// du 09/12/2026 : « qu'on rédige correctement en respectant les règles orthographiques et de syntaxe ».
// Les titres des parties viennent parfois des Word avec des majuscules au hasard (« qu’Est-ce que… », « Un but Esthétique »)
// ou sans accents (« pourquoi desherber ? ») : ils sont remis au propre ICI, pour les exercices ; le cours n'est pas modifié.

// Accents oubliés (mot sans accent → mot correct). Seulement des mots sans ambiguïté.
const ACCENTS = {
  desherber: 'désherber', desherbage: 'désherbage', desherbe: 'désherbe', desherbant: 'désherbant', desherbants: 'désherbants',
  materiel: 'matériel', materiels: 'matériels', differents: 'différents', differentes: 'différentes', different: 'différent',
  amenagement: 'aménagement', amenagements: 'aménagements', vegetaux: 'végétaux', vegetal: 'végétal', vegetale: 'végétale',
  securite: 'sécurité', elagage: 'élagage', etre: 'être', entraine: 'entraîne', piqures: 'piqûres', piqure: 'piqûre',
  etapes: 'étapes', etape: 'étape', systeme: 'système', ecologique: 'écologique', esthetique: 'esthétique',
  arbustes: 'arbustes', especes: 'espèces', espece: 'espèce', dechets: 'déchets', dechet: 'déchet', brulage: 'brûlage',
  proteger: 'protéger', protege: 'protège', methode: 'méthode', methodes: 'méthodes', techniques: 'techniques',
  periode: 'période', periodes: 'périodes', regles: 'règles', regle: 'règle', recolte: 'récolte', recolter: 'récolter',
  paysagere: 'paysagère', paysageres: 'paysagères', specimens: 'spécimens', specimen: 'spécimen', gazon: 'gazon', resistance: 'résistance', entretien: 'entretien',
};
const MINUSCULE_APRES = /^(qu|l|d|j|n|s|c|m|t|jusqu|lorsqu|puisqu)$/i;
const SIGLES = /^([A-Z]{2,5}|[A-Z0-9]*\d[A-Z0-9]*|CAPa)$/;   // EPI, MP4, PRAP… restent tels quels ; un long mot en capitales (PAYSAGERES) non

const garderCasse = (modele, mot) => (modele.charAt(0) === modele.charAt(0).toUpperCase() ? mot.charAt(0).toUpperCase() + mot.slice(1) : mot);
export const accentuer = t => String(t ?? '').replace(/[A-Za-z]+/g, m => (ACCENTS[m.toLowerCase()] ? garderCasse(m, ACCENTS[m.toLowerCase()]) : m));

// Espaces et ponctuation à la française : une espace avant ? ! : ; (insécable), aucune avant , et ., une après.
export function ponctuer(t) {
  return String(t ?? '').replace(/\s+/g, ' ')
    .replace(/\s*([?!:;])/g, ' $1').replace(/\s+([,.])/g, '$1')
    .replace(/([,;:?!])(?=[^\s\d») .?!])/g, '$1 ')
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/« ?/g, '« ').replace(/ ?»/g, ' »')
    .replace(/ +/g, ' ').trim();
}

// Un titre : majuscule au début seulement (sauf sigles), minuscule après l'apostrophe, accents remis, ponctuation.
export function titreCorrect(t) {
  let s = accentuer(String(t ?? '').replace(/\s+/g, ' ').trim()).replace(/\s*:\s*$/, '');
  if (s === s.toUpperCase() && /[A-Z]{3}/.test(s)) s = s.toLowerCase();
  // « qu’Est-ce » → « qu’est-ce »
  s = s.replace(/\b([A-Za-z]+)(['’])([A-ZÀ-Ü])/g, (m, avant, apo, l) => (MINUSCULE_APRES.test(avant) ? `${avant}${apo}${l.toLowerCase()}` : m));
  // Majuscules au milieu du titre (« Un but Esthétique ») : en minuscules, sauf les sigles.
  s = s.split(' ').map((mot, i) => {
    if (i === 0 || SIGLES.test(mot.replace(/[^A-Za-z0-9]/g, ''))) return mot;
    if (/^[A-ZÀ-Ü][a-zà-ÿ’'-]+[.,;:?!]*$/.test(mot) || /^[A-ZÀ-Ü’'-]{6,}[.,;:?!]*$/.test(mot)) return accentuer(mot.toLowerCase());
    return mot;
  }).join(' ');
  s = s.charAt(0).toUpperCase() + s.slice(1);
  return ponctuer(s);
}

// Une phrase tirée du cours : sans puce ni numéro au début, majuscule, accents, ponctuation, un point final.
export function phraseCorrecte(t) {
  let s = accentuer(String(t ?? '').replace(/\s+/g, ' ').trim()).replace(/^([-•–▪●]|\d+[.)-])\s*/, '');
  if (!s) return s;
  s = s.replace(/^([*«"\s]*)(\p{L})/u, (m, avant, l) => avant + l.toUpperCase());   // aussi « *adventice* … »
  if (!/[.!?…:»)*]$/.test(s) || /\*$/.test(s)) s += '.';
  return ponctuer(s);
}

// Découper un paragraphe en phrases (pour ne garder que celle qui contient le mot important).
export const enPhrases = t => String(t ?? '').replace(/\s+/g, ' ').split(/(?<=[.!?…])\s+(?=[«"A-ZÀ-Ü*])/).map(x => x.trim()).filter(Boolean);
