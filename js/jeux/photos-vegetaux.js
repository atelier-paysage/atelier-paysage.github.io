// Les PHOTOS du Memory « Reconnaissance des végétaux » (idée 200, 11/12/2026, demande d'Anthony : « d'un côté les
// images, de l'autre une carte avec les noms français et les noms latins »).
// Chaque paire devient [nom français, nom latin, photo]. Les photos viennent :
//   1. des cours de reconnaissance (bâtiment VEG, ex. Arbre 1 et 2) : la photo principale de chaque végétal ;
//   2. des 216 végétaux de la plante du jour (contenu/vegetaux.json) ;
//   3. des cartes du Qui est-ce ?.
// Une paire sans photo trouvée n'est pas gardée ; deux paires avec la même photo non plus.
import * as D from '../donnees.js';

export const simple = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[‘’'"]/g, ' ').replace(/\s+/g, ' ').trim();
// Les différentes façons d'écrire un nom (« Bouleau commun ; Bouleau blanc », « Érable plane rouge/Érable de Norvège »).
const variantes = t => [t, ...String(t ?? '').split(/\s*[;/]\s*/)].map(simple).filter(Boolean);
const latinDu = html => /Nom latin\s*:?\s*<\/b>\s*(?:<i>)?([^<]+)/i.exec(html ?? '')?.[1]?.trim() ?? null;

// Sans accès au réseau : testé. sources = { cours: [cours…], vegetaux: [{ nom, latin, photo }], quiEstCe }.
export function carnetDePhotos({ cours = [], vegetaux = [], quiEstCe = null } = {}) {
  const carnet = new Map();
  const ajouter = (nom, latin, image) => {
    if (!image || !nom) return;
    const fiche = { nom, latin, image };
    for (const k of [...variantes(nom), ...variantes(latin)]) if (!carnet.has(k)) carnet.set(k, fiche);
  };
  for (const c of cours) for (const b of c.blocs ?? []) if (b.type === 'image_texte' && b.image && b.alt) ajouter(b.alt, latinDu(b.html), b.image);
  for (const v of vegetaux) ajouter(v.nom, v.latin, v.photo);
  for (const c of quiEstCe?.paquets?.find(p => p.id === 'vegetaux')?.cartes ?? []) {
    const [, nom, latin] = /^(.*?)\s*(?:\((.*)\))?$/.exec(c.nom ?? '');
    ajouter(nom, latin, c.image);
  }
  return carnet;
}

// Les paires gardées : [nom, latin, photo], une seule par photo.
export function pairesAvecPhoto(paires, carnet) {
  const vues = new Set(), res = [];
  for (const [a, b] of paires) {
    const f = [...variantes(a), ...variantes(b)].map(k => carnet.get(k)).find(Boolean);
    if (!f || vues.has(f.image)) continue;
    vues.add(f.image);
    // Le nom latin : celui du cours (b) s'il en est un, sinon celui de la fiche (b peut être une famille, ex. « SAPINDACEAE »).
    const latin = b && b !== b.toUpperCase() ? b : f.latin;
    res.push([a, latin ?? '', f.image]);
  }
  return res;
}

export async function chargerCarnet(coursDuModule) {
  const [vegetaux, quiEstCe] = await Promise.all([
    D.lireJSON('vegetaux.json').then(v => v.vegetaux ?? []).catch(() => []),
    D.lireJSON('qui-est-ce.json').catch(() => null)]);
  return carnetDePhotos({ cours: coursDuModule, vegetaux, quiEstCe });
}
