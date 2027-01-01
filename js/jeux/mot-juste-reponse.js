// « Le mot juste » : la réponse écrite est-elle bonne ? Accents, majuscules et article ne comptent pas.
// LE VERBE OU LE NOM (demande d'Anthony, 01/01/2027) : quand la définition décrit une action (« Couper des branches… »),
// « tailler » compte autant que « la taille », et l'inverse. Seulement pour deux mots de la même famille.
export const normal = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe')
  .replace(/[’']/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(le|la|les|l|un|une) /, '');

// La définition parle d'une action : elle commence par un verbe à l'infinitif, par « On… » ou par « Action de… ».
export const estUneAction = def => /^(on |actions? (de|d) |((se|s|ne|pas|bien) )*[a-z]{2,}(er|ir|re) )/.test(`${normal(def)} `) && !/^(entre|notre|votre|autre|terre|arbre|pierre|premier|dernier) /.test(`${normal(def)} `);

// Les familles où le nom et le verbe ne se ressemblent pas assez.
const FAMILLES = [['tonte', 'tondre'], ['entretien', 'entretenir'], ['maintenance', 'maintenir'], ['cueillette', 'cueillir'], ['protection', 'proteger'], ['conduite', 'conduire'], ['vidange', 'vider']];
const simple = r => r.replace(/gu$/, 'g').replace(/(.)\1/g, '$1');                       // élaguer / élagage, tailler / taille
const racineVerbe = v => { const m = v.match(/^(?:(?:se|s) )?([a-z]{3,})(?:er|ir|re)$/); return m ? simple(m[1]) : null; };
const racinesNom = n => (/^[a-z]+$/.test(n) ? [[/fication$/, 'fi'], [/ation$/, ''], [/tion$/, ''], [/ement$/, ''], [/age$/, ''], [/ure$/, ''], [/is$/, ''], [/e$/, ''], [/$/, '']]
  .filter(([fin]) => fin.test(n)).map(([fin, par]) => simple(n.replace(fin, par))).filter(r => r.length >= 3) : []);
const memeFamille = (nom, verbe) => FAMILLES.some(([n, v]) => n === nom && v === verbe) || (racineVerbe(verbe) !== null && racineVerbe(nom) === null && racinesNom(nom).includes(racineVerbe(verbe)));

// Rend 'exact', 'famille' (le verbe pour le nom, ou le nom pour le verbe) ou null (faux).
export function verifier(ecrit, attendu, definition) {
  const a = normal(ecrit), b = normal(attendu);
  if (a === b) return 'exact';
  return a && estUneAction(definition) && (memeFamille(a, b) || memeFamille(b, a)) ? 'famille' : null;
}
