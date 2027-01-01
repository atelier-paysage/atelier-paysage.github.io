// La garde-robe des animaux du duel (demande d'Anthony du 01/01/2027) : ce qu'on peut choisir, et à quel prix.
// Trois couleurs gratuites par animal, puis des couleurs en feuilles. Les vêtements se paient une seule fois et vont
// aux trois animaux. Les dessins : duel-habits.js ; les achats : duel-tenues.js. Les prix se changent ici seulement.
export const ANIMAUX_DUEL = { ecureuil: 'L’écureuil', grenouille: 'La grenouille', abeille: 'L’abeille' };
const PRIX_COULEUR = 15;
// [nom, couleur claire, couleur foncée] ; les trois premières sont gratuites.
const COULEURS = {
  ecureuil: [['Roux', '#d97a3c', '#b85a28'], ['Gris', '#8d98a5', '#697582'], ['Brun', '#9a6b45', '#74492b'],
    ['Crème', '#ecd9b4', '#cdb384'], ['Nuit', '#4e5873', '#363e56'], ['Lavande', '#a993d6', '#8069b4'], ['Rose', '#ef9db4', '#d2738f'], ['Menthe', '#7fcbb0', '#55a589']],
  grenouille: [['Verte', '#7cc25a', '#57993f'], ['Orange', '#f0a24a', '#d07e2c'], ['Bleue', '#62b3dc', '#3c8bb8'],
    ['Jaune', '#f5d048', '#d3a824'], ['Rouge', '#e36a55', '#bd4636'], ['Violette', '#a584d6', '#7d5cb3'], ['Turquoise', '#52c6ba', '#2f9c92'], ['Rose', '#f29ab8', '#d57094']],
  abeille: [['Jaune', '#ffcf3f', '#eda91f'], ['Orange', '#ffa56b', '#e87f45'], ['Miel', '#d9973f', '#b57526'],
    ['Citron vert', '#c3dc5a', '#9ab73a'], ['Bleue', '#8cc8ee', '#5ea3cf'], ['Rose', '#f9a6c3', '#dd7b9f'], ['Lilas', '#c4abe8', '#9d82c9'], ['Blanche', '#f7f0df', '#dacda9']],
};
const cleCouleur = (animal, nom) => `${animal}-${nom.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase()}`;
export const TEINTES = Object.fromEntries(Object.entries(COULEURS).map(([animal, l]) => [animal,
  l.map(([nom, claire, foncee], i) => ({ cle: cleCouleur(animal, nom), nom, claire, foncee, prix: i < 3 ? 0 : PRIX_COULEUR, lieu: 'couleur', animal }))]));

export const RAYONS = { couleur: '🎨 Couleurs', tete: '🎩 Chapeaux', yeux: '👓 Lunettes', cou: '🧣 Autour du cou', haut: '👕 Hauts', bas: '👖 Pantalons', pieds: '👟 Chaussures' };
export const LIEUX = ['tete', 'yeux', 'cou', 'haut', 'bas', 'pieds'];
const r = (lieu, ...l) => l.map(([cle, nom, prix]) => ({ cle, nom, prix, lieu }));
export const HABITS = [
  ...r('tete', ['paille', 'Chapeau de paille', 15], ['casquette', 'Casquette bleue', 15], ['bonnet', 'Bonnet à pompon', 15], ['noeud', 'Nœud violet', 15], ['bob', 'Bob à fleurs', 20], ['beret', 'Béret', 20],
    ['couronne', 'Couronne de fleurs', 25], ['chantier', 'Casque de chantier', 25], ['fete', 'Chapeau de fête', 25], ['melon', 'Chapeau melon', 30], ['sorcier', 'Chapeau de sorcier', 40], ['roi', 'Couronne dorée', 60]),
  ...r('yeux', ['rondes', 'Lunettes rondes', 15], ['carrees', 'Lunettes carrées', 15], ['soleil', 'Lunettes de soleil', 20], ['protection', 'Lunettes de protection', 20], ['coeurs', 'Lunettes cœurs', 30], ['etoiles', 'Lunettes étoiles', 30]),
  ...r('cou', ['foulard', 'Foulard à pois', 15], ['papillon', 'Nœud papillon', 15], ['echarpe', 'Écharpe rayée', 20], ['cravate', 'Cravate', 20], ['fleurs', 'Collier de fleurs', 25], ['medaille', 'Médaille', 40]),
  ...r('haut', ['blanc', 'T-shirt blanc', 10], ['mariniere', 'Marinière', 20], ['pois', 'T-shirt à pois', 20], ['coeur', 'T-shirt cœur', 20], ['bucheron', 'Chemise à carreaux', 25], ['tropical', 'Chemise à fleurs', 25], ['gilet', 'Gilet de chantier', 30], ['arcenciel', 'T-shirt arc-en-ciel', 30]),
  ...r('bas', ['jean', 'Jean', 15], ['rouge', 'Pantalon rouge', 15], ['travail', 'Pantalon de travail', 20], ['rayures', 'Pantalon rayé', 20], ['ecossais', 'Pantalon écossais', 25], ['etoile', 'Pantalon étoilé', 30]),
  ...r('pieds', ['baskets', 'Baskets rouges', 15], ['bleues', 'Baskets bleues', 15], ['bottes', 'Bottes de jardin', 20], ['securite', 'Chaussures de sécurité', 20], ['bottespois', 'Bottes à pois', 25], ['dorees', 'Baskets dorées', 40]),
];
export const ARTICLES = new Map([...Object.values(TEINTES).flat(), ...HABITS].map(a => [a.cle, a]));
if (ARTICLES.size !== HABITS.length + 24) throw new Error('duel-catalogue : deux articles ont la même clé');
