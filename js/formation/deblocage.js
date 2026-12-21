// Ma formation (idée 235, demande d'Anthony du 18/12/2026) : les cartes de chercheur se DÉBLOQUENT petit à petit,
// dans l'ordre du nombre de citations dans les cours (rang 1 = le plus cité). Même règle que l'Atelier (qui reste la
// référence) ; le téléphone l'applique aussi hors ligne, pour qu'un chercheur acquis en débloque un autre tout de suite.
//   - Au départ : les « au_depart » premiers (10 par défaut) sont débloqués.
//   - Acquis = carte du chercheur consultée ET toutes ses cartes de révision en boîte ≥ « boite_acquise » (3, la boîte
//     mémoire) ; sans carte de révision, consulté suffit.
//   - Un chercheur acquis en débloque un autre ; jamais plus de « en_cours_max » (10) débloqués non acquis à la fois.
//   - Rien ne se re-verrouille : on fait l'UNION de ce que savent l'Atelier (paquet + progression) et le téléphone.
// Réglages dans l'entête de la formation (« deblocage ») ; absents ou actif: false → tout est débloqué.
// Fonctions « pures » : faciles à tester.
export const REGLAGES = { actif: true, au_depart: 10, en_cours_max: 10, boite_acquise: 3 };
const avant = (a, b) => (!a ? b : !b ? a : a < b ? a : b);   // la date non nulle la plus ancienne

export const reglages = entete => ({ ...REGLAGES, ...(entete?.deblocage ?? {}), actif: !!entete?.deblocage && entete.deblocage.actif !== false });

// Fusion de progression/chercheurs : champ par champ, la date la plus ancienne (une union : rien ne se perd).
export function fusionnerChercheurs(a = {}, b = {}) {
  const sortie = { ...a };
  for (const [id, e] of Object.entries(b ?? {})) {
    const x = sortie[id];
    if (!x) { sortie[id] = e; continue; }
    sortie[id] = { ...x, ...e, consulte_le: avant(x.consulte_le, e.consulte_le) ?? null, debloque_le: avant(x.debloque_le, e.debloque_le) ?? null,
      maj: (x.maj ?? '') > (e.maj ?? '') ? x.maj : e.maj, par: (x.maj ?? '') > (e.maj ?? '') ? x.par : e.par };
  }
  return sortie;
}

const parRang = chercheurs => [...chercheurs].sort((a, b) => (a.rang ?? 1e9) - (b.rang ?? 1e9) || String(a.nom).localeCompare(String(b.nom)));

// Un chercheur est-il acquis ? cartesParChercheur : Map id → cartes ; etatsCartes : progression des cartes.
export function estAcquis(id, etatsChercheurs, cartesParChercheur, etatsCartes, boite = REGLAGES.boite_acquise) {
  if (!etatsChercheurs[id]?.consulte_le) return false;
  return (cartesParChercheur.get(id) ?? []).every(c => (etatsCartes[c.id]?.boite ?? 0) >= boite);
}

// Le calcul complet. Rend { actif, debloques: Set, acquis: Set, rangs: Map id → rang, nouveaux: [ids débloqués par ce calcul] }.
export function calculer({ entete, chercheurs, cartes, etatsCartes = {}, etatsChercheurs = {} }) {
  const r = reglages(entete);
  const tous = parRang(chercheurs);
  const rangs = new Map(tous.map((c, i) => [c.id, c.rang ?? i + 1]));
  if (!r.actif) return { actif: false, debloques: new Set(tous.map(c => c.id)), acquis: new Set(), rangs, nouveaux: [] };
  const cartesPar = new Map();
  for (const c of cartes) if (c.chercheur) (cartesPar.get(c.chercheur) ?? cartesPar.set(c.chercheur, []).get(c.chercheur)).push(c);
  const debloques = new Set();
  for (const c of tous) if (c.debloque || etatsChercheurs[c.id]?.debloque_le) debloques.add(c.id);
  tous.slice(0, r.au_depart).forEach(c => debloques.add(c.id));
  const dejaLa = new Set(debloques);
  const acquis = () => new Set([...debloques].filter(id => estAcquis(id, etatsChercheurs, cartesPar, etatsCartes, r.boite_acquise)));
  for (;;) {
    const a = acquis();
    const suivant = tous.find(c => !debloques.has(c.id));
    if (!suivant || debloques.size - a.size >= r.en_cours_max || debloques.size >= r.au_depart + a.size) break;
    debloques.add(suivant.id);
  }
  return { actif: true, debloques, acquis: acquis(), rangs, nouveaux: tous.filter(c => debloques.has(c.id) && !dejaLa.has(c.id)).map(c => c.id) };
}

// Ce qu'il faut proposer en révision et en exercices : rien d'un chercheur encore verrouillé.
export const accessible = (element, debloques) => !element?.chercheur || debloques.has(element.chercheur);
