// Idée 250 (18/12/2026, demande d'Anthony) — UNE SEULE FICHE DE RÉGLAGES PAR ÉLÈVE, valable pour tous ses cours.
// « J'aimerais que toutes les modifications […] taille de texte, de modèle, etc., ou […] sur la lecture, le choix de la
// voix […] ou la vitesse de lecture, reste sélectionnée et valide pour les autres cours […] pour un même élève. »
//
// La fiche : { affichage: { taille, aere, police, gras, nuit, calme, lc, … }, niveau: 'standard' | … | null,
//              voix: { genre: 'femme' | 'homme' | null, nom: nom de la voix | null, vitesse: nombre | null }, le: date }
// Gardée sur l'appareil (site.reglages.<code>) ET dans l'espace en ligne de l'élève (une action « reglages ») : en se
// connectant sur un autre ordinateur, il retrouve ses réglages. La plus récente gagne.
// Rien n'est choisi d'avance : tant que l'élève n'a pas cliqué, les valeurs restent vides (réglages de départ).
// Les anciennes cases (site.affichage.<code>, site.niveau.<code>) sont reprises une fois.

const cle = code => `site.reglages.${code ?? 'invite'}`;
const VIDE = () => ({ affichage: {}, niveau: null, voix: {}, le: '' });
const PARTIES = ['affichage', 'niveau', 'voix'];
const lireBrut = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ecrireBrut = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mémoire indisponible */ } };

export function codeIci() { const c = lireBrut('site.code'); return typeof c === 'string' && c ? c : null; }

// La fiche d'un élève (code absent : la fiche « invité » de cet appareil).
export function lireReglages(code = codeIci()) {
  const k = cle(code);
  const f = lireBrut(k);
  if (f && typeof f === 'object') return { ...VIDE(), ...f, affichage: { ...(f.affichage ?? {}) }, voix: { ...(f.voix ?? {}) } };
  // Première fois : on reprend les anciens réglages (avant l'idée 250).
  const ancien = VIDE();
  const aff = lireBrut(code ? `site.affichage.${code}` : 'site.affichage');
  if (aff && typeof aff === 'object') ancien.affichage = aff;
  try { const n = localStorage.getItem(`site.niveau.${code}`); if (code && n) ancien.niveau = n; } catch { /* rien */ }
  if (Object.keys(ancien.affichage).length || ancien.niveau) ecrireBrut(k, ancien);
  return ancien;
}

// Changer une partie de la fiche : partie = 'affichage' | 'voix' (objets, fusionnés) ou 'niveau' (valeur).
let attente = null;
export function changerReglages(partie, valeur, code = codeIci()) {
  if (!PARTIES.includes(partie)) return lireReglages(code);
  const f = lireReglages(code);
  f[partie] = partie === 'niveau' ? valeur : { ...f[partie], ...valeur };
  f.le = new Date().toISOString();
  ecrireBrut(cle(code), f);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('site:reglages', { detail: { partie, reglages: f } }));
  // Vers l'espace en ligne : une seule fois après une série de changements (la jauge bouge beaucoup).
  if (code) { clearTimeout(attente); attente = setTimeout(() => envoyer(code), 4000); }
  return f;
}
async function envoyer(code) {
  try {
    const D = await import('./donnees.js');
    if (D.codeConnecte() !== code || D.profRegarde() || D.estToutDebloque(code)) return;
    const f = lireReglages(code);
    D.noterAction({ type: 'reglages', le: f.le, reglages: { affichage: f.affichage, niveau: f.niveau, voix: f.voix } });
  } catch { /* hors ligne : ce sera pour le prochain changement */ }
}

// Parmi les actions (journal, avec celles rapatriées des autres ordinateurs), la fiche la plus récente de l'élève si elle
// est plus récente que celle de l'appareil ; sinon null. (Testable : rien n'est lu ni écrit.)
export function fichePlusRecente(locale, actions, code) {
  let mieux = null;
  for (const a of actions ?? []) {
    if (a?.type !== 'reglages' || a.code !== code || !a.reglages || !a.le) continue;
    if (!mieux || String(a.le) > String(mieux.le)) mieux = a;
  }
  if (!mieux || String(mieux.le) <= String(locale?.le ?? '')) return null;
  const r = mieux.reglages;
  return { affichage: { ...(r.affichage ?? {}) }, niveau: r.niveau ?? null, voix: { ...(r.voix ?? {}) }, le: String(mieux.le) };
}

// Reprendre les réglages venus d'un autre ordinateur (à l'ouverture et quand le travail est rapatrié).
export async function reprendreReglages(code = codeIci()) {
  if (!code) return false;
  try {
    const D = await import('./donnees.js');
    if (D.profRegarde()) return false;
    const f = fichePlusRecente(lireReglages(code), D.journalLocal(), code);
    if (!f) return false;
    ecrireBrut(cle(code), f);
    window.dispatchEvent(new CustomEvent('site:reglages', { detail: { partie: 'tout', reglages: f } }));
    return true;
  } catch { return false; }
}
if (typeof window !== 'undefined') {
  window.addEventListener('site:journal', () => { reprendreReglages(); });
  window.addEventListener('site:connexion', () => { reprendreReglages(); });
}
