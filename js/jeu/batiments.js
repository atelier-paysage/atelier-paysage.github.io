// Les bâtiments du village, dessinés en isométrique. Chaque style occupe un carré de 3 × 3 cases à partir de (bx, by).
// Chaque fonction rend { svg, hauteur } : hauteur sert à placer l'étiquette au-dessus du toit.
import { boite, toit, surFaceGauche as G, surFaceDroite as Dr, point, poly, teinte } from './iso.js';
import { dessinArbre } from './arbres.js';
import { STYLES_ENTRETIEN } from './batiments-entretien.js';

const VITRE = '#8fc1de', CADRE = '#ffffff';
const fenetresGauche = (Y, xs, z1, z2) => xs.map(([a, b]) => G(Y, a, b, z1, z2, VITRE, `stroke="${CADRE}" stroke-width="1.5"`)).join('');
const fenetresDroite = (X, ys, z1, z2) => ys.map(([a, b]) => Dr(X, a, b, z1, z2, teinte(VITRE, 0.85), `stroke="${CADRE}" stroke-width="1.5"`)).join('');

// MP1 — L'entreprise du paysage : bureaux à étage, toit-terrasse vert, camionnette de l'entreprise.
function entreprise(bx, by) {
  const x = bx + 0.3, y = by + 0.3, w = 2.2, d = 1.9, h = 66, Y = y + d, X = x + w;
  let s = boite(x, y, w, d, h, '#efe4cc');
  s += boite(x - 0.08, y - 0.08, w + 0.16, d + 0.16, 7, '#3f6b35', { z: h });
  s += boite(x + 0.3, y + 0.3, w - 0.6, d - 0.6, 5, '#6ea85a', { z: h + 7 });            // toit planté
  s += fenetresGauche(Y, [[x + 0.15, x + 0.65], [x + 1.55, x + 2.05]], 8, 26) + fenetresGauche(Y, [[x + 0.15, x + 0.65], [x + 0.85, x + 1.35], [x + 1.55, x + 2.05]], 38, 56);
  s += G(Y, x + 0.85, x + 1.35, 0, 28, '#3f6b35') + G(Y, x + 0.7, x + 1.5, 29, 34, '#2f5228');  // porte et auvent
  s += fenetresDroite(X, [[y + 0.15, y + 0.75], [y + 1.1, y + 1.7]], 8, 26) + fenetresDroite(X, [[y + 0.15, y + 0.75], [y + 1.1, y + 1.7]], 38, 56);
  s += Dr(X, y + 0.2, y + 1.7, 58, 64, '#3f6b35');                                      // bandeau vert
  // Camionnette
  const vx = bx + 2.55, vy = by + 0.4;
  s += boite(vx, vy, 0.42, 1.1, 18, '#ffffff', { z: 3 }) + boite(vx, vy + 1.1, 0.42, 0.35, 12, '#ffffff', { z: 3 });
  s += Dr(vx + 0.42, vy + 0.1, vy + 1.0, 8, 13, '#3f6b35') + Dr(vx + 0.42, vy + 1.15, vy + 1.4, 8, 14, VITRE);
  for (const yy of [vy + 0.25, vy + 1.2]) s += `<ellipse cx="${point(vx + 0.42, yy, 3).split(',')[0]}" cy="${point(vx + 0.42, yy, 3).split(',')[1]}" rx="5" ry="4" fill="#2b2b2b"/>`;
  return { svg: s, hauteur: h + 16 };
}

// MP2 — L'atelier mécanique : hangar à toit rouge, grande porte, bidon d'huile.
function atelier(bx, by) {
  const x = bx + 0.3, y = by + 0.35, w = 2.3, d = 2.0, h = 44, Y = y + d, X = x + w;
  let s = boite(x, y, w, d, h, '#a9b4bb');
  s += toit(x, y, w, d, h, 26, '#b4523a', '#a9b4bb');
  s += G(Y, x + 0.45, x + 1.75, 0, 32, '#5d6b74');
  for (let z = 5; z < 32; z += 5) s += G(Y, x + 0.45, x + 1.75, z, z + 0.8, '#4a565e');      // rideau métallique
  s += G(Y, x + 0.75, x + 1.45, 35, 42, '#f1c232', 'stroke="#2b2b2b" stroke-width="1"');    // panneau jaune
  s += fenetresDroite(X, [[y + 0.3, y + 0.8], [y + 1.2, y + 1.7]], 16, 32);
  // Devant la porte latérale : un bidon d'huile (derrière) puis un carton (devant). On dessine toujours
  // de l'arrière vers l'avant, sinon le carton du fond passe par-dessus celui de devant.
  const [dx, dy] = point(bx + 2.86, by + 2.15).split(',').map(Number);
  s += `<rect x="${dx - 8}" y="${dy - 20}" width="16" height="20" fill="#3a6f9a"/><ellipse cx="${dx}" cy="${dy}" rx="8" ry="4" fill="#2f5d82"/>`
    + `<rect x="${dx - 8}" y="${dy - 13}" width="16" height="2" fill="#2f5d82"/><rect x="${dx - 8}" y="${dy - 7}" width="16" height="2" fill="#2f5d82"/>`
    + `<ellipse cx="${dx}" cy="${dy - 20}" rx="8" ry="4" fill="#5b8fb8"/><circle cx="${dx + 3}" cy="${dy - 20.5}" r="1.4" fill="#2b2b2b"/>`;
  s += boite(bx + 2.68, by + 2.5, 0.36, 0.36, 13, '#c9932b');
  s += poly([point(bx + 2.68, by + 2.66, 13), point(bx + 3.04, by + 2.66, 13), point(bx + 3.04, by + 2.7, 13), point(bx + 2.68, by + 2.7, 13)], '#e8d9a8');  // ruban adhésif
  return { svg: s, hauteur: h + 36 };
}

