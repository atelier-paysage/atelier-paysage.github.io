// Les cartes du Memory du site (idée 156, 09/12/2026), comme dans l'Atelier : chaque paire = une carte de GAUCHE
// (identification : le mot, ou pour les végétaux le nom + le nom latin) et une carte de DROITE (la photo du végétal,
// ou la définition). Les cartes de gauche sont mélangées entre elles, celles de droite aussi. Sans affichage : testé.

const simple = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Les photos des végétaux : celles du paquet « vegetaux » du Qui est-ce ? (nom « Buis (Buxus sempervirens) » + image).
export function photosVegetaux(quiEstCe) {
  const photos = new Map();
  for (const c of quiEstCe?.paquets?.find(p => p.id === 'vegetaux')?.cartes ?? []) {
    if (!c.image) continue;
    const [, nom, latin] = /^(.*?)\s*(?:\((.*)\))?$/.exec(c.nom);
    photos.set(simple(nom), c.image);
    if (latin) photos.set(simple(latin), c.image);
  }
  return photos;
}

// paires : [[a, b]…] déjà tirées ; melanger : le mélange de la table (le même sur tous les ordinateurs).
// Rend les cartes dans l'ordre d'affichage : d'abord la gauche (genre 'id'), puis la droite (genre 'photo').
export function construireCartes(paires, { categorie, photos = new Map(), melanger = t => t } = {}) {
  const vegetaux = categorie === 'RV';
  const faces = paires.map(([a, b, photo]) => {
    // Les végétaux arrivent déjà avec leur photo (idée 200, jeux/photos-vegetaux.js) : [nom, latin, photo].
    const image = vegetaux ? photo ?? photos.get(simple(a)) ?? photos.get(simple(b)) : null;
    return image ? { gauche: { titre: a, latin: b }, droite: { image, alt: a } } : { gauche: { titre: a }, droite: { texte: b } };
  });
  const ordreG = melanger(paires.map((_, i) => i)), ordreD = melanger(paires.map((_, i) => i));
  return [...ordreG.map(i => ({ paire: i, genre: 'id', ...faces[i].gauche })), ...ordreD.map(i => ({ paire: i, genre: 'photo', ...faces[i].droite }))];
}

// Les titres des deux zones.
export function titresZones(cartes, categorie) {
  const droite = cartes.filter(c => c.genre === 'photo');
  const avecPhoto = droite.filter(c => c.image).length;
  if (categorie !== 'RV') return { gauche: 'Mots', droite: 'Définitions' };
  return { gauche: 'Identification', droite: avecPhoto === droite.length ? 'Photos' : avecPhoto ? 'Photos et noms latins' : 'Noms latins' };
}
