// « 🤔 Je ne comprends pas la question » — demande d'Anthony du 09/12/2026 : si une question est mal comprise, une
// reformulation PERTINENTE, adaptée à ce que l'élève a demandé (sa version du cours : Standard, Complété, Simplifié ou
// Imagé, ou le bouton « Plus simple » / « Avec des images »), mais qui garde LE MÊME CŒUR DE CIBLE : les mots du métier
// et ce qu'on attend restent les mêmes ; la reformulation ne donne jamais la réponse.
// Le professeur peut écrire sa propre reformulation dans l'exercice (champ « reformulation » d'une question : un texte,
// ou { standard, simplifie, image }) : elle passe avant la reformulation automatique.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { lireTexte, voixDisponible } from '../cours/voix.js';
import { lireReglages } from '../reglages-eleve.js';

// Mots et tournures difficiles → mots simples (Simplifié et Imagé). Jamais un mot du métier.
const PLUS_SIMPLE = [
  [/\s*\bconsistent à\b/gi, ', c’est'], [/\s*\bconsiste à\b/gi, ', c’est'], [/\s*\bconsiste en\b/gi, ', c’est'],
  [/\bpermettent de\b/gi, 'servent à'], [/\bpermet de\b/gi, 'sert à'], [/\bpermettra de\b/gi, 'servira à'],
  [/\bafin de\b/gi, 'pour'], [/\bafin que\b/gi, 'pour que'], [/\bdésignent\b/gi, 'veulent dire'], [/\bdésigne\b/gi, 'veut dire'],
  [/\beffectuer\b/gi, 'faire'], [/\bréaliser\b/gi, 'faire'], [/\bprocéder à\b/gi, 'faire'], [/\bnécessitent\b/gi, 'demandent'],
  [/\bnécessite\b/gi, 'demande'], [/\bl[’']ensemble des\b/gi, 'tous les'], [/\bl[’']ensemble de\b/gi, 'tout'],
  [/\bnotamment\b/gi, 'surtout'], [/\blorsqu[’']/gi, 'quand '], [/\blorsque\b/gi, 'quand'], [/\blors de\b/gi, 'pendant'],
  [/\ben raison de\b/gi, 'à cause de'], [/\bparticulièrement\b/gi, 'très'], [/\bil est (très )?important de\b/gi, 'il faut'],
  [/\bil est nécessaire de\b/gi, 'il faut'], [/\bon privilégiera\b/gi, 'on choisira'], [/\bprivilégier\b/gi, 'choisir'],
  [/\bfavoriser\b/gi, 'aider'], [/\bs[’']assurer que\b/gi, 'vérifier que'], [/\bconcerne\b/gi, 'parle de'],
  [/^(de plus|ainsi|donc|par ailleurs|cependant|toutefois|en effet|notamment)\s*,\s*/i, ''], [/\bselon certaines études\b/gi, ''],
];
// « \b » ne connaît pas les lettres accentuées (« consiste à ») : les bords de mots sont vérifiés avec \p{L}.
const BORDS = PLUS_SIMPLE.map(([re, par]) => [new RegExp(re.source.replace(/^\\b/, '(?<![\\p{L}])').replace(/\\b$/, '(?![\\p{L}])'), `${re.flags.replace('u', '')}u`), par]);
// Le sujet inversé (« sont-elles utiles ») est remis à l'endroit (« sont utiles »), sauf « -t-on » (traité à part).
const sansInversion = t => t.replace(/-(t-)?(il|elle|ils|elles)(?![\p{L}])/gu, '');
const simplifier = t => sansInversion(BORDS.reduce((s, [re, par]) => s.replace(re, par), String(t ?? ''))).replace(/\s+([,.?!])/g, '$1').replace(/\s{2,}/g, ' ').trim();
const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);

// Le morceau de phrase qui compte : celui qui contient le trou (on coupe aux virgules, points-virgules, parenthèses),
// s'il garde au moins 4 mots ; sinon la phrase entière.
function morceauUtile(phrase) {
  const t = String(phrase).replace(/\s*\([^)]*\)\s*/g, ' ');
  const morceaux = t.split(/\s*[,;:]\s+/);
  const avecTrou = morceaux.find(m => m.includes('_____'));
  return (avecTrou && avecTrou.split(' ').length >= 4 ? avecTrou : t).replace(/[.\s]+$/, '').trim();
}

// Pictogrammes (émojis de Windows, rien à télécharger) selon le mot interrogatif.
const PICTOS = [[/^pourquoi/i, '🤔'], [/^comment/i, '🛠️'], [/^(où|ou)\b/i, '📍'], [/^quand/i, '🕒'], [/^combien/i, '🔢'], [/^(à|a) quoi sert/i, '🧰'], [/^(qu|quel|quoi)/i, '🔎']];
const picto = q => PICTOS.find(([re]) => re.test(q))?.[1] ?? '❓';

// Une question avec un point d'interrogation → la même demande, dite autrement.
function autrement(question, niveau) {
  const q = String(question).trim().replace(/\s*\?$/, '');
  const court = niveau === 'standard' || niveau === 'complete' ? q : simplifier(q);
  let m;
  if ((m = court.match(/^quel(?:le)?s? (?:est|sont) (.+)$/i))) return `On cherche ${m[1]}. Qu’est-ce que c’est ?`;
  if ((m = court.match(/^(quel|quelle|quels|quelles) ([\p{L}-]+) (.+)$/iu))) {
    const quel = m[1].toLowerCase(), nom = m[2].toLowerCase(), reste = m[3];
    const pronom = { quel: 'celui', quelle: 'celle', quels: 'ceux', quelles: 'celles' }[quel];
    // « Quel outil utilise-t-on pour… » (sujet inversé) : on ne peut pas dire « celui qui utilise-t-on ».
    const inverse = reste.match(/^(\S+?)-(?:t-)?on(?![\p{L}])\s*(.*)$/u);
    if (inverse) {
      const art = { quel: 'le', quelle: 'la', quels: 'les', quelles: 'les' }[quel];
      const article = art === 'les' ? 'les ' : (/^[aeiouyhàâéèêîôû]/i.test(nom) ? 'l’' : `${art} `);
      return `Tu dois trouver ${article}${nom} qu’on ${inverse[1]}${inverse[2] ? ` ${inverse[2]}` : ''}.`;
    }
    if (/^\S+-(t-)?(il|elle|ils|elles)(?![\p{L}])/iu.test(reste)) return `Tu dois trouver de ${quel} ${nom} on parle. ${majuscule(sansInversion(court))} ?`;
    return niveau === 'standard' || niveau === 'complete'
      ? `Tu dois trouver de ${quel} ${nom} on parle : ${pronom} qui ${reste}.`
      : `${majuscule(quel)} ${nom} ? ${majuscule(pronom)} qui ${reste}.`;
  }
  if ((m = court.match(/^(?:à|a) quoi sert (.+)$/i))) return `${majuscule(m[1])} : quel travail fait-on avec ? Dis à quoi on l’utilise.`;
  if ((m = court.match(/^pourquoi (.+)$/i))) return `Donne la raison. Pourquoi ${m[1]} ? Commence ta réponse par « parce que ».`;
  if ((m = court.match(/^comment (.+)$/i))) return `Explique comment on fait : ${m[1]}. Dis les étapes dans l’ordre.`;
  if ((m = court.match(/^(?:où|ou) (.+)$/i))) return `À quel endroit ${m[1]} ? Donne le lieu.`;
  if ((m = court.match(/^quand (.+)$/i))) return `À quel moment ${m[1]} ? Donne le moment (saison, mois, étape).`;
  if ((m = court.match(/^combien (.+)$/i))) return `Donne un nombre : combien ${m[1]} ?`;
  return `On te demande : ${court}.`;
}

// La reformulation, selon la forme de la question, son type et l'adaptation de l'élève.
// genre : 'trou' (phrase avec _____), 'affirmation' (vrai ou faux), 'question' (QCM ou question ouverte).
export function reformuler(texte, genre, niveau = 'standard') {
  const t = String(texte ?? '').replace(/\s+/g, ' ').trim();
  const simple = niveau === 'simplifie' || niveau === 'image';
  if (genre === 'trou' || t.includes('_____')) {
    const morceau = simple ? majuscule(simplifier(morceauUtile(t))) : t;
    if (niveau === 'image') return `🔎 « ${morceau} »\n👉 1 mot manque à la place du trait.\n✅ Choisis-le.`;
    if (simple) return `Quel mot manque ? « ${morceau} »`;
    return `Un mot a été enlevé de cette phrase du cours. Quel est ce mot ? « ${t} »${niveau === 'complete' ? '\nAide : relis la partie du cours, ce mot y est écrit en gras.' : ''}`;
  }
  if (genre === 'affirmation') {
    const phrase = simple ? majuscule(simplifier(t)) : t;
    if (niveau === 'image') return `📖 « ${phrase} »\n👉 Le cours dit-il cela ?\n✅ Oui : Vrai.   ❌ Non : Faux.`;
    if (simple) return `Le cours dit-il cela ? « ${phrase} »`;
    return `Est-ce que le cours dit exactement cela ? « ${t} »\nSi un seul mot est faux, toute la phrase est fausse.`;
  }
  const dit = autrement(t, niveau);
  if (niveau === 'image') return `${picto(t)} ${dit}`;
  return dit;
}

// Le niveau choisi par l'élève (le même que pour lire le cours).
export function niveauDeLEleve() {
  try { return lireReglages(D.codeConnecte()).niveau || 'standard'; } catch { return 'standard'; }
}
const AUTRES = [{ id: 'standard', nom: '📖 Normal' }, { id: 'simplifie', nom: '✂️ Plus simple' }, { id: 'image', nom: '🖼️ Avec des images' }];

// Le petit bouton sous une question. donnee : { reformulation? } (celle du professeur, si elle existe).
export function boutonQuestion(texte, genre, donnee = {}, exerciceId = null) {
  const zone = h('div', { class: 'aide-question', role: 'status', 'aria-live': 'polite' });
  const montrer = niveau => {
    const prof = donnee?.reformulation;
    const ecrite = typeof prof === 'string' ? prof : (prof?.[niveau] ?? prof?.[niveau === 'image' ? 'simplifie' : 'standard']);
    const texteAide = ecrite || reformuler(texte, genre, niveau);
    D.noterAction({ type: 'aide-question', exercice: exerciceId, niveau });
    vider(zone, h('div', { class: ['carte-aide-question', niveau === 'image' && 'aide-imagee'] },
      h('strong', {}, '💬 La question, dite autrement'),
      texteAide.split('\n').map(l => h('p', {}, l)),
      h('div', { class: 'boutons-aide-question' },
        voixDisponible() ? h('button', { type: 'button', class: 'lien petit', onclick: () => lireTexte(texteAide.replace(/[«»]/g, '')) }, '🔊 Écouter') : null,
        AUTRES.filter(a => a.id !== niveau && !(a.id === 'standard' && niveau === 'complete')).map(a => h('button', { type: 'button', class: 'lien petit', onclick: () => montrer(a.id) }, a.nom)))));
  };
  const bouton = h('button', { type: 'button', class: 'bouton-question lien petit', onclick: () => {
    if (zone.childElementCount) { vider(zone); return; }
    montrer(niveauDeLEleve());
  } }, '🤔 Je ne comprends pas la question');
  return h('div', { class: 'ligne-aide-question' }, bouton, zone);
}
