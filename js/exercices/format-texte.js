// Le « format texte » des exercices : une façon simple d'écrire un exercice, ligne par ligne, comme sur LearningApps.
// texteVersDonnees() fabrique les données d'un exercice ; donneesVersTexte() fait l'inverse (pour modifier un exercice).
// Ce même format sert à Anthony (page « Créer un exercice ») et à Claude (pour générer des exercices à la demande).

export const AIDE = {
  paires:   { exemple: 'La motte = La terre et les racines du végétal\nLe collet = La limite entre les racines et la tige\nLe chignon = Les racines enroulées au fond du pot', regle: 'Une paire par ligne : mot = définition.' },
  trous:    { exemple: 'Je creuse une *fosse* deux fois plus large que la motte. Le *collet* arrive au niveau du sol.', regle: 'Mets les mots à trouver entre étoiles : *mot*. Plusieurs écritures acceptées : *tuteur|tuteurs*.' },
  qcm:      { exemple: 'Quels EPI je porte pour planter ?\n+ Des gants\n+ Des chaussures de sécurité\n- Un bonnet\n\nQuelle taille pour la fosse ?\n- La taille de la motte\n+ Deux fois la motte', regle: 'La question sur une ligne, puis les réponses : + bonne réponse, - mauvaise réponse. Une ligne vide entre deux questions.' },
  ordre:    { exemple: 'Creuser la fosse\nPlacer la motte\nReboucher et tasser\nArroser (plombage)', regle: 'Une étape par ligne, dans le BON ordre. Le site les mélangera.' },
  groupes:  { exemple: '# Pour creuser\nBêche\nPelle\n\n# Pour arroser\nArrosoir\nTuyau', regle: 'Le nom de chaque boîte commence par # ; en dessous, un élément par ligne.' },
  vraifaux: { exemple: 'V On trempe la motte avant de planter. | Une motte humide reprend mieux.\nF Le collet est enterré profond. | Il arrive au niveau du sol.', regle: 'V (vrai) ou F (faux), la phrase, puis | et l\'explication (facultative). Case « L\'élève doit justifier » cochée : l\'élève écrit pourquoi, et l\'explication après | devient obligatoire (elle lui est montrée ensuite).' },
  ouverte:  { exemple: 'Quelles erreurs ton collègue a-t-il faites ?\n- collet / niveau du sol\n- cuvette\n- arrosage / plombage', regle: 'La question sur la première ligne, puis une idée attendue par ligne (- mot / autre mot). Tu relis toujours la réponse.' },
};

const lignes = texte => String(texte ?? '').split(/\r?\n/).map(l => l.trim());
const nonVides = texte => lignes(texte).filter(Boolean);

