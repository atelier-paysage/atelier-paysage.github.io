// Idée 240 (18/12/2026) — LE CONTRÔLE DE FORME des questions proposées, UNE SEULE RÈGLE pour l'Atelier et le site.
// L'Atelier (panneau « Questions des jeux » de l'éditeur) reprend ce fichier TEL QUEL : il ne dépend de rien
// (ni navigateur, ni base), et n'importe rien. Il ne juge pas si la question est bonne : c'est le rôle de la relecture
// d'Anthony. Il repère ce qui se voit à coup sûr : réponse absente du passage, choix de formes très différentes, « aucun »,
// « tous », double négation, date ou nom latin demandés seuls, doublons, champs manquants.
//
// Une question : { id, cours, passage, notion, capacite, niveau: 'facile'|'moyen'|'difficile',
//   type: 'carte'|'qcm'|'vraifaux'|'courte'|'paires', question, choix?, bonne?, attendu?, pourquoi, pourquoiFaux?, indice?,
//   statut: 'a-relire'|'validee'|'refusee' }
// controlerQuestion(q, { texteDuPassage, autres }) → [{ gravite: 'bloquant'|'attention', code, message }]
//   texteDuPassage : le texte du passage du cours (facultatif : sans lui, on ne vérifie pas que la réponse y est).
//   autres : les autres questions du même cours (facultatif, pour les doublons).

export const NIVEAUX = ['facile', 'moyen', 'difficile'];
export const TYPES = ['carte', 'qcm', 'vraifaux', 'courte', 'paires'];
export const STATUTS = ['a-relire', 'validee', 'refusee'];

// Texte simplifié pour comparer : minuscules, sans accents, sans ponctuation, espaces réduits.
export function simplifier(texte) {
  return String(texte ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
const MOTS_VIDES = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd', 'et', 'ou', 'a', 'au', 'aux', 'en', 'sur',
  'pour', 'par', 'avec', 'sans', 'dans', 'il', 'elle', 'on', 'je', 'tu', 'se', 's', 'sa', 'son', 'ses', 'ce', 'cet', 'cette', 'qui',
  'que', 'qu', 'est', 'sont', 'ne', 'pas', 'plus', 'faut', 'bien', 'tres', 'tout']);
const motsPleins = texte => simplifier(texte).split(' ').filter(m => m.length > 2 && !MOTS_VIDES.has(m));
// Une forme réduite d'un mot (pluriels, féminins courants) pour retrouver « racines » dans « racine ».
const racine = m => m.replace(/(aux|eaux|es|s|e|x)$/, '');

// Part des mots pleins de la réponse qu'on retrouve dans le passage (0 à 1).
export function presenceDansPassage(reponse, passage) {
  const mots = motsPleins(reponse);
  if (!mots.length) return 1;
  const dans = new Set(motsPleins(passage).map(racine));
  return mots.filter(m => dans.has(racine(m))).length / mots.length;
}

