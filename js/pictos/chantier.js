// COPIE de l'Atelier (app/shared/pictos/chantier.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 — Pictogrammes « maison » : CHANTIER ET MÉTIER (famille turquoise), DÉCHETS (violet) et REPÈRES (beige).
import { C, S, SF, T, p, pousse } from './commun.js';
const { V, VF, VC, BOIS, BOISC, TERRE, ACIER, ACIERF, ROUGE, ORANGE, JAUNE, BLEU, BLEUC, PEAU, BLANC, NOIR, GRIS, VIOLET } = C;
const personne = (x, y, haut, casque = false) => `<circle cx="${x}" cy="${y}" r="10" fill="${PEAU}" ${S}/>${casque ? `<path d="M${x - 11} ${y - 2}c0-10 22-10 22 0z" fill="${JAUNE}" ${S}/>` : ''}<path d="M${x - 18} ${y + 38}c0-14 8-24 18-24s18 10 18 24z" fill="${haut}" ${S}/>`;

export const CHANTIER = {
  chantier: p('chantier', 'Chantier', 'chantier*|travaux|zone de travail|balisage|baliser',
    `<path d="M22 84l26-64 26 64z" fill="${ORANGE}" ${S}/><path d="M33 56h30M28 70h40" stroke="${BLANC}" stroke-width="7"/><path d="M14 84h68" ${S}/>`),
  paysagiste: p('chantier', 'Jardinier paysagiste', 'jardinier*|paysagiste*|ouvrier*|salarie*|professionnel*|metier*|technicien*',
    `${personne(48, 30, V, true)}<path d="M36 60h24" stroke="${VF}" stroke-width="3"/><path d="M76 30v46" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M76 30v46" stroke="${BOISC}" stroke-width="3" stroke-linecap="round"/><path d="M68 76h16" ${S} stroke-width="4"/>`),
  client: p('chantier', 'Client', 'client*|commanditaire*|particulier*|maitre d ouvrage|demande du client|besoin du client',
    `${personne(44, 32, BLEU)}<path d="M64 14h22v16H72l-6 6z" fill="${BLANC}" ${S}/><path d="M70 22h10" ${S} stroke-width="2.5"/>`),
  equipe: p('chantier', 'Équipe', 'equipe*|collegue*|ensemble|binome*|collectif',
    `${personne(30, 34, V, true)}${personne(66, 34, ORANGE, true)}${personne(48, 44, BLEU, true)}`),
  plan: p('chantier', 'Plan', 'plan|plans|plan de masse|esquisse*|dessin*|croquis*|schema*|projet*|conception',
    `<path d="M14 18l22 6 24-6 22 6v56l-22-6-24 6-22-6z" fill="${BLANC}" ${S}/><path d="M36 24v56M60 18v56" stroke="${GRIS}" stroke-width="2"/><circle cx="26" cy="44" r="6" fill="${V}" ${SF}/><circle cx="70" cy="56" r="7" fill="${V}" ${SF}/><path d="M20 66c14-10 30-2 44-16" fill="none" stroke="${BLEU}" stroke-width="3.5" stroke-linecap="round"/><path d="M42 38h12v10H42z" fill="${C.TERREC}" ${SF}/>`),
  devis: p('chantier', 'Devis', 'devis|prix|cout*|tarif*|facture*|budget*|euro*|chiffrage|metre de chantier',
    `<path d="M18 12h44l14 14v58H18z" fill="${BLANC}" ${S}/><path d="M62 12v14h14" fill="none" ${S}/><path d="M26 34h30M26 44h30M26 54h20" stroke="${GRIS}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="66" r="13" fill="${JAUNE}" ${S}/><text x="60" y="72" font-family="Segoe UI, sans-serif" font-size="17" font-weight="700" text-anchor="middle" fill="${T}">€</text>`),
  calendrier: p('chantier', 'Calendrier', 'calendrier*|planning*|date*|periode*|saison*|mois|semaine*|programmer',
    `<rect x="14" y="20" width="68" height="62" rx="6" fill="${BLANC}" ${S}/><path d="M14 20h68v16H14z" fill="${ROUGE}" ${S}/><path d="M30 12v14M66 12v14" ${S} stroke-width="4"/>${[0, 1, 2, 3].flatMap(c => [0, 1, 2].map(l => `<rect x="${22 + c * 15}" y="${42 + l * 12}" width="9" height="7" rx="1.5" fill="${c === 2 && l === 1 ? V : '#dfe4e8'}"/>`)).join('')}`),
  duree: p('chantier', 'Durée', 'temps|duree*|chronometre*|minute*|heure*|rapidite|cadence*|rendement*',
    `<circle cx="48" cy="52" r="30" fill="${BLANC}" ${S}/><path d="M42 14h12M48 14v8M72 26l6-6" ${S} stroke-width="4"/><path d="M48 52V34M48 52l12 8" ${S} stroke-width="4"/><path d="M48 22a30 30 0 0 1 30 30H48z" fill="${BLEUC}" opacity=".6"/><circle cx="48" cy="52" r="3.5" fill="${T}"/>`),
  jardin: p('chantier', 'Jardin', 'jardin*|espace vert*|espaces verts|amenagement*|amenager|paysage*',
    `<path d="M10 64h76v18H10z" fill="#8cc46a" ${S}/><path d="M14 64h68" ${S}/><path d="M40 82c4-8 12-14 20-18" fill="none" stroke="#e6d3ad" stroke-width="8" stroke-linecap="round"/><rect x="20" y="44" width="6" height="20" fill="${BOIS}" ${S}/><circle cx="23" cy="36" r="14" fill="${V}" ${S}/><path d="M50 64V40h28v24" fill="${BLANC}" ${S}/><path d="M46 42l18-14 18 14z" fill="${ROUGE}" ${S}/><rect x="60" y="50" width="8" height="14" fill="${BOISC}" ${SF}/>`),
  parc: p('chantier', 'Parc public', 'parc*|square*|jardin public|espace public|collectivite*|commune*|mairie*',
    `<path d="M10 72h76v10H10z" fill="#8cc46a" ${S}/>${[22, 74].map(x => `<rect x="${x - 3}" y="46" width="6" height="26" fill="${BOIS}" ${S}/><circle cx="${x}" cy="38" r="13" fill="${V}" ${S}/>`).join('')}<path d="M36 62h24v4H36zM38 66v6M58 66v6M36 56h24" fill="${BOISC}" ${S}/>`),
  ville: p('chantier', 'Ville', 'ville*|urbain*|cite*|quartier*|rue*|vegetalisation urbaine',
    `<path d="M12 82V40h20v42M32 82V22h24v60M56 82V48h28v34" fill="#c9d4de" ${S}/>${[[18, 50], [18, 62], [40, 32], [40, 46], [40, 60], [62, 58], [72, 58], [62, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="6" fill="${BLEUC}"/>`).join('')}<circle cx="78" cy="70" r="8" fill="${V}" ${S}/><path d="M78 78v4" ${S}/>`),
  allee: p('chantier', 'Allée, dallage', 'allee*|dallage*|dalle*|pave*|terrasse*|cheminement*|maconnerie*|revetement*',
    `<path d="M30 84l8-72h20l8 72z" fill="#d9cbb0" ${S}/><path d="M36 30h24M34 48h28M32 66h32M48 12v18M44 30v18M52 48v18M46 66v18" stroke="#a89474" stroke-width="2.5"/><path d="M12 84c0-20 4-40 12-60M84 84c0-20-4-40-12-60" fill="none" stroke="${V}" stroke-width="6" stroke-linecap="round"/>`),
  muret: p('chantier', 'Muret', 'mur|murs|muret*|bordure*|soutenement*|pierre seche',
    `${[0, 1, 2, 3].map(l => [0, 1, 2, 3].map(c => `<rect x="${(l % 2 ? 4 : 12) + c * 20}" y="${26 + l * 14}" width="18" height="12" rx="2" fill="${l % 2 ? '#c8916a' : '#b97e57'}" ${SF}/>`).join('')).join('')}<path d="M8 84h80" ${S}/>`),
  cloture: p('chantier', 'Clôture', 'cloture*|grillage*|portail*|barriere*|palissade*|limite* de propriete',
    `${[18, 38, 58, 78].map(x => `<path d="M${x - 6} 30l6-10 6 10v52h-12z" fill="${BOISC}" ${S}/>`).join('')}<path d="M8 42h80M8 66h80" stroke="${T}" stroke-width="8"/><path d="M8 42h80M8 66h80" stroke="${BOIS}" stroke-width="4"/>`),
  eclairage: p('chantier', 'Éclairage', 'eclairage*|lampadaire*|luminaire*|lumiere artificielle|reseau*|gaine*',
    `<path d="M44 84V24h8v60" fill="${GRIS}" ${S}/><path d="M48 24c0-10 10-12 20-10" fill="none" ${S} stroke-width="5"/><path d="M60 14h20l-4 8H64z" fill="${NOIR}" ${S}/><path d="M64 26l-6 12M72 26v14M80 26l6 12" stroke="${JAUNE}" stroke-width="4" stroke-linecap="round"/><path d="M34 84h28" ${S}/>`),
  bassin: p('chantier', 'Bassin', 'bassin*|mare*|point d eau|fontaine*|etang*|noue*|zone humide',
    `<path d="M10 56c0-12 18-18 38-18s38 6 38 18-18 22-38 22-38-10-38-22z" fill="${BLEU}" ${S}/><path d="M24 54c6-4 12-4 18 0M52 62c6-4 12-4 18 0" fill="none" stroke="${BLEUC}" stroke-width="3.5" stroke-linecap="round"/><path d="M76 44c0-12 2-22 6-28M70 46c-2-10-4-18-10-22" fill="none" stroke="${VF}" stroke-width="4" stroke-linecap="round"/><ellipse cx="82" cy="18" rx="3" ry="6" fill="${BOIS}"/>`),
};

export const DECHETS = {
  tri: p('dechet', 'Tri des déchets', 'tri|trie|tries|triee*|dechet*|dechetterie*|recycl*|filiere*|valoris*',
    `<path d="M14 34h30l-4 46H18z" fill="${V}" ${S}/><path d="M52 34h30l-4 46H56z" fill="${GRIS}" ${S}/><path d="M10 30h38M48 30h38" ${S}/><path d="M24 50c4-6 10-6 12 0-4 6-8 6-12 0z" fill="${VC}"/><path d="M62 46h12v8H62zM60 62h16" stroke="${BLANC}" stroke-width="3" fill="none"/><path d="M38 16c6-6 14-6 20 0" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/><path d="M54 10l4 6-6 3" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
  dechets_verts: p('dechet', 'Déchets verts', 'dechets verts|dechet vert|residu* de taille|tonte* de gazon|feuilles ramassees|vegetaux coupes',
    `<path d="M18 40h60l-6 42H24z" fill="${VIOLET}" ${S}/><path d="M14 34h68v8H14z" fill="#6a54a3" ${S}/>${[[30, 28, V], [44, 22, VF], [58, 26, V], [68, 30, C.ORANGE]].map(([x, y, c]) => `<path d="M${x} ${y + 8}c-6-10 0-18 6-20 4 6 2 14-6 20z" fill="${c}" ${SF}/>`).join('')}<path d="M30 52h36M32 64h32" stroke="#8f7cc4" stroke-width="3" stroke-linecap="round"/>`),
  poubelle: p('dechet', 'Poubelle', 'poubelle*|ordure*|deposer|jeter|sac poubelle|sacs',
    `<path d="M22 30h52l-6 52H28z" fill="${GRIS}" ${S}/><path d="M16 24h64v8H16z" fill="#5f6b75" ${S}/><path d="M40 18h16v6H40z" fill="#5f6b75" ${S}/><path d="M36 40v32M48 40v32M60 40v32" stroke="#a7b3bd" stroke-width="3.5" stroke-linecap="round"/>`),
  benne: p('dechet', 'Benne', 'benne*|conteneur a dechets|plateforme de dechets|evacuation des dechets',
    `<path d="M8 34h80l-10 40H18z" fill="${ORANGE}" ${S}/><path d="M16 46h64M20 60h56" stroke="#c86a22" stroke-width="3"/>${[[24, 28, V], [40, 24, C.VF], [58, 26, C.BOISC], [72, 28, V]].map(([x, y, c]) => `<circle cx="${x}" cy="${y + 4}" r="8" fill="${c}" ${SF}/>`).join('')}${C.NOIR ? `<circle cx="28" cy="78" r="5" fill="${NOIR}" ${SF}/><circle cx="68" cy="78" r="5" fill="${NOIR}" ${SF}/>` : ''}`),
};