// Renvoie { donnees, erreurs[] }. Les erreurs sont écrites pour être lues par Anthony.
export function texteVersDonnees(type, texte, options = {}) {
  const erreurs = [];
  let donnees;
  if (type === 'paires') {
    const paires = nonVides(texte).map((l, n) => {
      const k = l.indexOf('=');
      if (k < 0) { erreurs.push(`Ligne ${n + 1} : il manque le signe « = ».`); return null; }
      return [l.slice(0, k).trim(), l.slice(k + 1).trim()];
    }).filter(p => p && p[0] && p[1]);
    if (paires.length < 2) erreurs.push('Il faut au moins 2 paires.');
    donnees = { paires };
  } else if (type === 'trous') {
    const t = String(texte ?? '').trim();
    if (!/\*[^*]+\*/.test(t)) erreurs.push('Aucun trou : mets au moins un mot entre étoiles, comme *ceci*.');
    if ((t.match(/\*/g) ?? []).length % 2) erreurs.push('Une étoile n\'est pas refermée.');
    donnees = { mode: options.mode === 'saisie' ? 'saisie' : 'liste', texte: t };
  } else if (type === 'qcm') {
    const questions = [];
    let q = null;
    for (const l of lignes(texte)) {
      if (!l) { q = null; continue; }
      if (/^[+-]\s*/.test(l) && q) { if (l[0] === '+') q.bonnes.push(q.choix.length); q.choix.push(l.slice(1).trim()); continue; }
      if (/^[+-]/.test(l)) { erreurs.push(`Réponse sans question : « ${l} ».`); continue; }
      q = { question: l, choix: [], bonnes: [] }; questions.push(q);
    }
    questions.forEach((x, n) => {
      if (x.choix.length < 2) erreurs.push(`Question ${n + 1} : il faut au moins 2 réponses.`);
      if (!x.bonnes.length) erreurs.push(`Question ${n + 1} : aucune bonne réponse (+).`);
    });
    if (!questions.length) erreurs.push('Aucune question.');
    donnees = { questions };
  } else if (type === 'ordre') {
    const elements = nonVides(texte);
    if (elements.length < 3) erreurs.push('Il faut au moins 3 étapes.');
    donnees = { elements };
  } else if (type === 'groupes') {
    const groupes = [];
    for (const l of nonVides(texte)) {
      if (l.startsWith('#')) groupes.push({ nom: l.replace(/^#+/, '').trim(), elements: [] });
      else if (groupes.length) groupes.at(-1).elements.push(l);
      else erreurs.push(`« ${l} » : écris d'abord le nom d'une boîte (# Nom).`);
    }
    if (groupes.length < 2) erreurs.push('Il faut au moins 2 boîtes.');
    groupes.forEach(g => { if (!g.elements.length) erreurs.push(`La boîte « ${g.nom} » est vide.`); });
    donnees = { groupes };
  } else if (type === 'vraifaux') {
    const affirmations = nonVides(texte).map((l, n) => {
      const m = l.match(/^([VvFf])\s+(.+)$/);
      if (!m) { erreurs.push(`Ligne ${n + 1} : commence par V ou F, puis une espace.`); return null; }
      const [phrase, explication] = m[2].split('|').map(s => s.trim());
      return { texte: phrase, vrai: m[1].toUpperCase() === 'V', ...(explication ? { explication } : {}) };
    }).filter(Boolean);
    if (!affirmations.length) erreurs.push('Aucune phrase.');
    if (options.justifier && affirmations.some(a => !a.explication)) erreurs.push('Vrai ou faux justifié : écrivez après | l\'explication attendue pour chaque phrase (elle s\'affiche à l\'élève après sa réponse).');
    donnees = { affirmations, ...(options.justifier ? { justifier: true } : {}) };
  } else if (type === 'ouverte') {
    const [question, ...reste] = nonVides(texte);
    const motsCles = reste.map(l => l.replace(/^-\s*/, '').split('/').map(m => m.trim()).filter(Boolean)).filter(m => m.length);
    if (!question) erreurs.push('Écris la question sur la première ligne.');
    donnees = { question: question ?? '', motsCles, lignes: 4 };
  } else erreurs.push('Type d\'exercice inconnu.');
  return { donnees, erreurs };
}

export function donneesVersTexte(type, d) {
  if (type === 'paires') return d.paires.map(([a, b]) => `${a} = ${b}`).join('\n');
  if (type === 'trous') return d.texte;
  if (type === 'qcm') return d.questions.map(q => [q.question, ...q.choix.map((c, i) => `${q.bonnes.includes(i) ? '+' : '-'} ${c}`)].join('\n')).join('\n\n');
  if (type === 'ordre') return d.elements.join('\n');
  if (type === 'groupes') return d.groupes.map(g => [`# ${g.nom}`, ...g.elements].join('\n')).join('\n\n');
  if (type === 'vraifaux') return d.affirmations.map(a => `${a.vrai ? 'V' : 'F'} ${a.texte}${a.explication ? ` | ${a.explication}` : ''}`).join('\n');
  if (type === 'ouverte') return [d.question, ...(d.motsCles ?? []).map(m => `- ${m.join(' / ')}`)].join('\n');
  return '';
}
