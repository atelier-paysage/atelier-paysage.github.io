// Les parties des documents d'un bâtiment (demande d'Anthony du 09/12/2026 : « Documents administratifs », « PFMP »,
// « Aménagements d'examen »…). Les parties sont créées dans l'Atelier (séance « Atelier des élèves ») et écrites dans
// village.json :
//   bâtiment.parties = [{ id, titre, icone?, detail?, visible? }]   (l'ordre du tableau = l'ordre d'affichage)
//   document.partie  = id d'une partie
// Une partie cachée (visible: false) cache aussi ses documents. Un document sans partie (ou dont la partie n'existe plus)
// va dans « Autres documents », en dernier. Rien n'est écrit en dur : sans parties, tout reste dans un seul cadre.

export const AUTRES = '_autres';
const TEINTES = ['vert', 'bleu', 'ocre', 'violet', 'rose', 'gris'];

// documents : déjà filtrés (visibles pour l'élève). Rend [{ id, titre, icone, detail, teinte, documents }] sans partie vide.
export function rangerParParties(batiment, documents) {
  const parties = (batiment?.parties ?? []).filter(p => p && p.id);
  const cachees = new Set(parties.filter(p => p.visible === false).map(p => p.id));
  const visibles = parties.filter(p => p.visible !== false);
  const groupes = visibles.map((p, i) => ({
    id: String(p.id), titre: String(p.titre ?? p.id), icone: p.icone || '📁', detail: p.detail ?? '',
    teinte: TEINTES.includes(p.teinte) ? p.teinte : TEINTES[i % TEINTES.length], documents: [],
  }));
  const autres = { id: AUTRES, titre: groupes.length ? 'Autres documents' : 'Les documents', icone: '📄', detail: '', teinte: 'gris', documents: [] };
  for (const d of documents) {
    if (d.partie && cachees.has(d.partie)) continue;            // partie cachée : le document ne se voit pas
    (groupes.find(g => g.id === d.partie) ?? autres).documents.push(d);
  }
  return [...groupes, autres].filter(g => g.documents.length);
}

// Un document rangé dans une partie cachée ne se voit pas (ni dans le compte, ni dans « Documents demandés »).
export const dansPartieCachee = (batiment, doc) => !!doc?.partie && (batiment?.parties ?? []).some(p => p?.id === doc.partie && p.visible === false);
