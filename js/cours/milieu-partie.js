// Exercices placés AU MILIEU d'une partie trop longue (demande d'Anthony, 04/12/2026).
// Un exercice validé par le professeur porte « partie » (n° de la partie) et, s'il est au milieu, « apres » : le numéro du
// bloc du cours juste avant lui (dans les blocs de la partie), plus « apresTexte », le début du texte de ce bloc. Si le
// cours a changé depuis (bloc ajouté ou retiré dans l'Atelier), on retrouve le bloc grâce à son texte.
// Sans « apres », l'exercice est rangé en fin de partie (« Je m'entraîne encore »), comme avant.

const propre = t => String(t ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// Le début du texte d'un bloc (pour le retrouver), ou son type s'il n'a pas de texte (image, tableau…).
export function resumeBloc(b) {
  const t = propre(b?.html ?? b?.texte ?? b?.titre ?? b?.legende ?? '');
  return (t || `[${b?.type ?? 'bloc'}]`).slice(0, 80);
}

// L'endroit où se place l'exercice dans les blocs de sa partie : un numéro de bloc, ou null (fin de partie).
export function placeDe(ex, blocs) {
  if (ex?.apres == null) return null;
  const a = Number(ex.apres);
  if (blocs[a] && (!ex.apresTexte || resumeBloc(blocs[a]) === ex.apresTexte)) return a;
  const trouve = ex.apresTexte ? blocs.findIndex(b => resumeBloc(b) === ex.apresTexte) : -1;
  if (trouve >= 0) return trouve;
  return Math.min(Math.max(a, 0), blocs.length - 1);
}

// Les exercices du milieu, rangés par bloc : Map(numéro de bloc → [exercices]). Le dernier bloc compte comme la fin.
export function exercicesDuMilieu(valides, n, blocs) {
  const places = new Map();
  for (const ex of valides.filter(x => x.partie === n)) {
    const a = placeDe(ex, blocs);
    if (a == null || a >= blocs.length - 1) continue;
    places.set(a, [...(places.get(a) ?? []), ex]);
  }
  return places;
}

// Le texte juste au-dessus d'un endroit : depuis le dernier sous-titre (ou le dernier exercice placé, ou le début de la
// partie) jusqu'au bloc « a » compris. Sert aux propositions automatiques pour cet endroit.
export function blocsAuDessus(blocs, a, places = new Map()) {
  let debut = 0;
  for (let i = a; i > 0; i--) {
    if (blocs[i].type === 'titre') { debut = i; break; }
    if (places.has(i - 1)) { debut = i; break; }
  }
  return blocs.slice(debut, a + 1);
}