export const REPERES = {
  oui: p('repere', 'Oui, à faire', 'oui|juste|correct*|bonne pratique|a faire|je fais',
    `<circle cx="48" cy="48" r="34" fill="${V}" ${S}/><path d="M30 50l12 12 24-26" fill="none" stroke="${BLANC}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`),
  non: p('repere', 'Non, à éviter', 'non|faux|erreur*|mauvaise pratique|a eviter|je ne fais pas',
    `<circle cx="48" cy="48" r="34" fill="${ROUGE}" ${S}/><path d="M34 34l28 28M62 34L34 62" stroke="${BLANC}" stroke-width="9" stroke-linecap="round"/>`),
  important: p('repere', 'Important', 'important*|essentiel*|retenir|a retenir|cle|cles|primordial*|indispensable*',
    `<circle cx="48" cy="48" r="34" fill="${ORANGE}" ${S}/><path d="M48 26v28" stroke="${BLANC}" stroke-width="9" stroke-linecap="round"/><circle cx="48" cy="68" r="5.5" fill="${BLANC}"/>`),
  regle: p('repere', 'Règle, loi', 'loi|lois|reglement*|regle*|norme*|decret*|arrete*|code du travail|legal*|legislation*',
    `<path d="M48 14v62M26 76h44" ${S} stroke-width="4"/><path d="M18 30h60" ${S} stroke-width="4"/><path d="M18 30L8 52h20zM78 30L68 52h20z" fill="${JAUNE}" ${S}/><path d="M8 52a10 6 0 0 0 20 0M68 52a10 6 0 0 0 20 0" fill="${JAUNE}" ${S}/><circle cx="48" cy="14" r="5" fill="${JAUNE}" ${S}/>`),
  environnement: p('repere', 'Environnement', 'environnement*|ecolog*|durable*|biodiversite|nature*|planete*|zero phyto|gestion differenciee',
    `<circle cx="48" cy="48" r="32" fill="${BLEU}" ${S}/><path d="M28 30c8 2 10 8 6 14s2 12 10 12c4 0 6 6 2 12M60 22c-2 8 4 12 10 10 6 4 4 12 0 16-6 2-8 8-4 14" fill="${V}" ${SF}/><path d="M58 70c8-14 22-18 30-16-2 14-14 22-30 16z" fill="${VC}" ${S}/>`),
};
