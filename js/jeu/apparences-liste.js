// Les apparences des bâtiments à acheter dans « Ma forêt » (idée 323), dans l'ordre et aux prix choisis par Anthony le
// 31/12/2026 : 100 feuilles, puis 25 de plus à chaque place. Le dessin est dans images/batiments/<cle>.svg ;
// « hauteur » place l'étiquette au-dessus. Ne pas changer une clé : elle est écrite dans le journal des élèves.
export const APPARENCES = {
  entreprise: [
    { cle: 'entreprise-5', nom: 'Immeuble de verre', prix: 100, hauteur: 120 },
    { cle: 'entreprise-2', nom: 'Maison de pierre', prix: 125, hauteur: 139 },
    { cle: 'entreprise-6', nom: 'Chalet de montagne', prix: 150, hauteur: 137 },
    { cle: 'entreprise-3', nom: 'Maison en bois, toit planté', prix: 175, hauteur: 105 },
    { cle: 'entreprise-4', nom: 'Cabane perchée', prix: 200, hauteur: 133 },
  ],
  atelier: [
    { cle: 'atelier-2', nom: 'Atelier de pierre', prix: 100, hauteur: 131 },
    { cle: 'atelier-4', nom: 'Atelier à la grande roue', prix: 125, hauteur: 118 },
    { cle: 'atelier-6', nom: 'Garage coloré', prix: 150, hauteur: 93 },
    { cle: 'atelier-3', nom: 'Atelier solaire', prix: 175, hauteur: 83 },
    { cle: 'atelier-5', nom: 'Usine en brique à verrières', prix: 200, hauteur: 92 },
  ],
  chantier: [
    { cle: 'chantier-2', nom: 'Muret et terrasse en pavés', prix: 100, hauteur: 79 },
    { cle: 'chantier-4', nom: 'Roulotte', prix: 125, hauteur: 81 },
    { cle: 'chantier-3', nom: 'Base de vie en bois', prix: 150, hauteur: 86 },
    { cle: 'chantier-5', nom: 'Conteneurs empilés', prix: 175, hauteur: 81 },
    { cle: 'chantier-6', nom: 'Plantation d’un grand arbre', prix: 200, hauteur: 100 },
  ],
  hangar: [
    { cle: 'hangar-2', nom: 'Grange à colombages', prix: 100, hauteur: 98 },
    { cle: 'hangar-3', nom: 'Abri à toit planté', prix: 125, hauteur: 91 },
    { cle: 'hangar-4', nom: 'Hangar en triangle', prix: 150, hauteur: 97 },
    { cle: 'hangar-5', nom: 'Ferme à silos', prix: 175, hauteur: 84 },
    { cle: 'hangar-6', nom: 'Grange rouge', prix: 200, hauteur: 87 },
  ],
  serre: [
    { cle: 'serre-5', nom: 'Serre tunnel', prix: 100, hauteur: 76 },
    { cle: 'serre-2', nom: 'Orangerie', prix: 125, hauteur: 85 },
    { cle: 'serre-3', nom: 'Dôme de verre', prix: 150, hauteur: 67 },
    { cle: 'serre-4', nom: 'Cloche géante', prix: 175, hauteur: 113 },
    { cle: 'serre-6', nom: 'Palais de verre', prix: 200, hauteur: 103 },
  ],
  petanque: [
    { cle: 'petanque-3', nom: 'Guirlande de lampions', prix: 100, hauteur: 120 },
    { cle: 'petanque-4', nom: 'Fanions de fête', prix: 125, hauteur: 105 },
    { cle: 'petanque-2', nom: 'Pergola et vigne', prix: 150, hauteur: 87 },
    { cle: 'petanque-6', nom: 'Buvette et parasol', prix: 175, hauteur: 92 },
    { cle: 'petanque-5', nom: 'Kiosque à musique', prix: 200, hauteur: 109 },
  ],
  secretariat: [
    { cle: 'secretariat-3', nom: 'Bureau à toit planté', prix: 100, hauteur: 84 },
    { cle: 'secretariat-4', nom: 'Cabane sur pilotis', prix: 125, hauteur: 100 },
    { cle: 'secretariat-2', nom: 'Mairie à clocher', prix: 150, hauteur: 110 },
    { cle: 'secretariat-6', nom: 'Bibliothèque à colonnes', prix: 175, hauteur: 89 },
    { cle: 'secretariat-5', nom: 'Pigeonnier', prix: 200, hauteur: 156 },
  ],
};
