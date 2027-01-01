// Le DÉCOR du Memory, en aplats du site (idée 337, Anthony, 01/01/2027) : ciel, collines, brouette fleurie et
// jardinière. Formes simples, face claire et face foncée, sans trait noir.
// LE PERSONNAGE est à part (personnageMemory) : quand les élèves auront créé le leur (projet d'Anthony), c'est cette
// seule fonction qu'il faudra changer pour afficher le leur à la place.
const P = (d, c) => `<path d="${d}" fill="${c}"/>`, C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const R = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const E = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const G = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;

const nuage = E(0, 0, 70, 22, '#fff') + C(-20, -16, 26, '#fff') + C(20, -20, 32, '#fff') + E(10, 8, 58, 13, '#e4f3fa');
const FOND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMax slice">${
  R(0, 0, 1000, 625, '#cfeaf6') + C(880, 90, 90, '#ffe999') + C(880, 90, 58, '#ffd34d') + G(90, 330, 1, nuage) + G(690, 330, 0.7, nuage)
  + P('M0 430Q180 330 380 420T780 400T1000 420V625H0z', '#b5dc92') + P('M0 500Q260 430 520 490T1000 470V625H0z', '#97c96f')
  + P('M0 568Q300 530 620 566T1000 550V625H0z', '#5f9f4d')}</svg>`;
export const fondMemory = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(FOND)}")`;

const fleur = (x, y, a, b) => G(x, y, 1.15, [0, 60, 120, 180, 240, 300].map((r, i) => `<ellipse cy="-8" rx="5" ry="8" transform="rotate(${r})" fill="${i % 2 ? a : b}"/>`).join('') + C(0, 0, 5, '#ffd34d'));
export const BROUETTE = `<svg viewBox="-54 -98 150 112" aria-hidden="true">${
  P('M-50 -52Q-2 -76 48 -52z', '#8a5a34') + fleur(-38, -68, '#ffd34d', '#ffe999') + fleur(-14, -80, '#fff', '#e4f3fa') + fleur(8, -76, '#a678d4', '#8455b5') + fleur(30, -64, '#ffd34d', '#ffe999')
  + P('M44 -50L92 -62V-56L44 -42z', '#b98a4a') + R(26, -14, 7, 24, '#96692f') + P('M-52 -52H50L32 -12H-34z', '#e8552f') + P('M6 -52H50L32 -12H6z', '#c23f1d')
  + C(-34, -4, 15, '#4b5a60') + C(-34, -4, 7, '#cfd8dc')}</svg>`;

// La jardinière au chapeau de paille (elle ne lève plus le bras : demande d'Anthony, 01/01/2027).
const JARDINIERE = `<svg viewBox="-46 -128 92 128" aria-hidden="true">${
  P('M-36 0Q-38 -54 0 -56Q38 -54 36 0z', '#fff3dc') + P('M12 -55Q38 -50 36 0H22V-34z', '#f0dfbd') + P('M-22 0V-34H22V0z', '#3f7a3c') + P('M4 0V-34H22V0z', '#2f6230')
  + R(-20, -54, 6, 22, '#3f7a3c') + R(14, -54, 6, 22, '#2f6230') + R(-7, -66, 14, 14, '#c98a60')
  + C(0, -82, 22, '#e8b48c') + P('M0 -104A22 22 0 0 1 0 -60Q14 -82 0 -104', '#d99f74')
  + P('M-24 -84Q-26 -58 -16 -54Q-18 -74 -14 -88zM24 -84Q26 -58 16 -54Q18 -74 14 -88z', '#6b4226')
  + E(0, -95, 40, 8, '#ffd34d') + P('M-21 -96Q-19 -122 0 -122Q19 -122 21 -96z', '#ffd34d') + P('M3 -122Q19 -122 21 -96H6z', '#e9b52f') + R(-21, -101, 42, 6, '#e8552f')
  + C(-8, -81, 2.4, '#4b3324') + C(8, -81, 2.4, '#4b3324') + P('M-7 -74Q0 -66 7 -74z', '#fff')}</svg>`;
export const personnageMemory = () => JARDINIERE;
