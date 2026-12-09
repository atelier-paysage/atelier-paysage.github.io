// Espace professeur : les VRAIS résultats de la classe (demande d'Anthony, 09/12/2026 : « Le vrai travail »).
// Avant, le tableau ne lisait que le travail fait sur CET ordinateur. Maintenant, il lit l'espace en ligne de chaque
// élève (le même que « Voir l'espace d'un élève »), avec la clé du professeur retenue dans cet onglet quand il a ouvert
// l'espace professeur (exercices-prof.js, cleProf). Rien n'est envoyé : on ne fait que LIRE ce qui est déjà en ligne.
// Le travail lu est gardé en mémoire seulement (oublié dès qu'on quitte l'espace professeur ou qu'on ferme l'onglet).

// Le travail en ligne d'un élève, complété par ce qui est sur cet appareil (même numéro = même action), par date.
export function fusionner(enLigne, ici) {
  const ids = new Set((enLigne ?? []).map(a => a.id));
  return [...(enLigne ?? []), ...(ici ?? []).filter(a => !a.id || !ids.has(a.id))]
    .sort((a, z) => String(a.date).localeCompare(String(z.date)));
}

// Lit l'espace de chaque élève. outils = { cle, dechiffrer(cle, sel, code, chiffre), lire(adresse), local() }.
// Rend { actions, sources: { code: 'en-ligne' | 'appareil' }, enLigne (nombre), le }.
export async function lireTravailClasse(classe, outils) {
  const local = outils.local() ?? [];
  const sources = {};
  const parEleve = await Promise.all((classe.eleves ?? []).map(async e => {
    let enLigne = null;
    if (outils.cle && e.espace_prof) {
      try {
        const adresse = await outils.dechiffrer(outils.cle, classe.sel ?? '', e.code, e.espace_prof);
        enLigne = adresse ? await outils.lire(adresse) : null;
      } catch { enLigne = null; }
    }
    sources[e.code] = enLigne ? 'en-ligne' : 'appareil';
    return fusionner(enLigne, local.filter(a => a.code === e.code));
  }));
  // Les actions des autres codes de cet appareil (essais du professeur, parties à plusieurs…) sont gardées telles quelles.
  const codes = new Set((classe.eleves ?? []).map(e => e.code));
  const autres = local.filter(a => !codes.has(a.code));
  return {
    actions: fusionner(parEleve.flat(), autres),
    sources,
    enLigne: Object.values(sources).filter(s => s === 'en-ligne').length,
    le: new Date().toISOString(),
  };
}

// Le travail lu, gardé pour toutes les pages de l'espace professeur (#/prof/…), oublié dès qu'on en sort.
let travail = null;
if (typeof addEventListener !== 'undefined') addEventListener('hashchange', () => {
  if (!location.hash.startsWith('#/prof')) { travail = null; import('../donnees.js').then(D => D.montrerJournalClasse(null)); }
});
export const travailLu = () => travail;
// Classe réelle (préparée par l'Atelier) : lit le travail en ligne une fois (ou à nouveau avec forcer), et le donne au
// journal pour tous les calculs (tableau, compétences, compte rendu). Classe d'essai : seulement cet ordinateur.
export async function preparerTravailClasse(classe, { forcer = false, attente = null } = {}) {
  const D = await import('../donnees.js');
  if (!(classe.eleves ?? []).some(e => e.espace_prof)) { D.montrerJournalClasse(null); return null; }
  if (!travail || forcer) { attente?.(); travail = await chargerTravailClasse(classe).catch(() => null); }
  D.montrerJournalClasse(travail?.actions ?? null);
  return travail;
}

// Dans le navigateur : avec les vrais outils (clé du professeur, lecture Firebase).
export async function chargerTravailClasse(classe) {
  const D = await import('../donnees.js');
  const { cleProf } = await import('../exercices-prof.js');
  const { dechiffrerGraine, lireEspace } = await import('../en-commun.js');
  return lireTravailClasse(classe, { cle: cleProf(), dechiffrer: dechiffrerGraine, lire: lireEspace, local: D.journalLocal });
}