const ANNEE = /\b(1[89]\d\d|20\d\d)\b/;
const LATIN = /\b[A-Z][a-z]+ [a-z]{3,}(ii|us|um|a|is|ae|ensis|oides|ica|ata|ifolia|ifolius)\b/;
const NEGATION = /\b(ne|n')\s*\S+\s+(pas|jamais|plus|aucun)\b/gi;
const TOUS_AUCUN = /^(aucune?|toutes? (les reponses|ces reponses)|tous les choix|aucune de ces reponses|toutes les reponses)/;

export function controlerQuestion(q, { texteDuPassage = null, autres = [] } = {}) {
  const pb = [];
  const ajouter = (gravite, code, message) => pb.push({ gravite, code, message });
  if (!q || typeof q !== 'object') return [{ gravite: 'bloquant', code: 'vide', message: 'La question est vide.' }];
  const question = String(q.question ?? '').trim();

  // Champs indispensables.
  if (!question) ajouter('bloquant', 'sans-question', 'La question n\'est pas écrite.');
  if (!TYPES.includes(q.type)) ajouter('bloquant', 'type', `Type inconnu (${q.type ?? 'aucun'}).`);
  if (q.niveau !== undefined && !NIVEAUX.includes(q.niveau)) ajouter('bloquant', 'niveau', `Niveau inconnu (${q.niveau}).`);
  if (q.statut !== undefined && !STATUTS.includes(q.statut)) ajouter('bloquant', 'statut', `Statut inconnu (${q.statut}).`);
  if (!String(q.pourquoi ?? '').trim()) ajouter('attention', 'sans-pourquoi', 'Pas d\'explication (« pourquoi ») pour la réponse.');
  if (!String(q.passage ?? '').trim()) ajouter('attention', 'sans-passage', 'Pas de passage du cours relié.');
  if (question.length > 220) ajouter('attention', 'longue', 'Question longue (plus de 220 caractères) : difficile à lire.');

  // La bonne réponse, selon le type.
  let reponse = '';
  if (q.type === 'qcm' || q.type === 'vraifaux') {
    const choix = Array.isArray(q.choix) ? q.choix.map(c => String(c ?? '').trim()) : [];
    if (q.type === 'vraifaux' && (choix.length !== 2 || simplifier(choix[0]) !== 'vrai' || simplifier(choix[1]) !== 'faux'))
      ajouter('bloquant', 'vraifaux-choix', 'Un vrai / faux a exactement les choix « Vrai » puis « Faux ».');
    if (q.type === 'qcm' && (choix.length < 3 || choix.length > 5)) ajouter('bloquant', 'nombre-choix', 'Un QCM a de 3 à 5 choix.');
    if (!Number.isInteger(q.bonne) || q.bonne < 0 || q.bonne >= choix.length) ajouter('bloquant', 'bonne', 'La bonne réponse n\'est pas indiquée.');
    if (choix.some(c => !c)) ajouter('bloquant', 'choix-vide', 'Un choix est vide.');
    const simples = choix.map(simplifier);
    if (new Set(simples).size !== simples.length) ajouter('bloquant', 'choix-doubles', 'Deux choix sont identiques.');
    if (q.type === 'qcm') {
      if (simples.some(s => TOUS_AUCUN.test(s))) ajouter('bloquant', 'tous-aucun', 'Éviter « aucune réponse » ou « toutes les réponses ».');
      const longueurs = choix.map(c => c.length).filter(Boolean);
      if (longueurs.length >= 3 && Number.isInteger(q.bonne)) {
        const bonne = choix[q.bonne]?.length ?? 0, autresL = longueurs.filter((_, i) => i !== q.bonne);
        const plusLongue = Math.max(...autresL);
        if (bonne > 2 * plusLongue && bonne - plusLongue > 15) ajouter('attention', 'bonne-trop-longue', 'La bonne réponse est bien plus longue que les autres : elle se devine.');
      }
      if (Array.isArray(q.pourquoiFaux) && q.pourquoiFaux.length && q.pourquoiFaux.length !== choix.length - 1)
        ajouter('attention', 'pourquoi-faux', 'Il faut une explication pour chaque mauvaise réponse.');
    }
    reponse = q.type === 'vraifaux' ? question : (choix[q.bonne] ?? '');
  } else if (q.type === 'carte' || q.type === 'courte') {
    reponse = String(q.attendu ?? '').trim();
    if (!reponse) ajouter('bloquant', 'sans-attendu', 'La réponse attendue n\'est pas écrite.');
  } else if (q.type === 'paires') {
    const paires = Array.isArray(q.paires) ? q.paires : [];
    if (paires.length < 3) ajouter('bloquant', 'paires', 'Il faut au moins 3 paires.');
    if (paires.some(p => !Array.isArray(p) || p.length !== 2 || !String(p[0] ?? '').trim() || !String(p[1] ?? '').trim()))
      ajouter('bloquant', 'paire-vide', 'Une paire est incomplète.');
    reponse = paires.map(p => (Array.isArray(p) ? p.join(' ') : '')).join(' ');
  }

  // Formes à éviter dans l'énoncé.
  const negations = question.match(NEGATION) ?? [];
  if (negations.length >= 2) ajouter('attention', 'double-negation', 'Double négation : la question est difficile à comprendre.');
  else if (negations.length === 1 && q.type === 'vraifaux') ajouter('attention', 'negation', 'Vrai / faux à la forme négative : piège de lecture.');
  // Détail à apprendre par cœur : une année ou un nom latin seuls, sans que ce soit la notion visée.
  const surLaNotion = s => q.notion && simplifier(q.notion).includes(simplifier(s));
  const annee = reponse.match(ANNEE)?.[0];
  if (annee && simplifier(reponse).replace(annee, '').trim().length < 4 && !surLaNotion(annee))
    ajouter('attention', 'date-seule', 'La réponse est une date seule : détail par cœur ? (à garder seulement si c\'est un objectif)');
  const latin = reponse.match(LATIN)?.[0];
  if (latin && !surLaNotion(latin) && q.type !== 'paires') ajouter('attention', 'latin-seul', 'La réponse est un nom latin : à garder seulement si c\'est un objectif.');

  // La réponse se trouve dans le passage du cours.
  if (texteDuPassage && reponse && q.type !== 'vraifaux' && presenceDansPassage(reponse, texteDuPassage) < 0.5)
    ajouter('attention', 'hors-passage', 'Les mots de la réponse ne sont pas dans le passage du cours : à vérifier.');

  // Doublons avec les autres questions du cours.
  const moi = simplifier(question);
  if (moi && autres.some(a => a && a !== q && a.id !== q.id && a.statut !== 'refusee' && simplifier(a.question) === moi))
    ajouter('bloquant', 'doublon', 'Une autre question du cours est identique.');
  return pb;
}

// Vrai si la question peut être validée (aucun problème bloquant).
export const validable = (q, options) => !controlerQuestion(q, options).some(p => p.gravite === 'bloquant');
