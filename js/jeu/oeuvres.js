// Les œuvres d'art célèbres (idée d'Anthony, 23/11/2026) : des sculptures et monuments connus, redessinés en formes
// vectorielles dans le style du village (silhouettes fidèles aux vraies œuvres, lumière venant de la gauche).
// Plus l'œuvre est connue, plus elle coûte de feuilles ; les plus prestigieuses se débloquent avec les feuilles gagnées.
// « cases: 2 » : les grands monuments occupent 2 × 2 cases (agrandis par scene.js).
// Chaque dessin est posé au point (0, 0), à l'échelle d'une case (un arbre adulte fait environ 70 de haut).
import { boite, surFaceGauche as G, surFaceDroite as Dr } from './iso.js';

// Couleurs : marbre (clair, moyen, ombre), bronze, vert-de-gris, pierre, terre cuite.
const M1 = '#f6f3ec', M2 = '#e4dfd3', M3 = '#c8c0ae';
const B1 = '#8a7a58', B2 = '#6a5c40', B3 = '#4a4030';
const V1 = '#86c2b2', V2 = '#5f9e8e', V3 = '#3f7466';
const P1 = '#dcc89a', P2 = '#c4ab78', P3 = '#9a8358';
const T1 = '#cf8a5c', T2 = '#b06e44', T3 = '#8a5232';
const OR = '#e8b830';
const ombre = (rx = 14, ry = 6) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="rgba(0,0,0,.18)"/>`;
const socle = (cote = 0.32, haut = 9, couleur = '#e3ded4', z = 0) => boite(-cote / 2, -cote / 2, cote, cote, haut, couleur, { z });
const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const l = (d, stroke, w = 1, extra = '') => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const c = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const el = (x, y, rx, ry, fill, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;

export const OEUVRES = {
  // ——— Les plus accessibles ———
  lion_belfort: { nom: 'Le Lion de Belfort', prix: 60, debloque: 0, phrase: 'Bartholdi, 1880 : un lion couché, taillé dans le grès rose, sous la citadelle.',
    dessin: () => ombre(20, 8)
      + boite(-0.36, -0.18, 0.72, 0.36, 8, '#b9765a')                                             // la falaise de grès
      + p('M -20 -8 C -20 -14 -14 -16 -6 -16 L 8 -15 C 12 -15 15 -14 16 -10 L 16 -8 Z', '#d9957a')  // le corps allongé
      + p('M -6 -16 C -2 -19 6 -19 8 -15 L 6 -10 L -6 -10 Z', '#c98468')                            // l'épaule
      + p('M 10 -14 C 6 -22 10 -30 17 -30 C 24 -30 27 -24 25 -18 C 24 -13 19 -11 14 -12 Z', '#b8704f') // la crinière
      + p('M 15 -26 C 18 -27 22 -25 22 -21 C 22 -18 19 -16 16 -17 C 14 -18 13 -23 15 -26 Z', '#d9957a') // la tête
      + c(19, -23, 0.9, '#5a3020') + l('M 20 -19 L 23 -18.5', '#7a4030', 1)
      + p('M 12 -10 L 22 -10 L 23 -8 L 12 -8 Z', '#c98468')                                         // les pattes avant
      + l('M -20 -10 C -26 -12 -27 -6 -22 -5', '#c98468', 2.2) },

  manneken: { nom: 'Le Manneken-Pis', prix: 70, debloque: 0, phrase: 'Bruxelles : le petit bonhomme en bronze, symbole de la ville.',
    dessin: anime => ombre(10, 4)
      + boite(-0.18, -0.18, 0.36, 0.36, 4, '#bdb4a3') + boite(-0.12, -0.12, 0.24, 0.24, 14, '#d8d0c0', { z: 4 })   // la petite fontaine
      + l('M -1.5 -18 L -2.5 -28 M 2 -18 L 2.5 -28', B2, 2.6)                                       // les jambes
      + p('M -3.5 -28 C -4 -33 -3 -37 0 -37 C 3 -37 4 -33 3.5 -28 Z', B1)                          // le ventre rond
      + l('M -3 -34 L -6 -30 M 3 -35 L 4 -31', B2, 1.8)                                              // les bras
      + c(0, -40, 3.4, B1) + p('M -3.2 -41 C -3 -44.5 3 -44.5 3.2 -41 C 1.5 -42.5 -1.5 -42.5 -3.2 -41 Z', B3) // tête et cheveux bouclés
      + l('M 2.5 -30 q 6 1 9 9', '#bfe3f0', 1.4, anime ? 'class="jet"' : '') },

  moai: { nom: 'Un moaï de l’île de Pâques', prix: 80, debloque: 0, phrase: 'Les géants de pierre volcanique, dos à l’océan, sur l’île de Pâques.',
    dessin: () => ombre(12, 5)
      + boite(-0.2, -0.16, 0.4, 0.32, 3, '#7a776e')                                                  // l’ahu (plateforme)
      + p('M -8 -3 L -8 -22 L 8 -22 L 8 -3 Z', '#8d8a80') + p('M 2 -3 L 2 -22 L 8 -22 L 8 -3 Z', '#77746a') // le buste
      + p('M -7 -22 L -8 -40 C -8 -48 -5 -52 0 -52 C 5 -52 8 -48 8 -40 L 7 -22 Z', '#9a978c')        // la grande tête
      + p('M 1 -22 L 2 -50 C 5 -50 8 -46 8 -40 L 7 -22 Z', '#827f75')
      + p('M -8 -42 L 8 -42 L 8 -38 L -8 -38 Z', '#6f6c63')                                          // l’arcade sourcilière
      + p('M -1.5 -38 L 1.5 -38 L 2.5 -28 L -2.5 -28 Z', '#87847a')                                  // le nez
      + l('M -4 -25 L 4 -25', '#5a5850', 1.4) + l('M -9 -44 L -9 -27 M 9 -44 L 9 -27', '#6f6c63', 1.6)  // la bouche, les longues oreilles
      + p('M -7 -52 L 7 -52 L 6 -58 L -6 -58 Z', '#a8553a') },                                         // le pukao (chapeau rouge)

  guerrier_xian: { nom: 'Un guerrier de terre cuite', prix: 90, debloque: 20, phrase: 'L’armée enterrée du premier empereur de Chine, à Xi’an : 8 000 soldats.',
    dessin: () => ombre(10, 4) + boite(-0.15, -0.15, 0.3, 0.3, 4, '#9a5a36')
      + p('M -4 -4 L -3.5 -14 L 3.5 -14 L 4 -4 Z', T2)                                              // les jambes, la tunique basse
      + p('M -6 -14 L -5 -30 L 5 -30 L 6 -14 Z', T1) + p('M 0 -14 L 0 -30 L 5 -30 L 6 -14 Z', T2)    // l’armure
      + l('M -5.5 -18 L 5.5 -18 M -5.3 -22 L 5.3 -22 M -5.2 -26 L 5.2 -26', T3, 0.8)                   // les plaques
      + l('M -5 -29 L -7 -20 L -2 -18 M 5 -29 L 7 -20 L 2 -18', T1, 2.6)                              // bras croisés devant
      + p('M -2 -30 L 2 -30 L 1.6 -33 L -1.6 -33 Z', T2) + c(0, -36, 3.2, '#d49468')                  // cou, tête
      + p('M -3 -38 C -2 -41 2 -41 3 -38 L 1.5 -36.5 L -1.5 -36.5 Z', T3) + c(1.5, -40.5, 1.5, T3) },  // coiffe et chignon

  colonne_trajane: { nom: 'La colonne Trajane', prix: 100, debloque: 20, phrase: 'Rome, an 113 : une frise en spirale de 200 m raconte les guerres de Trajan.',
    dessin: () => ombre(12, 5) + boite(-0.22, -0.22, 0.44, 0.44, 8, M3)                               // le piédestal
      + G(0.22, -0.16, 0.16, 2, 6, M2)
      + p('M -5 -8 L -5 -60 L 5 -60 L 5 -8 Z', M1) + p('M 1.5 -8 L 1.5 -60 L 5 -60 L 5 -8 Z', M2)     // le fût
      + Array.from({ length: 9 }, (_, i) => l(`M -5 ${-12 - i * 5.6} L 5 ${-15 - i * 5.6}`, M3, 1.1)).join('')   // la frise en spirale
      + Array.from({ length: 9 }, (_, i) => l(`M -3 ${-13 - i * 5.6} l 0.8 -2 m 2 1 l 0.8 -2`, '#b8b09e', 0.6)).join('')
      + p('M -7 -60 L 7 -60 L 6 -64 L -6 -64 Z', M3)                                                  // le chapiteau
      + l('M -0.8 -64 L -1 -72 M 0.8 -64 L 1 -72', B2, 1.6) + p('M -2 -72 L 2 -72 L 1.6 -77 L -1.6 -77 Z', B1) + c(0, -79, 1.8, B1) }, // saint Pierre au sommet

  bourgeois_calais: { nom: 'Les Bourgeois de Calais', prix: 100, debloque: 35, phrase: 'Rodin : six bourgeois qui se livrent pour sauver leur ville.',
    dessin: () => ombre(20, 8) + boite(-0.36, -0.18, 0.72, 0.36, 3, '#5a5546')
      + [[-14, 0, 1], [-8, 3, 0], [-2, -1, 1], [4, 2, 0], [10, -1, 1], [15, 3, 0]].map(([x, dy, clair]) => {
        const h = 22 + dy;
        return p(`M ${x - 3} -3 L ${x - 2.4} ${-h} C ${x - 2} ${-h - 2} ${x + 2} ${-h - 2} ${x + 2.4} ${-h} L ${x + 3} -3 Z`, clair ? B1 : B2)   // la longue robe
          + l(`M ${x - 1} ${-h + 4} L ${x - 0.6} -5`, B3, 0.6)                                         // les plis
          + el(x + 0.6, -h - 3.6, 2.4, 2.8, clair ? B2 : B1) + l(`M ${x - 1} ${-h + 1} C ${x - 3} ${-h + 6} ${x - 1} ${-h + 9} ${x + 1} ${-h + 10}`, B3, 1.2);   // tête baissée, bras
      }).join('') },

  persee: { nom: 'Persée de Cellini', prix: 110, debloque: 35, phrase: 'Florence, 1554 : le héros brandit la tête coupée de Méduse.',
    dessin: () => ombre(10, 4.5) + socle(0.3, 14, '#ddd5c4')
      + p('M -9 -14 C -6 -18 4 -18 9 -14 Z', B3)                                                       // le corps de Méduse à ses pieds
      + l('M -2 -15 L -3 -30 M 2.5 -15 L 1.5 -24 L 3 -30', B1, 2.6)                                   // les jambes (une fléchie)
      + p('M -3.5 -30 C -4 -36 -3 -41 0 -42 C 3 -41 4 -36 3.5 -30 Z', B1) + p('M 0 -42 C 3 -41 4 -36 3.5 -30 L 0.5 -30 Z', B2) // le torse
      + l('M 3 -40 L 7 -46 L 8 -52', B1, 2) + c(8.5, -55, 2.6, B2) + l('M 6.5 -57 q -1 -2 1 -3 m 2 0 q 2 0 2 2', B3, 0.8) // le bras levé, la tête de Méduse
      + l('M -3 -39 L -6 -33 L -8 -27', B1, 2) + l('M -8 -27 L -11 -18', '#c9c2b0', 1.2)              // l’autre bras, l’épée
      + c(0, -45, 2.8, B1) + p('M -2.8 -46 C -2.6 -49.5 2.6 -49.5 2.8 -46 C 1.5 -47.5 -1.5 -47.5 -2.8 -46 Z', B2) }, // tête et casque

  laocoon: { nom: 'Le Laocoon', prix: 120, debloque: 50, phrase: 'Antiquité grecque : le prêtre troyen et ses fils étouffés par des serpents.',
    dessin: () => ombre(17, 6.5) + boite(-0.32, -0.15, 0.64, 0.3, 8, '#e3ded4')
      + p('M -7 -8 C -9 -12 -6 -16 0 -16 C 6 -16 8 -12 7 -8 Z', M2)                                   // l’autel
      + p('M -3 -16 L -4 -30 C -3 -34 3 -34 4 -30 L 3 -16 Z', M1) + p('M 0.5 -16 L 1 -33 C 2.5 -33 4 -32 4 -30 L 3 -16 Z', M2) // le prêtre
      + l('M -3 -30 L -9 -38 M 3 -31 L 7 -40 L 6 -44', M1, 2.6) + c(0.5, -36, 3, M1) + p('M -2.2 -37 C -2 -40 3 -40 3.2 -37 Z', M3) // bras tendus, tête
      + l('M -12 -8 L -12 -18 C -12 -22 -10 -24 -9 -22', M1, 2.4) + c(-11, -25, 2.2, M1)              // le fils de gauche
      + l('M 12 -8 L 12 -17 L 14 -21', M1, 2.4) + c(13, -24, 2.2, M2)                                 // le fils de droite
      + l('M -14 -12 C -6 -22 6 -6 14 -16 C 10 -26 -2 -18 -6 -28 C -8 -34 -2 -40 6 -42', '#7f8f60', 1.6) }, // le serpent

  marc_aurele: { nom: 'Marc Aurèle à cheval', prix: 120, debloque: 50, cases: 2, phrase: 'Rome, Capitole : la plus célèbre statue équestre de l’Antiquité.',
    dessin: () => ombre(17, 7) + boite(-0.32, -0.16, 0.64, 0.32, 10, '#e3ded4')
      + p('M -12 -24 C -13 -30 -8 -32 0 -31 L 8 -31 C 11 -31 12 -29 12 -26 L 11 -22 C 6 -21 -6 -21 -11 -21 Z', B1)  // le corps du cheval
      + p('M 8 -31 L 13 -40 C 14 -42 17 -42 18 -40 L 16 -35 L 12 -27 Z', B1) + p('M 14 -41 L 17 -41 L 19 -37 L 16 -36 Z', B2) // l’encolure, la tête
      + l('M -10 -22 L -11 -10 M -5 -22 L -5 -10 M 6 -22 L 6 -10', B2, 2) + l('M 10 -23 L 14 -25 L 15 -20', B2, 2) // pattes (l’avant levée)
      + l('M -12 -28 C -16 -26 -16 -20 -14 -18', B2, 2)                                               // la queue
      + p('M -3 -31 L 3 -31 L 2.5 -42 L -2.5 -42 Z', B1) + p('M -5 -31 L 5 -31 L 3 -27 L -3 -27 Z', B2) // le cavalier, son manteau
      + l('M 2 -40 L 9 -41 L 11 -39', B1, 1.8) + c(0, -45, 2.8, B1) + p('M -2.8 -46 C -2.5 -49 2.5 -49 2.8 -46 Z', B2) }, // le bras tendu, la tête barbue

  nefertiti: { nom: 'Le buste de Néfertiti', prix: 140, debloque: 70, phrase: 'Égypte ancienne : la reine au long cou et à la haute couronne bleue.',
    dessin: () => ombre(9, 4) + socle(0.26, 14, '#e3ded4')
      + p('M -9 -14 C -9 -20 -5 -22 0 -22 C 5 -22 9 -20 9 -14 Z', '#d9a868')                         // les épaules
      + p('M -8 -16 C -6 -19 6 -19 8 -16 L 8 -15 L -8 -15 Z', '#3f7a6a') + l('M -7 -17.5 L 7 -17.5', '#c9302c', 1) + l('M -6.5 -19 L 6.5 -19', OR, 0.8) // le collier
      + p('M -2 -22 L 2 -22 L 2.6 -32 L -1.4 -32 Z', '#c98e58')                                       // le long cou
      + p('M -2.6 -33 C -3 -38 4 -38 4 -33 L 3.5 -30 C 2 -29 -1 -29 -2.6 -30 Z', '#c98e58')           // le visage
      + c(1.8, -34, 0.5, '#2a2a2a') + l('M 3.2 -33 L 4.2 -32', '#a87040', 0.8)
      + p('M -3 -35 L -5 -50 L 7 -52 L 4.5 -35 Z', '#2f5f9e') + p('M 1 -35 L 1.5 -51.5 L 7 -52 L 4.5 -35 Z', '#244a7c') // la couronne plate et haute
      + l('M -3.6 -40 L 5.4 -41.3', OR, 1.4) + l('M -3.2 -36 L 4.8 -36.6', OR, 1) },

  baiser: { nom: 'Le Baiser de Rodin', prix: 160, debloque: 70, phrase: 'Un couple enlacé, assis sur un rocher, dans un bloc de marbre blanc.',
    dessin: () => ombre(14, 6) + boite(-0.26, -0.18, 0.52, 0.36, 10, '#ddd7cb')                        // le rocher
      + p('M -12 -10 C -12 -16 -10 -20 -6 -20 L 4 -18 C 8 -16 11 -13 12 -10 Z', M2)                     // les jambes croisées
      + p('M -8 -18 C -10 -24 -8 -32 -3 -36 C 0 -34 1 -30 0 -24 L -2 -18 Z', M1)                         // la femme, assise sur ses genoux
      + p('M 0 -18 L 1 -28 C 2 -34 6 -36 8 -34 C 10 -30 9 -24 7 -18 Z', M2)                              // l’homme
      + l('M -3 -32 C 2 -36 6 -36 7 -32', M1, 2.4) + l('M 6 -26 C 2 -24 -2 -22 -6 -20', M3, 2)           // les bras enlacés
      + c(-2, -38, 2.8, M1) + c(4, -38, 2.8, M2) + p('M -4.4 -39 C -4 -42 0 -42 0.4 -39 Z', M3) },       // les deux têtes qui s’embrassent

  pieta: { nom: 'La Pietà de Michel-Ange', prix: 180, debloque: 90, phrase: 'Rome, Saint-Pierre : Marie tient son fils sur ses genoux, en marbre de Carrare.',
    dessin: () => ombre(16, 6.5) + boite(-0.3, -0.18, 0.6, 0.36, 8, '#ddd7cb')
      + p('M -14 -8 C -14 -16 -10 -24 -5 -30 C -2 -38 4 -38 6 -30 C 10 -24 14 -16 14 -8 Z', M1)          // le grand manteau de Marie (pyramide)
      + p('M 2 -36 C 4 -36 6 -34 6 -30 C 10 -24 14 -16 14 -8 L 4 -8 Z', M2)
      + l('M -10 -10 C -8 -16 -6 -20 -4 -24 M 0 -10 C 0 -16 1 -22 2 -28 M 8 -10 C 8 -14 7 -18 6 -22', M3, 0.9) // les plis
      + p('M -15 -16 C -10 -20 2 -20 12 -17 L 12 -14 C 2 -17 -8 -16 -14 -13 Z', M2)                     // le Christ allongé sur ses genoux
      + c(-14, -17, 2.4, M1) + l('M 11 -15 L 15 -11', M2, 2) + l('M -9 -15 L -10 -9', M2, 1.6)           // sa tête renversée, ses jambes, son bras
      + p('M -2.5 -38 C -3 -42 3 -44 4 -39 C 4 -36 1 -35 -1 -36 Z', M2) + p('M -3.5 -37 C -4 -43 4 -46 6 -39 L 5 -36 C 3 -41 -1 -41 -2 -37 Z', M3) }, // le visage voilé de Marie

  victoire: { nom: 'La Victoire de Samothrace', prix: 200, debloque: 110, phrase: 'Louvre : la déesse ailée, sans tête, posée sur une proue de navire.',
    dessin: () => ombre(15, 6)
      + boite(-0.3, -0.16, 0.6, 0.32, 6, '#b8b2a4') + p('M -10 -6 L 12 -6 L 16 -12 L -10 -12 Z', '#c9c2b2') + p('M 12 -6 L 16 -12 L 16 -8 Z', '#a8a294') // la proue
      + p('M -5 -12 C -7 -20 -5 -28 -2 -34 L 3 -34 C 5 -28 6 -20 5 -12 Z', M1)                          // le corps drapé, penché en avant
      + l('M -4 -14 C -2 -20 -1 -26 -1 -32 M 0 -13 C 1 -20 2 -26 2 -32 M 3.5 -14 C 4 -20 4 -26 3 -31', M3, 0.8) // le voile mouillé collé au corps
      + p('M -2 -33 C -6 -40 -16 -46 -22 -44 C -16 -40 -12 -36 -10 -30 C -8 -32 -5 -32 -2 -30 Z', M2)    // l’aile gauche, déployée en arrière
      + p('M 0 -34 C -2 -44 -8 -54 -16 -56 C -10 -50 -8 -44 -6 -36 Z', M1)                               // l’aile droite, levée
      + l('M -19 -44 C -14 -42 -10 -38 -8 -33 M -14 -54 C -10 -48 -8 -44 -6 -38', M3, 0.7)
      + p('M -2 -34 L 3 -34 L 2 -37 L -1 -37 Z', M2) },                                                  // le cou (sans tête)

  sphinx: { nom: 'Le Sphinx de Gizeh', prix: 220, debloque: 130, cases: 2, phrase: 'Égypte : corps de lion couché, tête de pharaon, gardien des pyramides.',
    dessin: () => ombre(22, 9) + boite(-0.38, -0.18, 0.76, 0.36, 4, P3)
      + p('M -22 -4 L -22 -10 C -22 -15 -14 -17 -6 -17 L 4 -17 C 8 -17 10 -15 10 -12 L 10 -4 Z', P1)     // le corps de lion couché
      + p('M -22 -10 C -22 -15 -14 -17 -6 -17 L -6 -12 C -12 -12 -18 -11 -22 -10 Z', P2)
      + p('M 8 -4 L 22 -4 L 22 -7 L 8 -8 Z', P1) + l('M 12 -5.5 L 21 -5.5', P3, 0.6)                     // les pattes allongées devant
      + p('M 1 -15 L 1 -30 C 1 -34 13 -34 13 -30 L 13 -15 Z', P2)                                        // le némès (coiffe) qui tombe sur les épaules
      + Array.from({ length: 5 }, (_, i) => l(`M 1.5 ${-17 - i * 3} L 12.5 ${-17 - i * 3}`, P3, 0.7)).join('')
      + p('M 3.5 -31 C 3.5 -36 10.5 -36 10.5 -31 L 10 -21 C 9 -18 5 -18 4 -21 Z', '#d8c08e')             // le visage
      + c(5.5, -28, 0.6, '#5a4a30') + c(8.5, -28, 0.6, '#5a4a30') + l('M 7 -27 L 7 -24 M 5.5 -22 L 8.5 -22', P3, 0.8)
      + p('M 3 -32 C 3 -38 11 -38 11 -32 L 7 -34 Z', P2) },                                                // le haut de la coiffe

  // ——— Les grands monuments : 2 × 2 cases, un peu plus hauts que les arbres ———
  arc_triomphe: { nom: 'L’Arc de Triomphe', prix: 400, debloque: 160, cases: 2, phrase: 'Paris, place de l’Étoile : la grande arche voulue par Napoléon. Prend 2 × 2 cases.',
    dessin: () => {
      const x = -0.34, y = -0.15, w = 0.68, d = 0.3, h = 48, Y = y + d, X = x + w, piedra = '#ece4d2';
      let s = ombre(24, 10) + boite(x, y, w, d, h, piedra);
      // La grande arche sur la face principale (gauche) et la petite arche sur le côté (droite).
      s += G(Y, x + 0.24, x + 0.44, 0, 26, '#6f6a5c') + G(Y, x + 0.26, x + 0.42, 26, 30, '#6f6a5c') + G(Y, x + 0.29, x + 0.39, 30, 32, '#6f6a5c');
      s += Dr(X, y + 0.1, y + 0.2, 0, 16, '#5c584c') + Dr(X, y + 0.11, y + 0.19, 16, 19, '#5c584c');
      // Les groupes sculptés de part et d'autre de l'arche, les frises et l'attique.
      s += G(Y, x + 0.05, x + 0.18, 6, 22, '#d8ccb2') + G(Y, x + 0.5, x + 0.63, 6, 22, '#d8ccb2');
      s += G(Y, x, x + w, 34, 36, '#d6caae') + G(Y, x, x + w, 40, 41.5, '#d6caae') + Dr(X, y, y + d, 34, 36, '#bdb196');
      s += G(Y, x + 0.04, x + 0.64, 42, 46, '#e2d8c2');
      return s;
    } },

  liberte: { nom: 'La statue de la Liberté', prix: 450, debloque: 190, cases: 2, phrase: 'New York : offerte par la France en 1886, le flambeau levé. Prend 2 × 2 cases.',
    dessin: anime => ombre(16, 7)
      + boite(-0.26, -0.26, 0.52, 0.52, 6, '#bfb6a2') + boite(-0.18, -0.18, 0.36, 0.36, 14, '#d4ccb8', { z: 6 }) + boite(-0.21, -0.21, 0.42, 0.42, 2, '#c4bba6', { z: 20 }) // le socle
      + p('M -6 -22 C -7 -30 -7 -38 -5 -46 C -4 -50 -2 -52 0 -52 C 3 -52 5 -50 5 -46 C 7 -38 7 -30 6 -22 Z', V1)   // la toge
      + p('M 0 -52 C 3 -52 5 -50 5 -46 C 7 -38 7 -30 6 -22 L 1 -22 C 2 -32 2 -42 0 -52 Z', V2)
      + l('M -4 -24 C -4.5 -32 -4 -40 -3 -46 M -1 -24 C -1 -32 -0.5 -40 0 -48 M 3 -24 C 3.5 -30 3.5 -36 3 -42', V3, 0.7) // les plis
      + p('M -7 -40 L -2 -38 L -2.5 -31 L -7.5 -33 Z', V2) + l('M -6.5 -38 L -3 -36.8', V3, 0.5)                // la tablette (bras gauche)
      + l('M -4 -46 L -6 -40', V1, 2.2)
      + l('M 3.5 -49 L 5.5 -58 L 6.5 -66', V1, 2.4)                                                        // le bras droit levé
      + p('M 5 -66 L 8.5 -66 L 8 -69 L 5.5 -69 Z', V3) + p('M 4.5 -69 L 9 -69 L 8.5 -71 L 5 -71 Z', V2)     // le flambeau
      + p('M 6.8 -71 C 4.5 -74 6.5 -78 6.8 -80 C 9.5 -76 9.5 -73 6.8 -71 Z', OR, anime ? 'class="flamme"' : '')
      + p('M -2.6 -52 L 2.6 -52 L 2.2 -54 L -2.2 -54 Z', V2) + c(0, -57, 3, V1) + p('M 0 -60 C 2 -60 3 -58 3 -57 L 0 -57 Z', V2)   // le cou, la tête
      + [-60, -35, -10, 15, 40].map(a => l(`M 0 -59 l ${(Math.sin(a * Math.PI / 180) * 5.5).toFixed(1)} ${(-Math.cos(a * Math.PI / 180) * 5.5).toFixed(1)}`, V3, 1)).join('') }, // la couronne à rayons

  tour_eiffel: { nom: 'La tour Eiffel (miniature)', prix: 500, debloque: 230, cases: 2, phrase: 'Paris, 1889 : la Dame de fer de Gustave Eiffel. Prend 2 × 2 cases.',
    dessin: () => {
      const F1 = '#8a6a4a', F2 = '#6a4e34', F3 = '#4e3826';
      let s = ombre(18, 8);
      // Les quatre pieds et la grande arche entre eux.
      s += p('M -17 0 C -11 -6 -8 -14 -6 -22 L -3 -22 C -4 -14 -6 -6 -10 0 Z', F1) + p('M 17 0 C 11 -6 8 -14 6 -22 L 3 -22 C 4 -14 6 -6 10 0 Z', F2);
      s += p('M -9 -2 C -6 -12 6 -12 9 -2 L 7 -2 C 4 -9 -4 -9 -7 -2 Z', F2);
      s += l('M -15 -2 L -8 -16 M -12 -2 L -6 -12 M 15 -2 L 8 -16 M 12 -2 L 6 -12', F3, 0.6);
      // Le 1er étage, puis le fût qui s'affine jusqu'au 2e étage et au sommet.
      s += p('M -9 -22 L 9 -22 L 8.5 -25 L -8.5 -25 Z', F2);
      s += p('M -6 -25 C -4.5 -34 -3 -42 -2 -50 L 2 -50 C 3 -42 4.5 -34 6 -25 Z', F1) + p('M 0 -50 L 2 -50 C 3 -42 4.5 -34 6 -25 L 1 -25 Z', F2);
      s += Array.from({ length: 5 }, (_, i) => { const yy = -27 - i * 4.6, w = 5.6 - i * 0.7; return l(`M ${-w} ${yy} L ${w} ${yy - 4.6} M ${w} ${yy} L ${-w} ${yy - 4.6}`, F3, 0.5); }).join('');
      s += p('M -3.6 -50 L 3.6 -50 L 3.2 -52 L -3.2 -52 Z', F2);
      s += p('M -1.6 -52 C -1.2 -60 -0.8 -66 -0.5 -72 L 0.5 -72 C 0.8 -66 1.2 -60 1.6 -52 Z', F1);
      s += p('M -1.6 -72 L 1.6 -72 L 1.2 -74 L -1.2 -74 Z', F2) + l('M 0 -74 L 0 -80', F3, 0.8);
      return s;
    } },

  // ——— Les plus célèbres sculptures ———
  penseur: { nom: 'Le Penseur de Rodin', prix: 240, debloque: 160, phrase: 'L’homme assis, le menton posé sur la main, qui réfléchit.',
    dessin: () => ombre(11, 5) + boite(-0.2, -0.2, 0.4, 0.4, 14, '#ddd5c4')
      + p('M -7 -14 L 6 -14 L 6 -19 L -7 -19 Z', B3)                                                       // le rocher où il est assis
      + p('M -6 -19 C -7 -25 -6 -31 -2 -35 C 1 -37 4 -35 5 -31 L 3 -25 C 2 -22 1 -20 0 -19 Z', B1)          // le dos courbé, le torse
      + p('M 0 -19 L 7 -19 L 8 -21 L 1 -22 Z', B2) + l('M 7 -20 L 8 -14', B2, 2.4) + l('M -2 -19 L 5 -18 L 6 -14', B1, 2.4) // les cuisses, les jambes
      + l('M 3 -31 C 5 -27 7 -24 7 -21', B1, 2.2) + l('M 7 -21 L 4 -32', B2, 2)                              // le coude sur le genou, l’avant-bras
      + l('M -4 -29 C -4 -24 -1 -22 2 -21', B2, 2)                                                           // l’autre bras sur la cuisse
      + c(3, -36, 3, B1) + p('M 0.4 -37 C 0.6 -40.5 5.4 -40.5 5.6 -37 Z', B3) },                             // la tête penchée sur la main

  venus_milo: { nom: 'La Vénus de Milo', prix: 260, debloque: 190, phrase: 'Louvre : la déesse grecque célèbre… et ses bras perdus.',
    dessin: () => ombre(10, 4.5) + socle(0.28, 8)
      + p('M -6 -8 C -7 -16 -6 -22 -4.5 -27 L 4.5 -27 C 6 -22 7 -16 6 -8 Z', M2)                            // le drapé des hanches aux pieds
      + l('M -4.5 -10 C -4 -16 -3 -21 -2 -26 M -1 -9 C -0.5 -16 0 -21 1 -26 M 3 -9 C 3 -15 3.5 -20 3.6 -25', M3, 0.9)
      + p('M -6.5 -26 C -5 -28 5 -28 6.5 -26 L 5.5 -24 C 2 -25.5 -2 -25.5 -5.5 -24 Z', M3)                  // le pli roulé à la taille
      + p('M -4 -27 C -4.5 -33 -3.5 -38 -1 -40 L 2 -40 C 4 -38 4.5 -33 4 -27 Z', M1)                         // le torse nu (léger déhanché)
      + p('M 1.5 -40 C 4 -38 4.5 -33 4 -27 L 2 -27 C 2.5 -32 2.5 -36 1.5 -40 Z', M2)
      + p('M -4.5 -38 L -5.5 -36.5 L -4.4 -35 Z', M2) + p('M 4.5 -38.5 L 5.4 -37 L 4.4 -35.5 Z', M3)         // les épaules (sans bras)
      + p('M -1.4 -40 L 1.6 -40 L 1.2 -43 L -1 -43 Z', M1) + c(0.3, -46, 2.8, M1)                            // le cou, la tête
      + p('M -2.6 -46.5 C -2.4 -50 3 -50 3.2 -46.5 C 2 -47.8 -1.2 -47.8 -2.6 -46.5 Z', M3) + c(0.8, -49.2, 1.2, M3) }, // cheveux et chignon

  david: { nom: 'Le David de Michel-Ange', prix: 280, debloque: 220, phrase: 'Florence, 1504 : le jeune héros, 5 mètres de marbre, la fronde sur l’épaule.',
    dessin: () => ombre(10, 4.5) + socle(0.3, 12) + p('M -6 -12 L -4 -17 L -1 -17 L -2 -12 Z', M3)             // le tronc d’arbre contre la jambe
      + l('M 1.5 -12 L 2 -24 M -2.2 -12 L -1 -18 L -2 -24', M1, 3)                                            // jambe droite tendue, gauche fléchie (contrapposto)
      + p('M -3.5 -24 C -4 -29 -3.5 -34 -2.5 -38 L 3 -38 C 4 -34 4 -29 3.5 -24 Z', M1)                        // le torse
      + p('M 1 -38 L 3 -38 C 4 -34 4 -29 3.5 -24 L 1.5 -24 C 2 -29 2 -34 1 -38 Z', M2)
      + l('M 3 -36 L 5 -30 L 4.5 -24', M1, 2) + l('M -2.5 -36 L -4.5 -40 L -2.5 -43', M1, 1.8)                // bras droit le long du corps, bras gauche replié
      + l('M -3 -43 C -1 -44 1 -40 3 -36', '#b8b09e', 0.7)                                                     // la fronde sur l’épaule
      + p('M -0.8 -38 L 1.2 -38 L 1 -41 L -0.6 -41 Z', M1) + c(0.2, -44, 2.8, M1)
      + p('M -2.6 -44.5 C -2.6 -48.5 3 -48.5 3 -44.5 C 2 -46 -1.4 -46 -2.6 -44.5 Z', M3) },                     // les boucles
};