// MP3 — Le chantier : cabane de chantier jaune, palette de pavés, tas de terre, cônes.
function chantier(bx, by) {
  let s = '';
  const tas = [[bx + 0.4, by + 2.0], [bx + 1.4, by + 2.0], [bx + 1.5, by + 2.8], [bx + 0.3, by + 2.8]];
  s += poly([point(...tas[0]), point(...tas[1]), point(bx + 1.0, by + 2.4, 22), point(...tas[0])], '#8a5a3b')
    + poly([point(...tas[1]), point(...tas[2]), point(bx + 1.0, by + 2.4, 22)], '#6f4529') + poly([point(...tas[2]), point(...tas[3]), point(bx + 1.0, by + 2.4, 22)], '#9c6a47');
  const x = bx + 0.3, y = by + 0.3, w = 1.6, d = 1.2, h = 36, Y = y + d, X = x + w;
  s += boite(x, y, w, d, h, '#f1c232');
  s += boite(x - 0.05, y - 0.05, w + 0.1, d + 0.1, 4, '#d9d9d9', { z: h });
  s += G(Y, x + 0.2, x + 0.6, 0, 26, '#6b5a2a') + fenetresGauche(Y, [[x + 0.85, x + 1.4]], 12, 26) + fenetresDroite(X, [[y + 0.3, y + 0.9]], 12, 26);
  s += boite(bx + 2.1, by + 0.5, 0.8, 0.8, 6, '#a07a4f') + boite(bx + 2.15, by + 0.55, 0.7, 0.7, 9, '#b9b2a6', { z: 6 }) + boite(bx + 2.15, by + 0.55, 0.7, 0.7, 9, '#a8a196', { z: 15 });
  for (const [cx, cy] of [[bx + 2.3, by + 1.9], [bx + 2.7, by + 2.4], [bx + 2.2, by + 2.8]]) {
    const [sx, sy] = point(cx, cy).split(',').map(Number);
    s += `<path d="M ${sx - 5} ${sy} L ${sx} ${sy - 16} L ${sx + 5} ${sy} Z" fill="#e8742c"/><rect x="${sx - 3}" y="${sy - 9}" width="6" height="2.5" fill="#fff"/>`;
  }
  return { svg: s, hauteur: h + 12 };
}

// Reconnaissance des végétaux — La serre (MP4 jusqu'au 26/11) : verre transparent, armature blanche, plantes à l'intérieur.
function serre(bx, by) {
  const x = bx + 0.3, y = by + 0.3, w = 2.4, d = 2.0, h = 34, Y = y + d, X = x + w;
  let s = poly([point(x, y), point(x + w, y), point(x + w, y + d), point(x, y + d)], '#7a5a3a');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const [sx, sy] = point(x + 0.35 + i * 0.55, y + 0.35 + j * 0.6, 6).split(',').map(Number);
    s += `<circle cx="${sx}" cy="${sy}" r="${6 + ((i + j) % 2) * 2}" fill="${(i + j) % 3 ? '#4f8a3c' : '#e58fb0'}"/>`;
  }
  s += boite(x, y, w, d, h, '#cfe9f2', { opacite: 0.5 });
  s += toit(x, y, w, d, h, 22, '#e2f4fa', '#cfe9f2', { opacite: 0.6, debord: 0.04 });
  for (let i = 0; i <= 4; i++) s += `<line x1="${point(x + (w * i) / 4, Y, 0).split(',')[0]}" y1="${point(x + (w * i) / 4, Y, 0).split(',')[1]}" x2="${point(x + (w * i) / 4, Y, h).split(',')[0]}" y2="${point(x + (w * i) / 4, Y, h).split(',')[1]}" stroke="#fff" stroke-width="2"/>`;
  for (let j = 0; j <= 3; j++) s += `<line x1="${point(X, y + (d * j) / 3, 0).split(',')[0]}" y1="${point(X, y + (d * j) / 3, 0).split(',')[1]}" x2="${point(X, y + (d * j) / 3, h).split(',')[0]}" y2="${point(X, y + (d * j) / 3, h).split(',')[1]}" stroke="#fff" stroke-width="2"/>`;
  s += G(Y, x + 0.95, x + 1.45, 0, 26, '#ffffff', 'fill-opacity=".55" stroke="#fff" stroke-width="2"');
  return { svg: s, hauteur: h + 30 };
}

