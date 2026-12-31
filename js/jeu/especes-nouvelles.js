// Les 20 végétaux ajoutés à la pépinière (idée 320, demande d'Anthony, 31/12/2026) : noms, prix, déblocage, petites phrases.
// Leurs dessins sont dans nouveaux-plats.js. Ajoutés à ESPECES par regles.js.
const v = (famille, nom, latin, couleur, prix, debloque, phrase, plus = {}) => ({ nom, latin, famille, categorie: famille === 'haies' ? 'arbustes' : famille, forme: famille === 'haies' ? 'haie' : 'plat', couleur, prix, debloque, phrase, ...plus });
export const NOUVEAUX = {
  peuplier: v('arbres', 'Peuplier d\'Italie', 'Populus nigra ‘Italica’', '#6fa03c', 16, 10, 'Haut et étroit, il borde les routes et les rivières.'),
  platane: v('arbres', 'Platane', 'Platanus × hispanica', '#5f9640', 20, 20, 'Son écorce se détache par plaques, comme un camouflage.'),
  marronnier: v('arbres', 'Marronnier', 'Aesculus hippocastanum', '#3f7d35', 26, 35, 'Ses fleurs blanches se dressent comme des bougies.'),
  cedre: v('arbres', 'Cèdre bleu de l\'Atlas', 'Cedrus atlantica ‘Glauca’', '#5f8f98', 44, 140, 'Un grand conifère bleuté, aux branches en plateaux.', { feuillage: 'conifere' }),
  palmier: v('arbres', 'Palmier de Chine', 'Trachycarpus fortunei', '#4f8a3a', 46, 160, 'Un palmier qui résiste au froid.', { feuillage: 'conifere' }),      // comme un conifère : on ne taille pas ses branches à la plantation
  spiree: v('arbustes', 'Spirée de Van Houtte', 'Spiraea × vanhouttei', '#5f9440', 8, 15, 'Des branches qui retombent, couvertes de fleurs blanches.', { fleurs: '#ffffff' }),
  houx: v('arbustes', 'Houx', 'Ilex aquifolium', '#2c6238', 10, 25, 'Feuilles piquantes et boules rouges en hiver.', { fleurs: '#d92f2f' }),
  cornouiller: v('arbustes', 'Cornouiller à bois rouge', 'Cornus alba ‘Sibirica’', '#86ad58', 11, 40, 'L\'hiver, ses branches rouge vif décorent le jardin.'),
  althea: v('arbustes', 'Althéa', 'Hibiscus syriacus', '#4f8a44', 13, 70, 'De grandes fleurs mauves tout l\'été.', { fleurs: '#c08ae0' }),
  perruque: v('arbustes', 'Arbre à perruque', 'Cotinus coggygria', '#6d2f48', 15, 95, 'Des nuages roses au-dessus d\'un feuillage pourpre.'),
  haie_laurier: v('haies', 'Haie de laurier-palme', 'Prunus laurocerasus', '#3f8a3f', 9, 15, 'Grandes feuilles brillantes, vertes toute l\'année.'),
  haie_photinia: v('haies', 'Haie de photinia', 'Photinia × fraseri', '#4c7d3c', 11, 45, 'Les jeunes pousses rouges reviennent après chaque taille.'),
  haie_hetre: v('haies', 'Haie de hêtre pourpre', 'Fagus sylvatica Atropurpurea', '#7a3344', 12, 60, 'Un mur de feuilles pourpres.'),
  haie_berberis: v('haies', 'Haie basse d\'épine-vinette', 'Berberis thunbergii', '#a83248', 8, 30, 'Basse, rouge et pleine d\'épines : personne ne la traverse.'),
  haie_champetre: v('haies', 'Haie champêtre', 'Plusieurs espèces du pays', '#5c9440', 12, 75, 'Un mélange de plusieurs arbustes : les oiseaux l\'adorent.'),
  narcisse: v('fleurs', 'Narcisses', 'Narcissus', '#5a9a4c', 4, 5, 'Des trompettes jaunes dès le mois de mars.', { fleurs: '#f7d633' }),
  fougere: v('fleurs', 'Fougère', 'Dryopteris filix-mas', '#4f9440', 5, 12, 'Elle aime l\'ombre et la fraîcheur.'),
  hosta: v('fleurs', 'Hosta', 'Hosta', '#4f8f58', 6, 30, 'De larges feuilles bordées de crème, pour l\'ombre.', { fleurs: '#c9b2ec' }),
  lupin: v('fleurs', 'Lupins', 'Lupinus polyphyllus', '#5a9448', 7, 50, 'De hauts épis de fleurs de toutes les couleurs.'),
  tournesol: v('fleurs', 'Tournesols', 'Helianthus annuus', '#5f9a3e', 8, 65, 'Ils peuvent dépasser deux mètres en un seul été.', { fleurs: '#f8c21c' }),
};

// Les haies existent en deux formes : une seule fiche à la pépinière, puis l'élève choisit (rien n'est choisi d'avance).
// La forme taillée garde le nom d'origine : les haies déjà plantées restent en place.
const TEXTES = {
  haie_basse: ["Bien droite et basse, pour border une allée.", "Arrondie. Peu taillée, elle porte des fleurs blanches."],
  haie_haute: ["Un mur vert bien droit.", "Naturelle et irrégulière, comme en lisière de bois."],
  haie_if: ["Au cordeau, très nette, vert sombre.", "Arrondie, avec de petits fruits rouges."],
  haie_thuya: ["Un écran droit et serré.", "Chaque thuya garde sa forme de cône."],
  haie_laurier: ["Au carré, avec de grandes feuilles brillantes.", "Arrondie, avec des grappes de fleurs blanches."],
  haie_hetre: ["Un mur pourpre bien droit.", "Un rideau pourpre, naturel et irrégulier."],
  haie_berberis: ["Une bordure rouge, basse et nette.", "En touffes, avec de petites fleurs jaunes."],
  haie_photinia: ["Bien droite, au carré. Il faut la tailler régulièrement.", "Arrondie et naturelle. Elle demande moins de tailles."],
};
export const FORMES = Object.fromEntries(Object.entries(TEXTES).map(([k, [a, b]]) => [k, [[k, 'Taillée', a], [`${k}_souple`, 'Souple', b]]]));

export function ajouterNouvelles(especes) {
  Object.assign(especes, NOUVEAUX);
  for (const [k, [, [souple,, phrase]]] of Object.entries(FORMES)) especes[souple] = { ...especes[k], nom: `${especes[k].nom} (souple)`, phrase, choixDe: k };   // choixDe : pas de fiche à part
}
