// COPIE de l'Atelier (app/shared/pictos/securite.js) par outils/copier-pictos.mjs : ne pas modifier ici.
// Idée 289 — Pictogrammes « maison » : SÉCURITÉ (famille jaune) — EPI et risques. Les EPI « obligatoires » suivent le
// code des panneaux de chantier (rond bleu = obligation, triangle jaune = danger, rond rouge barré = interdiction).
import { C, S, SF, T, p } from './commun.js';
const { V, BOIS, ACIER, ACIERF, ROUGE, ORANGE, JAUNE, NOIR, GRIS, BLANC, BLEU, BLEUC, PEAU } = C;

export const SECURITE = {
  gants: p('securite', 'Gants', 'gant*|gants de protection|mains protegees',
    `<path d="M30 84V48c0-4 6-4 6 0V30c0-4 6-4 6 0v-6c0-4 6-4 6 0v6c0-4 6-4 6 0v26l6-6c3-3 8 1 5 4L56 74v10z" fill="${JAUNE}" ${S}/><path d="M30 76h26" stroke="${ORANGE}" stroke-width="6"/>`),
  lunettes: p('securite', 'Lunettes de protection', 'lunette*|protection des yeux|projection*|yeux',
    `<path d="M10 42h76" ${S}/><path d="M14 40h30v12c0 8-6 12-15 12S14 60 14 52zM52 40h30v12c0 8-6 12-15 12s-15-4-15-12z" fill="${BLEUC}" ${S}/><path d="M22 46l8 8M60 46l8 8" stroke="${BLANC}" stroke-width="3" stroke-linecap="round"/>`),
  visiere: p('securite', 'Visière', 'visiere*|ecran facial|protection du visage',
    `<path d="M20 40c0-16 12-26 28-26s28 10 28 26" fill="${ORANGE}" ${S}/><path d="M16 40h64" ${S} stroke-width="5"/><path d="M20 42h56l-4 34H24z" fill="${BLEUC}" fill-opacity=".7" ${S}/><path d="M28 50v18M36 50v18M44 50v18M52 50v18M60 50v18M68 50v18" stroke="#6b8fa8" stroke-width="1.5"/>`),
  casque_antibruit: p('securite', 'Casque antibruit', 'antibruit|anti-bruit|bruit*|bouchon* d oreille*|audition|protection auditive|decibel*',
    `<path d="M20 56c0-22 12-38 28-38s28 16 28 38" fill="none" stroke="${T}" stroke-width="9"/><path d="M20 56c0-22 12-38 28-38s28 16 28 38" fill="none" stroke="${ORANGE}" stroke-width="4"/><rect x="10" y="48" width="18" height="28" rx="8" fill="${ROUGE}" ${S}/><rect x="68" y="48" width="18" height="28" rx="8" fill="${ROUGE}" ${S}/>`),
  casque: p('securite', 'Casque', 'casque*|casque de chantier|tete|chute d objet*',
    `<path d="M18 60c0-22 12-38 30-38s30 16 30 38z" fill="${JAUNE}" ${S}/><path d="M12 60h72v8H12z" fill="${JAUNE}" ${S}/><path d="M48 22v20M38 26l4 16M58 26l-4 16" stroke="#d99a00" stroke-width="3.5" stroke-linecap="round"/>`),
  chaussures: p('securite', 'Chaussures de sécurité', 'chaussure*|botte*|coque|pieds|chaussures de securite',
    `<path d="M14 72V40h22v16l28 4c12 2 18 6 18 12v6H14z" fill="#6b4a2e" ${S}/><path d="M14 72h68v8H14z" fill="${NOIR}" ${S}/><path d="M56 60c10 0 16 4 18 10H56z" fill="${JAUNE}" ${S}/><path d="M24 46h10M24 52h10" stroke="${JAUNE}" stroke-width="3"/>`),
  gilet: p('securite', 'Gilet haute visibilité', 'gilet*|haute visibilite|fluo*|visible|epi|se protege*|equipement* de protection*|tenue',
    `<path d="M30 14l8 10h20l8-10 14 10-6 22v38H22V46l-6-22z" fill="${ORANGE}" ${S}/><path d="M38 24l10 22 10-22" fill="none" ${S}/><path d="M22 58h52M22 70h52" stroke="#e8eef2" stroke-width="5"/>`),
  masque: p('securite', 'Masque', 'masque*|poussiere*|respirat*|ffp*|inhal*|vapeur*',
    `<path d="M18 36c10-6 50-6 60 0v20c0 14-14 22-30 22S18 70 18 56z" fill="${BLANC}" ${S}/><path d="M18 40L6 34M78 40l12-6M18 54L6 60M78 54l12 6" ${S}/><path d="M30 46h36M30 56h36" stroke="${GRIS}" stroke-width="3" stroke-linecap="round"/>`),
  trousse: p('securite', 'Premiers secours', 'secours|secouris*|premiers secours|trousse*|pharmacie|bless*|plaie*|coupure*|sst',
    `<rect x="14" y="30" width="68" height="48" rx="8" fill="${BLANC}" ${S}/><path d="M36 30v-8h24v8" fill="none" ${S}/><path d="M42 40h12v10h10v12H54v10H42V62H32V50h10z" fill="${V}" ${S}/>`),
  posture: p('securite', 'Bonne posture', 'posture*|dos droit|prap|gestes et postures|porter une charge|plier les jambes|accroupi*|ergonom*',
    `<circle cx="34" cy="18" r="8" fill="${PEAU}" ${S}/><path d="M34 28l4 26" stroke="${T}" stroke-width="12" stroke-linecap="round"/><path d="M34 28l4 26" stroke="${BLEU}" stroke-width="7" stroke-linecap="round"/><path d="M38 54l18 4-2 22" fill="none" stroke="${T}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 54l18 4-2 22" fill="none" stroke="#2f5f8a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 34l16 16" stroke="${T}" stroke-width="6" stroke-linecap="round"/><rect x="50" y="46" width="28" height="22" rx="3" fill="${C.BOISC}" ${S}/><path d="M50 82h30" ${S}/><path d="M20 24v32" stroke="${V}" stroke-width="4" stroke-dasharray="5 4" stroke-linecap="round"/><circle cx="78" cy="22" r="11" fill="${V}" ${S}/><path d="M72 22l4 4 8-8" fill="none" stroke="${BLANC}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`),
  obligatoire: p('securite', 'Port obligatoire', 'obligatoire*|obligation*|imperativement|port obligatoire',
    `<circle cx="48" cy="48" r="34" fill="${BLEU}" ${S}/><path d="M32 66V44c0-3 5-3 5 0V30c0-3 5-3 5 0v-4c0-3 5-3 5 0v4c0-3 5-3 5 0v20l5-5c3-3 7 1 4 4L52 66z" fill="${BLANC}" ${SF}/>`),
  danger: p('securite', 'Danger', 'danger*|dangereu*|risque*|attention|prudence|vigilan*|accident*',
    `<path d="M48 12L86 80H10z" fill="${JAUNE}" ${S} stroke-width="4"/><path d="M48 36v22" ${S} stroke-width="7"/><circle cx="48" cy="68" r="4.5" fill="${T}"/>`),
  interdit: p('securite', 'Interdit', 'interdit*|interdiction*|defendu|pas le droit',
    `<circle cx="48" cy="48" r="32" fill="${BLANC}" stroke="${ROUGE}" stroke-width="9"/><path d="M26 26l44 44" stroke="${ROUGE}" stroke-width="9"/><circle cx="48" cy="48" r="36.5" fill="none" ${SF}/>`),
  feu: p('securite', 'Feu', 'feu|feux|bruler|brule*|brulage|incendie*|flamme*|combustion',
    `<path d="M48 10c4 14 22 22 22 42a22 22 0 0 1-44 0c0-12 8-18 10-28 4 6 6 10 6 16 4-8 8-18 6-30z" fill="${ORANGE}" ${S}/><path d="M48 50c2 6 10 8 10 16a10 10 0 0 1-20 0c0-6 6-8 10-16z" fill="${JAUNE}" ${S}/>`),
  toxique: p('securite', 'Produit toxique', 'toxique*|poison*|phytosanitaire*|pesticide*|herbicide*|chimique*|produit phyto*|produits phyto*|phyto*|loi labbe',
    `<path d="M48 8l38 40-38 40-38-40z" fill="${BLANC}" stroke="${ROUGE}" stroke-width="6" stroke-linejoin="round"/><circle cx="48" cy="40" r="12" fill="${NOIR}"/><path d="M42 50h12v6H42z" fill="${NOIR}"/><circle cx="43" cy="40" r="3.5" fill="${BLANC}"/><circle cx="53" cy="40" r="3.5" fill="${BLANC}"/><path d="M30 60l36 10M66 60L30 70" stroke="${NOIR}" stroke-width="5" stroke-linecap="round"/>`),
  coupure: p('securite', 'Risque de coupure', 'coupant*|tranchant*|lame*|risque de coupure|affut*|aiguis*',
    `<path d="M48 12L86 80H10z" fill="${JAUNE}" ${S} stroke-width="4"/><path d="M34 66l24-24 6 6-24 24z" fill="${ACIER}" ${S}/><path d="M30 70l8-8" stroke="${NOIR}" stroke-width="6" stroke-linecap="round"/><path d="M60 60l8 8" stroke="${ROUGE}" stroke-width="4" stroke-linecap="round"/>`),
  electricite: p('securite', 'Danger électrique', 'electrocut*|cable* electrique*|ligne electrique|haute tension',
    `<path d="M48 12L86 80H10z" fill="${JAUNE}" ${S} stroke-width="4"/><path d="M52 32L38 56h10l-4 16 14-24H48z" fill="${NOIR}" ${S}/>`),
};
