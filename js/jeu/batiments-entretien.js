// Le bâtiment « Entretien du jardin » (demande d'Anthony, 26/11) : trois formes proposées, avec devant un tracteur
// tondeuse et un taille-haie accroché sur la façade. Même règles que batiments.js : carré de 3 × 3 cases depuis
// (bx, by), on dessine de l'arrière vers l'avant, et chaque fonction rend { svg, hauteur }.
import { boite, toit, surFaceGauche as G, surFaceDroite as Dr, point, poly, teinte } from './iso.js';

const VITRE = '#8fc1de';
const xy = (x, y, z = 0) => point(x, y, z).split(',').map(Number);
const roue = (x, y, z, r) => { const [sx, sy] = xy(x, y, z); return `<ellipse cx="${sx}" cy="${sy}" rx="${r}" ry="${r * 0.8}" fill="#2b2b2b"/><ellipse cx="${sx}" cy="${sy}" rx="${r * 0.4}" ry="${r * 0.32}" fill="#c9c9c9"/>`; };

// Un tracteur tondeuse (capot vers +x), coin arrière gauche en (tx, ty).
export function tracteurTondeuse(tx, ty, couleur = '#3f8f3a') {
  let s = roue(tx + 0.14, ty, 6, 6.5) + roue(tx + 0.66, ty + 0.04, 4, 4.5);                 // roues du côté caché
  s += boite(tx + 0.05, ty + 0.02, 0.72, 0.5, 3, '#5a5a5a', { z: 2 });                       // plateau de coupe
  s += boite(tx, ty + 0.04, 0.76, 0.42, 8, couleur, { z: 5 });                               // châssis
  s += boite(tx + 0.44, ty + 0.08, 0.32, 0.34, 8, couleur, { z: 13 });                       // capot
  s += boite(tx + 0.74, ty + 0.12, 0.03, 0.26, 4, '#f1c232', { z: 15 });                     // phares
  s += boite(tx + 0.04, ty + 0.1, 0.24, 0.3, 4, '#222', { z: 13 }) + boite(tx + 0.02, ty + 0.1, 0.05, 0.3, 11, '#222', { z: 13 }); // siège
  const [a, b] = xy(tx + 0.42, ty + 0.25, 16), [c, d] = xy(tx + 0.36, ty + 0.25, 28);
  s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#333" stroke-width="2"/><ellipse cx="${c}" cy="${d}" rx="5" ry="2.5" fill="none" stroke="#222" stroke-width="2"/>`;
  s += roue(tx + 0.14, ty + 0.48, 6, 6.5) + roue(tx + 0.66, ty + 0.46, 4, 4.5);              // roues de devant (visibles)
  return s;
}

// Un taille-haie accroché à plat sur la façade gauche (y = Y), de x = a à a + 0.62, à la hauteur z.
export function tailleHaie(Y, a, z) {
  const [x1, y1] = xy(a, Y + 0.01, z), [x2, y2] = xy(a + 0.4, Y + 0.01, z), [x3, y3] = xy(a + 0.62, Y + 0.01, z);
  const [cx, cy] = xy(a + 0.45, Y + 0.01, z + 9);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8d959c" stroke-width="4" stroke-linecap="round"/>`
    + `<line x1="${x1}" y1="${y1 + 2}" x2="${x2}" y2="${y2 + 2}" stroke="#5f666c" stroke-width="2" stroke-dasharray="2 2"/>`
    + `<line x1="${x2}" y1="${y2}" x2="${x3}" y2="${y3}" stroke="#e8742c" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M ${x2 + 3} ${y2 - 2} Q ${cx} ${cy - 6} ${x3 - 3} ${y3 - 2}" fill="none" stroke="#2b2b2b" stroke-width="2.5"/>`
    + `<circle cx="${cx}" cy="${cy - 2}" r="1.8" fill="#555"/>`;                               // crochet
}

const brouette = (bx, by) => {
  const [rx, ry] = xy(bx + 0.62, by + 0.2, 4);
  return boite(bx + 0.18, by + 0.06, 0.06, 0.04, 7, '#555') + boite(bx + 0.18, by + 0.32, 0.06, 0.04, 7, '#555')
    + boite(bx + 0.15, by, 0.45, 0.4, 9, '#3a6f9a', { z: 7, dessus: '#6b4a2f' })
    + `<circle cx="${rx}" cy="${ry}" r="4.5" fill="#2b2b2b"/>`
    + `<line x1="${xy(bx, by + 0.05, 12)[0]}" y1="${xy(bx, by + 0.05, 12)[1]}" x2="${xy(bx + 0.2, by + 0.05, 14)[0]}" y2="${xy(bx + 0.2, by + 0.05, 14)[1]}" stroke="#7a4f33" stroke-width="2"/>`
    + `<line x1="${xy(bx, by + 0.35, 12)[0]}" y1="${xy(bx, by + 0.35, 12)[1]}" x2="${xy(bx + 0.2, by + 0.35, 14)[0]}" y2="${xy(bx + 0.2, by + 0.35, 14)[1]}" stroke="#7a4f33" stroke-width="2"/>`;
};

