// Les pseudos des élèves (demande d'Anthony du 09/12/2026) : « pas de prénoms sur le site, mais un pseudo choisi juste
// après avoir entré son code ». Le pseudo est SÉLECTIONNÉ dans des propositions (un végétal ou un animal du jardin + un
// mot gentil, bien accordé) : pas de texte libre, donc rien de moqueur et rien qui trahit l'identité.
// Il remplace le code partout où les camarades se voient (jeux, classement, parties en ligne). Il est gardé sur cet
// ordinateur et, si Firebase est actif, dans le dossier commun de la classe (en-commun.js, partie 5).
import * as D from './donnees.js';

// [mot, genre] : végétaux et petites bêtes du jardin.
export const NOMS = [
  ['Chêne', 'm'], ['Érable', 'm'], ['Bouleau', 'm'], ['Tilleul', 'm'], ['Saule', 'm'], ['Platane', 'm'], ['Cèdre', 'm'],
  ['Lilas', 'm'], ['Buis', 'm'], ['Houx', 'm'], ['Laurier', 'm'], ['Romarin', 'm'], ['Thym', 'm'], ['Tournesol', 'm'],
  ['Coquelicot', 'm'], ['Bleuet', 'm'], ['Bambou', 'm'], ['Cactus', 'm'], ['Hérisson', 'm'], ['Écureuil', 'm'],
  ['Merle', 'm'], ['Rouge-gorge', 'm'], ['Bourdon', 'm'], ['Papillon', 'm'], ['Lombric', 'm'], ['Colibri', 'm'],
  ['Tulipe', 'f'], ['Rose', 'f'], ['Lavande', 'f'], ['Glycine', 'f'], ['Pivoine', 'f'], ['Jonquille', 'f'], ['Marguerite', 'f'],
  ['Capucine', 'f'], ['Fougère', 'f'], ['Menthe', 'f'], ['Sauge', 'f'], ['Bruyère', 'f'], ['Hortensia', 'm'], ['Courgette', 'f'],
  ['Citrouille', 'f'], ['Coccinelle', 'f'], ['Abeille', 'f'], ['Mésange', 'f'], ['Libellule', 'f'], ['Fourmi', 'f'], ['Grenouille', 'f'],
];
// [masculin, féminin]
export const QUALITES = [
  ['malin', 'maline'], ['rapide', 'rapide'], ['joyeux', 'joyeuse'], ['curieux', 'curieuse'], ['vaillant', 'vaillante'],
  ['tranquille', 'tranquille'], ['agile', 'agile'], ['futé', 'futée'], ['brillant', 'brillante'], ['calme', 'calme'],
  ['courageux', 'courageuse'], ['patient', 'patiente'], ['robuste', 'robuste'], ['souriant', 'souriante'], ['rusé', 'rusée'],
  ['sage', 'sage'], ['vif', 'vive'], ['solide', 'solide'], ['discret', 'discrète'], ['étonnant', 'étonnante'],
];
export const pseudoDe = (nom, qualite) => `${nom[0]} ${qualite[nom[1] === 'f' ? 1 : 0]}`;
export const TOUS = NOMS.flatMap(n => QUALITES.map(q => pseudoDe(n, q)));
export const pseudoValable = p => TOUS.includes(String(p ?? ''));

// n propositions au hasard, sans celles déjà prises par un camarade.
export function propositions(n = 12, pris = [], hasard = Math.random) {
  const libres = TOUS.filter(p => !pris.includes(p));
  const choix = new Set();
  const nomsVus = new Set();
  for (let essais = 0; choix.size < Math.min(n, libres.length) && essais < 2000; essais++) {
    const p = libres[Math.floor(hasard() * libres.length)];
    const nom = p.split(' ')[0];
    if (nomsVus.has(nom) && essais < 1000) continue;   // des noms variés d'abord
    choix.add(p); nomsVus.add(nom);
  }
  return [...choix];
}

// ——— Les pseudos connus (cet ordinateur + la classe en ligne) ———
const CLE = 'site.pseudos';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) ?? {}; } catch { return {}; } };
const ecrire = t => { try { localStorage.setItem(CLE, JSON.stringify(t)); } catch { /* rien */ } };

export const pseudos = () => lire();
export const pseudoDuCode = code => (pseudoValable(lire()[code]) ? lire()[code] : null);
// Ce que les camarades voient : le pseudo, sinon le code (jamais le prénom).
export const nomAffiche = code => pseudoDuCode(code) ?? code;

// Met à jour la liste avec la classe en ligne (sans attendre si Firebase n'est pas joignable).
export async function chargerPseudos() {
  const enLigne = await import('./en-commun.js').then(m => m.lirePseudos()).catch(() => null);
  if (enLigne) ecrire({ ...lire(), ...Object.fromEntries(Object.entries(enLigne).filter(([, p]) => pseudoValable(p))) });
  return lire();
}

export async function choisirPseudo(code, pseudo) {
  if (!code || !pseudoValable(pseudo)) return false;
  ecrire({ ...lire(), [code]: pseudo });
  if (D.lectureSeule?.()) return true;   // regard du professeur : rien n'est envoyé
  await import('./en-commun.js').then(m => m.rangerPseudo(code, pseudo)).catch(() => false);
  return true;
}
