// La disposition de l'accueil professeur (idée 220, demande d'Anthony du 15/12/2026) : « un bouton pour les organiser,
// avec un déplacement haut, bas, gauche, droite, mise à la ligne. Toutes les lignes n'ont pas besoin d'être pleines.
// Des titres pour séparer des sections de regroupement. »
// Une disposition est une liste d'éléments, de haut en bas :
//   { titre: 'Suivre la classe' }        un titre de section ;
//   { tuiles: ['progression', 'jeux'] }   une ligne de 1 à 3 tuiles (une ligne peut ne pas être pleine).
// Elle est gardée sur cet appareil (localStorage « site.prof.disposition »). Fonctions « pures » : elles rendent une
// nouvelle disposition sans toucher à l'ancienne (faciles à tester).
export const PAR_LIGNE = 3;
const CLE = 'site.prof.disposition';
const copie = d => d.map(e => (e.tuiles ? { tuiles: [...e.tuiles] } : { ...e }));
const nettoyer = d => d.filter(e => !e.tuiles || e.tuiles.length);

// La disposition d'origine, rangée en sections.
export const DISPOSITION_ORIGINE = [
  { titre: 'Voir et présenter le site' }, { tuiles: ['voir', 'presenter'] },
  { titre: 'Mes cours' }, { tuiles: ['modules', 'creer'] },
  { titre: 'Suivre la classe' }, { tuiles: ['progression', 'jeux-questions', 'demandes'] },
  { titre: 'Les pages des élèves' }, { tuiles: ['reviser', 'outils'] },
  { titre: 'Ma formation' }, { tuiles: ['formation'] },
];

// Met d'accord une disposition avec les tuiles qui existent : les tuiles inconnues disparaissent, les nouvelles
// s'ajoutent à la fin, une tuile n'apparaît qu'une fois, une ligne trop longue est coupée.
export function accorder(d, ids) {
  const connus = new Set(ids), vus = new Set(), sortie = [];
  for (const e of Array.isArray(d) ? d : []) {
    if (typeof e?.titre === 'string') sortie.push({ titre: e.titre });
    else if (Array.isArray(e?.tuiles)) {
      const t = e.tuiles.filter(id => connus.has(id) && !vus.has(id) && vus.add(id));
      for (let i = 0; i < t.length; i += PAR_LIGNE) sortie.push({ tuiles: t.slice(i, i + PAR_LIGNE) });
    }
  }
  const restent = ids.filter(id => !vus.has(id));
  for (let i = 0; i < restent.length; i += PAR_LIGNE) sortie.push({ tuiles: restent.slice(i, i + PAR_LIGNE) });
  return sortie;
}

export function lireDisposition(ids) {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(CLE)); } catch { /* rien */ }
  return accorder(d ?? DISPOSITION_ORIGINE, ids);
}
export const garderDisposition = d => { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* rien */ } };
export const oublierDisposition = () => { try { localStorage.removeItem(CLE); } catch { /* rien */ } };

// Où est une tuile : [indice de la ligne dans la disposition, place dans la ligne].
export function placeDe(d, id) {
  for (let i = 0; i < d.length; i++) { const j = d[i].tuiles?.indexOf(id) ?? -1; if (j >= 0) return [i, j]; }
  return [-1, -1];
}

// ← et → : échange avec la voisine de la même ligne.
export function versCote(d, id, sens) {
  const [i, j] = placeDe(d, id), n = copie(d), t = n[i]?.tuiles, k = j + sens;
  if (!t || k < 0 || k >= t.length) return d;
  [t[j], t[k]] = [t[k], t[j]];
  return n;
}

// ↑ et ↓ : la tuile rejoint la ligne d'au-dessus (à la fin) ou d'en dessous (au début) si elle a de la place.
// Sinon (un titre ou une ligne pleine) : seule sur sa ligne, elle passe de l'autre côté ; sinon elle part sur une
// nouvelle ligne juste au-dessus ou au-dessous. En appuyant plusieurs fois, on traverse les titres.
export function versHautBas(d, id, sens) {
  const [i, j] = placeDe(d, id);
  if (i < 0) return d;
  const n = copie(d), voisin = n[i + sens];
  if (voisin?.tuiles && voisin.tuiles.length < PAR_LIGNE) {
    n[i].tuiles.splice(j, 1);
    if (sens < 0) voisin.tuiles.push(id); else voisin.tuiles.unshift(id);
    return nettoyer(n);
  }
  if (n[i].tuiles.length === 1) {
    if (!voisin) return d;
    [n[i], n[i + sens]] = [n[i + sens], n[i]];
    return n;
  }
  n[i].tuiles.splice(j, 1);
  n.splice(sens < 0 ? i : i + 1, 0, { tuiles: [id] });
  return n;
}

// ↵ À la ligne : la tuile et celles qui la suivent partent sur une nouvelle ligne, juste en dessous.
export function aLaLigne(d, id) {
  const [i, j] = placeDe(d, id);
  if (i < 0 || j === 0) return d;
  const n = copie(d);
  n.splice(i + 1, 0, { tuiles: n[i].tuiles.splice(j) });
  return n;
}

// Les titres : ajouter (en haut), renommer, monter ou descendre d'un cran, retirer.
export const ajouterTitre = (d, texte = 'Nouveau titre') => [{ titre: texte }, ...copie(d)];
export const renommerTitre = (d, i, texte) => copie(d).map((e, k) => (k === i && 'titre' in e ? { titre: texte } : e));
export function deplacerTitre(d, i, sens) {
  const k = i + sens;
  if (!('titre' in (d[i] ?? {})) || k < 0 || k >= d.length) return d;
  const n = copie(d);
  [n[i], n[k]] = [n[k], n[i]];
  return n;
}
export const retirerTitre = (d, i) => copie(d).filter((e, k) => !(k === i && 'titre' in e));
