// Les outils de dessin en vue isométrique (la vue « en 3D vue de biais » des jeux de construction).
// Une case du terrain = un losange de 64 × 32. x va vers le bas à droite, y vers le bas à gauche, z vers le haut.
export const LARGEUR_CASE = 64, HAUTEUR_CASE = 32;

export const ecran = (x, y, z = 0) => [(x - y) * LARGEUR_CASE / 2, (x + y) * HAUTEUR_CASE / 2 - z];
export const point = (x, y, z = 0) => ecran(x, y, z).map(v => v.toFixed(1)).join(',');
export const poly = (points, couleur, attributs = '') => `<polygon points="${points.join(' ')}" fill="${couleur}" ${attributs}/>`;
export const echapper = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Assombrir (f < 1) ou éclaircir (f > 1) une couleur.
export function teinte(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)));
  return `#${c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}
// Mélanger deux couleurs (t = 0 → a, t = 1 → b).
export function melange(a, b, t) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map(s => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t));
  return `#${c.map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

const TRAIT = 'stroke="rgba(30,40,30,.18)" stroke-width="1" stroke-linejoin="round"';

// Une boîte : le dessus et les deux faces visibles (gauche plus claire, droite plus sombre).
export function boite(x, y, w, d, h, couleur, { z = 0, opacite = 1, dessus = couleur } = {}) {
  const o = opacite < 1 ? `fill-opacity="${opacite}"` : '';
  return poly([point(x, y + d, z), point(x + w, y + d, z), point(x + w, y + d, z + h), point(x, y + d, z + h)], teinte(couleur, 0.86), `${TRAIT} ${o}`)
    + poly([point(x + w, y, z), point(x + w, y + d, z), point(x + w, y + d, z + h), point(x + w, y, z + h)], teinte(couleur, 0.7), `${TRAIT} ${o}`)
    + poly([point(x, y, z + h), point(x + w, y, z + h), point(x + w, y + d, z + h), point(x, y + d, z + h)], dessus, `${TRAIT} ${o}`);
}

// Un rectangle peint sur la face gauche (plan y = Y) ou droite (plan x = X) d'une boîte : fenêtres, portes, panneaux.
export const surFaceGauche = (Y, x1, x2, z1, z2, couleur, attributs = '') => poly([point(x1, Y, z1), point(x2, Y, z1), point(x2, Y, z2), point(x1, Y, z2)], couleur, attributs);
export const surFaceDroite = (X, y1, y2, z1, z2, couleur, attributs = '') => poly([point(X, y1, z1), point(X, y2, z1), point(X, y2, z2), point(X, y1, z2)], couleur, attributs);

// Un toit à deux pentes, faîtage parallèle à x.
export function toit(x, y, w, d, h, hauteurToit, couleur, couleurMur, { debord = 0.12, opacite = 1 } = {}) {
  const o = opacite < 1 ? `fill-opacity="${opacite}"` : '';
  const x0 = x - debord, x1 = x + w + debord, ya = y - debord, yb = y + d + debord, ym = y + d / 2, hf = h + hauteurToit;
  return poly([point(x0, ya, h), point(x1, ya, h), point(x1, ym, hf), point(x0, ym, hf)], teinte(couleur, 1.12), `${TRAIT} ${o}`)
    + poly([point(x + w, y, h), point(x + w, y + d, h), point(x + w, ym, hf)], teinte(couleurMur, 0.7), `${TRAIT} ${o}`)
    + poly([point(x0, yb, h), point(x1, yb, h), point(x1, ym, hf), point(x0, ym, hf)], couleur, `${TRAIT} ${o}`);
}

// Une bande de chemin entre deux points du terrain.
export function chemin(x1, y1, x2, y2, largeur, couleur) {
  const lx = x2 - x1, ly = y2 - y1, l = Math.hypot(lx, ly) || 1;
  const nx = (-ly / l) * largeur / 2, ny = (lx / l) * largeur / 2;
  return poly([point(x1 + nx, y1 + ny), point(x2 + nx, y2 + ny), point(x2 - nx, y2 - ny), point(x1 - nx, y1 - ny)], couleur);
}

// Une étiquette toujours face à l'écran (nom d'un bâtiment, panneau).
export function etiquette(sx, sy, titre, sousTitre, couleur = '#1f2a1f') {
  const w = Math.max(titre.length * 8.5, (sousTitre ?? '').length * 6.6) + 24;
  const h = sousTitre ? 38 : 24;
  return `<g class="etiquette" transform="translate(${sx.toFixed(1)},${sy.toFixed(1)})">
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="9" fill="#fffdf6" stroke="${couleur}" stroke-width="2"/>
    <text x="0" y="${sousTitre ? -h + 16 : -8}" text-anchor="middle" font-weight="700" font-size="14" fill="${couleur}">${echapper(titre)}</text>
    ${sousTitre ? `<text x="0" y="-8" text-anchor="middle" font-size="11" fill="#4a5549">${echapper(sousTitre)}</text>` : ''}
    <path d="M -6 0 L 0 7 L 6 0 Z" fill="${couleur}"/>
  </g>`;
}