const planches = (Y, x1, x2, h, pas = 0.16) => {
  let s = '';
  for (let a = x1 + pas; a < x2 - 0.02; a += pas) { const [p, q] = xy(a, Y, 0), [r, t] = xy(a, Y, h); s += `<line x1="${p}" y1="${q}" x2="${r}" y2="${t}" stroke="rgba(60,35,15,.35)" stroke-width="1"/>`; }
  return s;
};

// 1 — Le hangar en bois : bardage bois, toit vert à deux pentes, grande porte ouverte d'où sort le tracteur.
function hangar(bx, by) {
  const x = bx + 0.3, y = by + 0.25, w = 2.3, d = 1.75, h = 40, Y = y + d, X = x + w;
  let s = boite(x, y, w, d, h, '#b07a4a');
  s += planches(Y, x, X, h);
  s += toit(x, y, w, d, h, 24, '#4f7f3a', '#b07a4a');
  s += G(Y, x + 0.95, x + 2.0, 0, 32, '#3b2a1c');                                               // porte ouverte (intérieur sombre)
  s += G(Y, x + 0.9, x + 0.95, 0, 34, '#7a4f33') + G(Y, x + 2.0, x + 2.05, 0, 34, '#7a4f33') + G(Y, x + 0.9, x + 2.05, 32, 35, '#7a4f33');
  s += Dr(X, y + 0.5, y + 1.2, 16, 30, VITRE, 'stroke="#fff" stroke-width="1.5"');
  s += tailleHaie(Y, x + 0.12, 22);
  s += tracteurTondeuse(x + 1.15, Y + 0.12);
  return { svg: s, hauteur: h + 34 };
}

// 2 — La remise avec auvent : petit garage en briques et, à côté, un auvent ouvert qui abrite deux tracteurs.
function remise(bx, by) {
  const x = bx + 0.25, y = by + 0.3, w = 1.35, d = 1.9, h = 42, Y = y + d, X = x + w;
  let s = boite(x, y, w, d, h, '#b5654a');
  for (let z = 6; z < h; z += 6) s += G(Y, x, X, z, z + 0.6, 'rgba(255,255,255,.35)');           // joints des briques
  s += toit(x, y, w, d, h, 20, '#5d6b74', '#b5654a');
  s += G(Y, x + 0.3, x + 1.05, 0, 30, '#e9e2d0') + G(Y, x + 0.3, x + 1.05, 14, 15, '#c9c0aa');   // porte de garage
  s += tailleHaie(Y, x + 0.35, 34);
  // L'auvent : deux poteaux au fond, deux devant, un toit en pente.
  const a0 = X, a1 = X + 1.25, z1 = 34, z2 = 28;
  s += boite(a1 - 0.06, y, 0.06, 0.06, z2, '#7a4f33');
  s += tracteurTondeuse(a0 + 0.2, y + 0.15, '#3f8f3a') + tracteurTondeuse(a0 + 0.2, y + 1.0, '#c0392b');
  s += boite(a1 - 0.06, Y - 0.06, 0.06, 0.06, z2, '#7a4f33');
  s += poly([point(a0, y, z1), point(a1, y, z2), point(a1, Y, z2), point(a0, Y, z1)], '#8a9aa3', 'fill-opacity=".55" stroke="#6b7a83" stroke-width="1.5"');
  // Le souffleur posé contre le mur.
  s += boite(x - 0.0, Y + 0.05, 0.25, 0.2, 12, '#e8742c');
  return { svg: s, hauteur: h + 30 };
}

// 3 — Le chalet de jardinier : petit chalet en bois au toit pentu, un appentis pour les outils, brouette et tracteur.
function chalet(bx, by) {
  const x = bx + 0.35, y = by + 0.3, w = 1.5, d = 1.35, h = 34, Y = y + d, X = x + w;
  let s = boite(x, y, w, d, h, '#c99a62');
  s += planches(Y, x, X, h, 0.12);
  s += toit(x, y, w, d, h, 30, '#8a4b2f', '#c99a62');
  s += G(Y, x + 0.55, x + 0.95, 0, 26, '#7a4f33') + G(Y, x + 0.15, x + 0.45, 14, 24, VITRE, 'stroke="#fff" stroke-width="1.5"');
  s += G(Y, x + 0.12, x + 0.48, 11, 13, '#5e8f3a');                                               // jardinière sous la fenêtre
  s += tailleHaie(Y, x + 0.95, 18);
  // L'appentis (côté droit) : toit qui descend, outils rangés dessous.
  const a1 = X + 0.7;
  s += boite(X, y + 0.1, 0.7, 0.05, 22, '#a0784f');
  for (const [k, c] of [[0.15, '#7a4f33'], [0.3, '#8d959c'], [0.45, '#7a4f33']]) s += boite(X + k, y + 0.2, 0.03, 0.03, 20, c);
  s += boite(a1 - 0.05, Y - 0.15, 0.05, 0.05, 18, '#7a4f33');
  s += poly([point(X, y + 0.05, h - 4), point(a1, y + 0.05, 18), point(a1, Y - 0.1, 18), point(X, Y - 0.1, h - 4)], '#8a4b2f');
  s += brouette(bx + 0.4, by + 2.25);
  s += tracteurTondeuse(bx + 1.75, by + 2.05);
  return { svg: s, hauteur: h + 40 };
}

export const STYLES_ENTRETIEN = { hangar, remise, chalet };
