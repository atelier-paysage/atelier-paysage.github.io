// COPIE de l'Atelier (app/shared/pictos/gestes.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 — Pictogrammes « maison » : GESTES DU MÉTIER (famille orange). Une flèche orange montre toujours le mouvement.
import { C, S, SF, T, p, sousSol, pousse, fleche, manche } from './commun.js';
import { OUTILS } from './outils.js';
const { V, VF, VC, BOIS, BOISC, TERRE, TERREC, TERREF, ACIER, ACIERF, ROUGE, ORANGE, JAUNE, BLEU, BLEUC, PEAU, BLANC, NOIR, GRIS } = C;

export const GESTES = {
  planter: p('geste', 'Planter', 'planter|plantation*|mise en place|mettre en terre',
    `${sousSol(62, 20)}<path d="M32 62a16 12 0 0 0 32 0z" fill="${TERREF}" ${S}/>${pousse(48, 50, 22)}<rect x="40" y="46" width="16" height="10" rx="4" fill="${TERREC}" ${S}/>${fleche(76, 18, 76, 42)}`),
  semer: p('geste', 'Semer', 'semer|semis a la volee|ensemencer|regarnir',
    `${sousSol(66, 16)}<g transform="rotate(35 30 30)"><rect x="16" y="14" width="28" height="34" rx="3" fill="${C.CREME}" ${S}/><path d="M16 22h28" ${SF}/><path d="M24 32c4-6 8-6 12 0-4 6-8 6-12 0z" fill="${V}" ${SF}/></g>${[[40, 44], [48, 52], [56, 46], [62, 56]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="2.5" fill="${BOISC}" ${SF} stroke-width="1.5"/>`).join('')}${fleche(66, 30, 74, 56)}`),
  desherber: p('geste', 'Désherber', 'desherb*|arracher|arrachage|arrache*|enlever les adventices',
    `${sousSol(70, 12)}<path d="M44 70a8 4 0 0 0 16 0" fill="${TERREF}" ${S}/>${pousse(52, 46, 22)}<path d="M52 46v12M52 52l-7 7M52 54l7 7M52 58l-3 6" stroke="${BOIS}" stroke-width="3.5" stroke-linecap="round"/>${fleche(22, 58, 22, 28)}`),
  tailler: p('geste', 'Tailler', 'taill*|elaguer|elagage|couper|coupe*|rabattre|rabattage|recep*|pincer|pincement',
    `<path d="M14 84C26 62 40 44 62 22" fill="none" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M14 84C26 62 40 44 62 22" fill="none" stroke="${BOIS}" stroke-width="5" stroke-linecap="round"/><path d="M62 22c4-10 16-12 20-6-6 8-14 10-20 6z" fill="${V}" ${S}/><path d="M40 34l16 16" stroke="${ROUGE}" stroke-width="3" stroke-dasharray="4 3"/><g transform="translate(40 30) scale(.62) rotate(35 48 48)">${OUTILS.secateur.corps}</g>`),
  coupe_biais: p('geste', 'Coupe en biais', 'biais|en biseau|au-dessus d un bourgeon|coupe franche',
    `<path d="M40 86V30l16-8v64z" fill="${BOISC}" ${S}/><path d="M40 30l16-8" stroke="${ROUGE}" stroke-width="4" stroke-linecap="round"/><path d="M56 46c6-4 12-4 14 0-4 4-10 4-14 0z" fill="${BOIS}" ${S}/><circle cx="62" cy="46" r="11" fill="none" stroke="${V}" stroke-width="3" stroke-dasharray="4 3"/><path d="M30 34l34-16" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="4 4"/>`),
  tondre: p('geste', 'Tondre', 'tondre la pelouse|hauteur de coupe|passage de tondeuse',
    `${[12, 22, 32].map(x => `<path d="M${x} 80c-2-12 0-22 4-28 0 10 2 20 2 28z" fill="${VF}" ${SF}/>`).join('')}${[50, 60, 70, 80].map(x => `<path d="M${x} 80c-1-6 0-10 2-12 0 4 1 8 1 12z" fill="${V}" ${SF}/>`).join('')}<path d="M10 80h76" ${S}/><path d="M42 48v32" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="4 3"/>${fleche(44, 30, 76, 30)}`),
  arroser: p('geste', 'Arroser au pied', 'arroser au pied|arrosage au pied|cuvette*|plombage|plomber',
    `${sousSol(70, 12)}<path d="M30 70a18 6 0 0 0 36 0" fill="${BLEU}" ${S}/>${pousse(48, 66, 22)}<path d="M66 18h16l-6 14H60z" fill="${BLEU}" ${S}/><path d="M64 36l-4 8M70 38l-3 8M76 36l-3 8" stroke="${BLEU}" stroke-width="3.5" stroke-linecap="round"/>`),
  pailler: p('geste', 'Pailler', 'pailler|mettre du paillage|etaler',
    `${sousSol(72, 10)}${[[20, 66, 15], [34, 64, -10], [62, 64, 20], [76, 66, -15]].map(([x, y, r]) => `<rect x="${x - 6}" y="${y - 3}" width="12" height="6" rx="2" transform="rotate(${r} ${x} ${y})" fill="${BOISC}" ${SF}/>`).join('')}${pousse(48, 62, 20)}${fleche(28, 22, 36, 48)}${fleche(70, 22, 62, 48)}`),
  tuteurer: p('geste', 'Tuteurer', 'tuteur*|haubanage*|hauban*|attache*|maintenir',
    `${sousSol(72, 10)}<path d="M30 14v58" stroke="${T}" stroke-width="9" stroke-linecap="round"/><path d="M30 14v58" stroke="${BOISC}" stroke-width="4.5" stroke-linecap="round"/><path d="M52 72V24" stroke="${T}" stroke-width="8" stroke-linecap="round"/><path d="M52 72V24" stroke="${BOIS}" stroke-width="4" stroke-linecap="round"/><path d="M52 26c6-10 20-10 24-4-6 8-18 10-24 4z" fill="${V}" ${S}/><path d="M28 40c8-4 18-4 26 0M28 56c8-4 18-4 26 0" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/>`),
  creuser: p('geste', 'Creuser', 'creus*|trou de plantation|fosse*|fouille*|decaiss*',
    `<path d="M10 54h22c2 16 30 16 32 0h22v28H10z" fill="${TERRE}" ${S}/><path d="M32 54c2 16 30 16 32 0" fill="${TERREF}" ${S}/>${manche(66, 12, 54, 40)}<path d="M46 38l12 4-2 10c-2 4-8 4-10 0z" fill="${ACIER}" ${S}/>${fleche(82, 18, 76, 34)}`),
  ramasser: p('geste', 'Ramasser', 'ramass*|nettoy*|nettoyage|propre*|proprete|evacuer les dechets',
    `${sousSol(76, 6)}${manche(60, 12, 46, 64)}<rect x="26" y="62" width="38" height="8" rx="3" fill="${ACIERF}" ${S}/>${[30, 38, 46, 54, 60].map(x => `<path d="M${x} 70v6" ${SF}/>`).join('')}${[[18, 70, ORANGE], [70, 72, '#c9762e'], [78, 66, ORANGE]].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" fill="${c}" ${SF}/>`).join('')}${fleche(84, 50, 70, 50)}`),
  trier: p('geste', 'Trier', 'trier|trient|separer',
    `<path d="M14 46h28l-4 36H18zM54 46h28l-4 36H58z" fill="${V}" ${S}/><path d="M54 46h28l-4 36H58z" fill="${GRIS}" ${S}/><path d="M10 42h36M50 42h36" ${S}/>${fleche(48, 12, 30, 34, ORANGE)}${fleche(48, 12, 66, 34, ORANGE)}<circle cx="48" cy="12" r="5" fill="${ORANGE}" ${S}/>`),
  observer: p('geste', 'Observer', 'observ*|regard*|reperer|inspect*|diagnostic*|examiner',
    `<path d="M10 48c10-16 22-24 38-24s28 8 38 24c-10 16-22 24-38 24S20 64 10 48z" fill="${BLANC}" ${S}/><circle cx="48" cy="48" r="14" fill="#5a8f3e" ${S}/><circle cx="48" cy="48" r="6" fill="${T}"/><circle cx="52" cy="44" r="3" fill="${BLANC}"/>`),
  identifier: p('geste', 'Identifier', 'identif*|reconnaitre|reconnaissance|determiner|nommer|loupe',
    `<circle cx="40" cy="40" r="22" fill="${BLEUC}" fill-opacity=".5" ${S} stroke-width="5"/><path d="M56 56l22 22" stroke="${T}" stroke-width="12" stroke-linecap="round"/><path d="M58 58l18 18" stroke="${BOISC}" stroke-width="6" stroke-linecap="round"/><path d="M40 52V34M40 40c-6-6-12-4-14 0 4 4 10 4 14 0zM40 38c4-6 10-6 12-2-4 4-8 4-12 2z" fill="${V}" ${SF}/>`),
  porter: p('geste', 'Porter une charge', 'charge lourde|charges lourdes|soulever|manutention*|lourd*|poids',
    `<rect x="26" y="40" width="44" height="34" rx="4" fill="${BOISC}" ${S}/><path d="M26 54h44M48 40v34" stroke="${BOIS}" stroke-width="3"/><text x="48" y="34" font-family="Segoe UI, sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="${T}">25 kg</text>${fleche(16, 80, 16, 48)}${fleche(80, 80, 80, 48)}`),
  lire: p('geste', 'Lire', 'lire|lecture|lis |documentation|notice*|fiche technique',
    `<path d="M48 26c-10-8-24-10-36-6v54c12-4 26-2 36 6 10-8 24-10 36-6V20c-12-4-26-2-36 6z" fill="${BLANC}" ${S}/><path d="M48 26v54" ${S}/><path d="M20 34h20M20 44h20M20 54h16M56 34h20M56 44h20M56 54h16" stroke="${GRIS}" stroke-width="3" stroke-linecap="round"/>`),
  ecrire: p('geste', 'Écrire', 'ecri*|noter|prendre des notes|remplir|rediger|completer',
    `<path d="M16 14h46v68H16z" fill="${BLANC}" ${S}/><path d="M24 28h30M24 38h30M24 48h20" stroke="${GRIS}" stroke-width="3" stroke-linecap="round"/><path d="M74 26l8 8-30 30-11 3 3-11z" fill="${JAUNE}" ${S}/><path d="M68 32l8 8" ${S}/>`),
  reflechir: p('geste', 'Réfléchir', 'reflechi*|pens*|comprendre|raisonn*|question*|pourquoi',
    `<circle cx="40" cy="52" r="24" fill="${PEAU}" ${S}/><path d="M28 44c4-2 8-2 10 0M44 44c4-2 8-2 10 0" ${SF}/><path d="M34 62c4 2 8 2 12 0" ${SF}/><circle cx="68" cy="24" r="14" fill="${BLANC}" ${S}/><text x="68" y="30" font-family="Segoe UI, sans-serif" font-size="18" font-weight="700" text-anchor="middle" fill="${ORANGE}">?</text><circle cx="56" cy="40" r="3" fill="${BLANC}" ${SF}/>`),
};
