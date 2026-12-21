// Ma formation (idée 235) : lire le contenu envoyé par l'Atelier (format « formation-en-ligne/1 »,
// docs/MA FORMATION - DONNEES EN LIGNE.md) et le préparer pour l'affichage. Fonctions « pures », sans page.

// Les paquets : chaque clé est une liste ; on les met bout à bout (un gros module peut être coupé en plusieurs paquets).
export function fusionnerPaquets(paquets) {
  const c = { modules: [], documents: [], notions: [], questions: [], cartes: [], fiches: [], chercheurs: [], rendus: [] };
  for (const p of paquets) for (const [cle, liste] of Object.entries(p ?? {})) if (Array.isArray(liste)) (c[cle] ??= []).push(...liste);
  c.modules.sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  const index = liste => new Map(liste.map(x => [x.id, x]));
  c.parId = { modules: index(c.modules), documents: index(c.documents), notions: index(c.notions), chercheurs: index(c.chercheurs), questions: index(c.questions) };
  return c;
}

// « Rapport au savoir, p. 3 » — jamais de lien : le PDF reste sur l'ordinateur.
export function texteSource(src, contenu) {
  if (!src) return '';
  const doc = contenu?.parId?.documents.get(src.document);
  const titre = doc?.titre ?? src.titre ?? 'Document de la formation';
  const ou = src.page != null ? `p. ${src.page}` : (src.repere ?? '');
  return ou ? `${titre}, ${ou}` : titre;
}
export const textesSources = (sources, contenu) => [...new Set((sources ?? []).map(s => texteSource(s, contenu)).filter(Boolean))];

// Une question du format d'import → un exercice du moteur du site (js/exercices/). « ouverte » : écran à part
// (la réponse modèle et l'auto-évaluation), donc null ici.
export function versExerciceSite(q) {
  const d = q?.donnees ?? {};
  switch (q?.type) {
    case 'qcm': return { type: 'qcm', donnees: { questions: [{ question: q.enonce, choix: d.choix ?? [], bonnes: Array.isArray(d.bonnes) ? d.bonnes : [d.bonne ?? 0] }] } };
    case 'vrai_faux': return { type: 'vraifaux', donnees: { affirmations: [{ texte: d.affirmation ?? q.enonce, vrai: !!d.vrai, explication: d.correction ?? '' }] } };
    case 'paires': return { type: 'paires', donnees: { paires: d.paires ?? [] } };
    case 'trous': return { type: 'trous', donnees: { mode: 'liste', texte: String(d.texte ?? '').replace(/\[\[([^\]]+)\]\]/g, '*$1*') } };
    case 'ordre': return { type: 'ordre', donnees: { elements: d.elements ?? [] } };
    default: return null;
  }
}
// Le moteur d'un exercice coche juste seulement si tout est juste.
export const toutJuste = resultat => !!resultat && resultat.max > 0 && resultat.score === resultat.max;

// Un petit Markdown (fiches de synthèse) → des blocs simples, affichés ensuite sans HTML brut :
// # titre, ## sous-titre, - liste, 1. liste numérotée, paragraphes ; **gras** et *italique* dans le texte.
export function markdownVersBlocs(texte) {
  const blocs = [];
  let liste = null, para = [];
  const finirPara = () => { if (para.length) blocs.push({ type: 'p', texte: para.join(' ') }); para = []; };
  const finirListe = () => { if (liste) blocs.push(liste); liste = null; };
  for (const brute of String(texte ?? '').split(/\r?\n/)) {
    const l = brute.trim();
    let m;
    if (!l) { finirPara(); finirListe(); continue; }
    if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) { finirPara(); finirListe(); blocs.push({ type: 'titre', niveau: m[1].length, texte: m[2] }); continue; }
    if ((m = /^(?:[-*•]|(\d+)[.)])\s+(.*)$/.exec(l))) {
      finirPara();
      const numerotee = !!m[1];
      if (!liste || liste.numerotee !== numerotee) { finirListe(); liste = { type: 'liste', numerotee, elements: [] }; }
      liste.elements.push(m[2]);
      continue;
    }
    finirListe(); para.push(l);
  }
  finirPara(); finirListe();
  return blocs;
}
// « du **gras** et de l'*italique* » → [{ texte, gras?, italique? }]
export function morceauxEnLigne(texte) {
  const sortie = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let dernier = 0, m;
  while ((m = re.exec(texte))) {
    if (m.index > dernier) sortie.push({ texte: texte.slice(dernier, m.index) });
    sortie.push(m[1] != null ? { texte: m[1], gras: true } : { texte: m[2], italique: true });
    dernier = re.lastIndex;
  }
  if (dernier < texte.length) sortie.push({ texte: texte.slice(dernier) });
  return sortie;
}

// La photo d'un chercheur : SEULEMENT une image de Wikimedia Commons (adresse envoyée par l'Atelier, avec auteur et
// licence). Sur l'ordinateur d'essai, une image locale d'essai est acceptée. Sinon : null → silhouette avec initiales.
export function adressePhoto(ch, local = false) {
  const url = ch?.photo?.url;
  if (typeof url !== 'string') return null;
  if (/^https:\/\/upload\.wikimedia\.org\/[^\s"'<>]+$/.test(url)) return url;
  if (local && /^_essai-formation\/[\w.-]+$/.test(url)) return url;
  return null;
}
export const initiales = ch => `${(ch?.prenom ?? '').trim().charAt(0)}${(ch?.nom ?? '').trim().charAt(0)}`.toUpperCase() || '?';
export const nomComplet = ch => [ch?.prenom, ch?.nom].filter(Boolean).join(' ');
export function dates(ch) {
  if (ch?.naissance && ch?.deces) return `${ch.naissance} – ${ch.deces}`;
  if (ch?.naissance) return `né(e) en ${ch.naissance}`;
  return '';
}
// Pour trier par époque : la première année trouvée dans la date de naissance (« 1896 », « 1896-11-17 », « vers 1900 »).
export const annee = ch => Number(/\d{4}/.exec(String(ch?.naissance ?? ''))?.[0] ?? 9999);
const sansAccent = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export function chercherChercheurs(liste, recherche, tri = 'nom') {
  const r = sansAccent(recherche).trim();
  const trouves = r ? liste.filter(ch => sansAccent(`${ch.prenom} ${ch.nom} ${ch.discipline ?? ''} ${ch.pays ?? ''}`).includes(r)) : [...liste];
  return trouves.sort(tri === 'epoque' ? (a, b) => annee(a) - annee(b) || sansAccent(a.nom).localeCompare(sansAccent(b.nom))
    : (a, b) => sansAccent(a.nom).localeCompare(sansAccent(b.nom)));
}

// « 15/03/2027 » pour « 2027-03-15 ».
export const dateCourte = iso => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '');
