// Le bouton « Je n'ai pas compris la consigne » (proposition 7 : c'est le rôle de l'AESH le plus cité dans les GEVA-Sco,
// et les élèves osent rarement le dire). Chaque clic donne une aide de plus, de plus en plus concrète :
//   1. la consigne relue à voix haute et redite avec des mots simples (d'après son verbe : complétez, reliez, citez…) ;
//   2. la même chose, ÉTAPE PAR ÉTAPE (selon le type d'exercice) ;
//   3. un EXEMPLE sur un autre sujet (jamais la réponse : on ne fait pas le travail à la place de l'élève).
// Chaque demande est notée dans le journal (le professeur voit quelles consignes posent problème).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { lireTexte, voixDisponible } from './voix.js';

const sansAccents = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// 1. Le verbe de la consigne → une phrase simple.
const VERBES = [
  [/^(completez|complete|completer)\b.*schema|^legende/, 'Écris le nom de chaque partie montrée par un numéro ou une flèche.'],
  [/^(ouvrez|ouvre) la liste/, 'Il manque des mots. Clique sur la petite liste dans le trou, puis choisis le mot qui va dans la phrase.'],
  [/^(ecris|ecrivez) le mot (du cours )?qui manque/, 'Il manque des mots. Écris toi-même le mot qui manque dans chaque trou.'],
  [/^si elle dit la meme chose/, 'Pour chaque phrase, dis si elle est vraie ou fausse : vraie si c’est ce que dit le cours.'],
  [/^(completez|complete|completer)/,'Il manque des mots. Écris (ou choisis) le mot qui manque dans chaque trou.'],
  [/^(reliez|relie|associez|associe)/, 'Mets ensemble chaque élément avec celui qui va avec.'],
  [/^(classez|classe|rangez|range|triez|trie).*(ordre|etape)/, 'Mets les étapes dans l’ordre : de la première à la dernière.'],
  [/^(remettez|remets|ordonnez|ordonne)/, 'Mets les éléments dans l’ordre : du premier au dernier.'],
  [/^(classez|classe|rangez|range|triez|trie)/, 'Range chaque élément dans le bon groupe.'],
  [/^(cochez|coche|choisissez|choisis|entourez|entoure)/, 'Choisis la bonne réponse et clique dessus.'],
  [/^(definissez|definis|definir)/, 'Explique avec tes mots ce que veut dire ce mot, comme si tu l’expliquais à un client.'],
  [/^(citez|cite|nommez|nomme|donnez|donne|ecris|ecrivez)/, 'Donne le nom demandé. Une liste suffit, pas besoin de faire une phrase.'],
  [/^(expliquez|explique|justifiez|justifie)/, 'Dis POURQUOI ou COMMENT, en une ou deux phrases, avec un mot du cours.'],
  [/^(decrivez|decris)/, 'Dis ce que tu vois ou ce qui se passe, dans l’ordre.'],
  [/^(indiquez|indique|precisez|precise)/, 'Donne la réponse demandée, en quelques mots.'],
  [/^(calculez|calcule)/, 'Fais le calcul demandé, et écris le résultat avec son unité.'],
  [/^vrai ou faux|^(dites|dis)/, 'Pour chaque phrase, dis si elle est vraie ou fausse.'],
];
// 2. Les étapes selon le type d'exercice.
const ETAPES = {
  trous: ['Lis toute la phrase, sans t’arrêter au trou.', 'Cherche le mot qui manque grâce aux mots autour.', 'Écris-le (ou choisis-le) dans le trou.', 'Relis la phrase en entier : est-ce qu’elle veut dire quelque chose ?'],
  paires: ['Prends le premier élément à gauche.', 'Cherche à droite celui qui va avec.', 'Clique sur les deux.', 'Recommence avec l’élément suivant.'],
  qcm: ['Lis la question deux fois.', 'Lis TOUTES les réponses.', 'Écarte dans ta tête celles qui sont fausses.', 'Clique sur celle qui reste.'],
  ordre: ['Cherche l’étape qui vient en tout premier.', 'Puis celle qui vient juste après.', 'Range-les avec les flèches ou en les faisant glisser.', 'Relis dans l’ordre : est-ce logique sur un chantier ?'],
  groupes: ['Lis le nom de chaque groupe.', 'Prends un élément et demande-toi : dans quel groupe va-t-il ?', 'Place-le dans ce groupe.', 'Recommence avec le suivant.'],
  vraifaux: ['Lis la phrase en entier.', 'Demande-toi : est-ce que c’est ce que dit le cours ?', 'Attention aux petits mots : « toujours », « jamais », « ne… pas ».', 'Clique sur Vrai ou sur Faux.'],
  ouverte: ['Trouve le mot le plus important de la question.', 'Écris une première phrase avec ce mot.', 'Ajoute un exemple ou une raison (« parce que… »).', 'Relis : as-tu répondu à la question posée ?'],
  schema: ['Regarde un numéro sur l’image.', 'Regarde bien l’endroit qu’il montre.', 'Choisis le bon nom dans la liste.', 'Passe au numéro suivant.'],
  images: ['Regarde bien la première image.', 'Demande-toi : à quoi sert-il ? Comment s’appelle-t-il sur le chantier ?', 'Écris son nom sous l’image.', 'Passe à l’image suivante.'],
};
// 3. Un exemple, sur un autre sujet (pour ne pas donner la réponse).
const EXEMPLES = {
  trous: 'Exemple : « Pour arroser les plantes, j’utilise un ……… ». On lit la phrase, on cherche, on écrit : « arrosoir ».',
  paires: 'Exemple : « Brouette » va avec « Transporter la terre ». On relie les deux, puis on passe au suivant.',
  qcm: 'Exemple : « Avec quoi je coupe une petite branche ? » Une pelle ? Non. Un arrosoir ? Non. Un sécateur ? Oui : je clique sur « sécateur ».',
  ordre: 'Exemple pour planter : 1. creuser le trou, 2. mettre la plante, 3. reboucher, 4. arroser.',
  groupes: 'Exemple : la tondeuse va dans le groupe « Machines », la bêche dans le groupe « Outils à main ».',
  vraifaux: 'Exemple : « On tond toujours sous la pluie. » Le mot « toujours » met la puce à l’oreille : c’est FAUX.',
  ouverte: 'Exemple : « Pourquoi porte-t-on des gants ? » → « On porte des gants pour se protéger les mains des coupures et des épines. »',
  schema: 'Exemple : sur un dessin d’arbre, le numéro 1 montre le bas du tronc, sous la terre : ce sont les racines.',
  images: 'Exemple : sur l’image, je vois un outil avec deux lames qui se croisent et deux poignées : c’est un sécateur.',
};