// Le secrétariat : maison au toit bleu, drapeau.
function secretariat(bx, by) {
  const x = bx + 0.4, y = by + 0.4, w = 1.9, d = 1.7, h = 50, Y = y + d, X = x + w;
  let s = boite(x, y, w, d, h, '#ecdcc2');
  s += toit(x, y, w, d, h, 24, '#3a6f9a', '#ecdcc2');
  s += G(Y, x + 0.75, x + 1.15, 0, 28, '#3a6f9a') + fenetresGauche(Y, [[x + 0.15, x + 0.55], [x + 1.35, x + 1.75]], 14, 30) + fenetresDroite(X, [[y + 0.25, y + 0.75], [y + 1.0, y + 1.5]], 14, 30);
  s += G(Y, x + 0.55, x + 1.35, 34, 44, '#ffffff', 'stroke="#3a6f9a" stroke-width="1.5"');
  const [px, py] = point(bx + 2.65, by + 2.5).split(',').map(Number);
  s += `<line x1="${px}" y1="${py}" x2="${px}" y2="${py - 86}" stroke="#7b7b7b" stroke-width="2.5"/>
    <rect x="${px}" y="${py - 86}" width="10" height="16" fill="#2c4f9e"/><rect x="${px + 10}" y="${py - 86}" width="10" height="16" fill="#fff"/><rect x="${px + 20}" y="${py - 86}" width="10" height="16" fill="#d0343c"/>`;
  return { svg: s, hauteur: h + 34 };
}

// Le terrain de pétanque (espace de jeu en commun) : terrain sablé bordé de bois, boules et cochonnet,
// banc, grand platane qui fait de l'ombre, petit tableau des scores.
function petanque(bx, by) {
  const x = bx + 0.2, y = by + 0.35, w = 2.6, d = 1.6;
  let s = poly([point(x, y), point(x + w, y), point(x + w, y + d), point(x, y + d)], '#e2cf9f', 'stroke="#c9b27c" stroke-width="1"');
  // Bordures en bois.
  s += boite(x - 0.08, y - 0.08, w + 0.16, 0.08, 5, '#a0784f') + boite(x - 0.08, y + d, w + 0.16, 0.08, 5, '#a0784f');
  s += boite(x - 0.08, y, 0.08, d, 5, '#a0784f') + boite(x + w, y, 0.08, d, 5, '#a0784f');
  // Petites traces dans le sable.
  for (const [a, b] of [[0.5, 0.4], [1.2, 1.1], [1.9, 0.6], [2.2, 1.3], [0.9, 0.9]]) {
    const [px, py] = point(x + a, y + b).split(',').map(Number);
    s += `<ellipse cx="${px}" cy="${py}" rx="5" ry="2" fill="#cdb98a"/>`;
  }
  // Le cochonnet et les boules.
  const [kx, ky] = point(x + 2.0, y + 0.8, 2).split(',').map(Number);
  s += `<circle cx="${kx}" cy="${ky}" r="2.6" fill="#e0a43a" stroke="#9a6a1e" stroke-width=".8"/>`;
  for (const [a, b, c] of [[1.6, 0.6, '#b8bec4'], [1.75, 1.05, '#9aa2a9'], [2.35, 0.95, '#b8bec4'], [0.7, 0.8, '#8d959c']]) {
    const [px, py] = point(x + a, y + b, 4).split(',').map(Number);
    s += `<circle cx="${px}" cy="${py}" r="5" fill="${c}" stroke="#6b7278" stroke-width=".8"/><circle cx="${px - 1.6}" cy="${py - 1.8}" r="1.6" fill="#fff" opacity=".8"/>`;
  }
  // Banc (devant) et tableau des scores.
  s += boite(bx + 0.5, by + 2.35, 1.2, 0.25, 9, '#8a5a3b') + boite(bx + 0.5, by + 2.55, 1.2, 0.08, 18, '#7a4f33');
  const [tx, ty] = point(bx + 2.75, by + 2.45).split(',').map(Number);
  s += `<line x1="${tx - 9}" y1="${ty}" x2="${tx - 9}" y2="${ty - 36}" stroke="#7a4f33" stroke-width="2.5"/><line x1="${tx + 9}" y1="${ty}" x2="${tx + 9}" y2="${ty - 36}" stroke="#7a4f33" stroke-width="2.5"/>
    <rect x="${tx - 14}" y="${ty - 52}" width="28" height="20" rx="2" fill="#2f4a37" stroke="#7a4f33" stroke-width="2"/>
    <text x="${tx}" y="${ty - 38}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">13</text>`;
  // Le chêne, un peu en arrière du terrain (demande d'Anthony, 31/12/2026).
  const [ax, ay] = point(bx + 0.02, by - 0.65).split(',').map(Number);
  s += `<g transform="translate(${ax},${ay})">${dessinArbre('chene', 2, 0, 3)}</g>`;
  return { svg: s, hauteur: 54 };
}

export const STYLES = { entreprise, atelier, chantier, serre, secretariat, petanque, ...STYLES_ENTRETIEN };
export function dessinerBatiment(style, bx, by) { return (STYLES[style] ?? entreprise)(bx, by); }