export function aidesConsigne(consigne, type) {
  // Une consigne en plusieurs phrases (« Lis tout le texte. Pour chaque trou, choisis… ») : on cherche le verbe dans
  // chaque phrase, puis après « pour chaque … , » (09/12/2026).
  const morceaux = sansAccents(consigne).split(/[.!?]\s+|,\s+/).map(x => x.trim().replace(/^(dans|pour) chaque [^,]*,?\s*/, '')).filter(Boolean);
  const simple = morceaux.map(v => VERBES.find(([re]) => re.test(v))?.[1]).find(Boolean)
    ?? 'Lis la consigne mot à mot. Le premier mot dit ce que tu dois faire.';
  return [
    { titre: 'Je redis la consigne plus simplement', html: `<p>${simple}</p>` },
    { titre: 'Étape par étape', html: `<ol>${(ETAPES[type] ?? ETAPES.ouverte).map(e => `<li>${e}</li>`).join('')}</ol>` },
    { titre: 'Un exemple (sur un autre sujet)', html: `<p>${EXEMPLES[type] ?? EXEMPLES.ouverte}</p><p class="doux petit">Si ce n’est toujours pas clair, demande à ton professeur : c’est normal de demander.</p>` },
  ];
}

// Le bouton et sa zone d'aide, à poser juste sous la consigne. ex : l'exercice (pour son type et son identifiant).
export function boutonConsigne(consigne, ex = {}) {
  const aides = aidesConsigne(consigne, ex.type);
  let n = 0;
  const zone = h('div', { class: 'aide-consigne', role: 'status', 'aria-live': 'polite' });
  const bouton = h('button', { type: 'button', class: 'bouton-consigne', onclick: () => {
    const aide = aides[Math.min(n, aides.length - 1)];
    if (n === 0 && voixDisponible()) lireTexte(consigne);                  // d'abord : la consigne lue à voix haute
    D.noterAction({ type: 'aide-consigne', exercice: ex.id ?? null, niveau: n + 1 });
    vider(zone, h('div', { class: 'carte-aide-consigne' }, h('strong', {}, `💬 ${aide.titre}`), h('div', { html: aide.html }),
      voixDisponible() ? h('button', { type: 'button', class: 'lien petit', onclick: () => lireTexte(aide.html.replace(/<[^>]+>/g, ' ')) }, '🔊 Écouter') : null));
    n++;
    bouton.textContent = n < aides.length ? '🤔 Je n’ai toujours pas compris' : '🤔 Revoir l’exemple';
  } }, '🤔 Je n’ai pas compris la consigne');
  return h('div', { class: 'ligne-consigne-aide' }, bouton, zone);
}
