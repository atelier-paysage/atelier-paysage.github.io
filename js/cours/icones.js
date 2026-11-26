// Pictogrammes de la version Imagée des cours, dessinés en formes simples (64 × 64), dans le style du site.
// Un pictogramme = une idée. Les couleurs gardent toujours le même sens : vert = juste / à faire, rouge = attention.
// Plus tard, avec l'accord d'Anthony, on pourra les remplacer par ceux de la banque ARASAAC.

const svg = corps => `<svg viewBox="0 0 64 64" aria-hidden="true">${corps}</svg>`;
const BOIS = '#7a5230', VERT = '#5f9a40', VERT_F = '#3f6e2a', BOURGEON = '#9a6a34', ROUGE = '#d0343c', GRIS = '#8d8578';

export const ICONES = {
  secateur: svg(`<path d="M30 34 L14 58" stroke="${ROUGE}" stroke-width="7" stroke-linecap="round"/><path d="M34 34 L50 58" stroke="#c9302c" stroke-width="7" stroke-linecap="round"/>
    <path d="M30 36 C22 22 26 8 36 4 C38 14 36 26 34 36 Z" fill="#b8c4cc"/><path d="M34 36 C42 24 44 12 40 6 C34 14 31 26 30 36 Z" fill="#8a979f"/><circle cx="32" cy="35" r="3.5" fill="#444"/>`),
  scie: svg(`<path d="M8 40 L48 18 L54 28 L14 50 Z" fill="#b8c4cc"/><path d="M8 40 l4 4 l2-5 l4 3 l2-5 l4 3 l2-5 l4 3 l2-5 l4 3 l2-5 l4 3 l2-5" stroke="#6a767d" stroke-width="2" fill="none"/>
    <path d="M48 18 L58 12 L62 22 L54 28 Z" fill="#c9932b"/>`),
  gants: svg(`<path d="M18 58 L18 30 C18 26 24 26 24 30 L24 18 C24 14 30 14 30 18 L30 14 C30 10 36 10 36 14 L36 18 C36 14 42 14 42 18 L42 36 L48 30 C51 27 55 31 52 34 L40 52 L40 58 Z" fill="#f2c14e" stroke="#c9932b" stroke-width="2"/>`),
  lunettes: svg(`<path d="M6 30 L58 30" stroke="#444" stroke-width="3"/><rect x="8" y="28" width="20" height="14" rx="6" fill="#bfe3f0" stroke="#444" stroke-width="3"/><rect x="36" y="28" width="20" height="14" rx="6" fill="#bfe3f0" stroke="#444" stroke-width="3"/>`),
  rameau: svg(`<path d="M32 62 L32 10" stroke="${BOIS}" stroke-width="5" stroke-linecap="round"/><path d="M29 12 C29 6 31 2 32 0 C33 2 35 6 35 12 Z" fill="${BOURGEON}"/>
    <path d="M34 26 C42 16 56 18 60 24 C52 32 40 32 34 26 Z" fill="${VERT}"/><path d="M30 42 C22 32 8 34 4 40 C12 48 24 48 30 42 Z" fill="${VERT}"/>`),
  bourgeon_terminal: svg(`<path d="M32 62 L32 26" stroke="${BOIS}" stroke-width="6" stroke-linecap="round"/><path d="M25 30 C24 16 30 6 32 2 C34 6 40 16 39 30 Z" fill="${BOURGEON}" stroke="${VERT_F}" stroke-width="2"/>
    <circle cx="32" cy="16" r="15" fill="none" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="5 3"/>`),
  bourgeon_axillaire: svg(`<path d="M22 62 L22 4" stroke="${BOIS}" stroke-width="6" stroke-linecap="round"/><path d="M24 34 L36 28" stroke="${VERT_F}" stroke-width="3"/>
    <path d="M36 28 C44 16 58 18 62 24 C54 34 42 34 36 28 Z" fill="${VERT}"/><ellipse cx="28" cy="26" rx="4" ry="6.5" transform="rotate(30 28 26)" fill="${BOURGEON}"/>
    <circle cx="28" cy="26" r="11" fill="none" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="5 3"/>`),
  feuille: svg(`<path d="M8 50 C10 22 34 8 58 8 C58 34 40 56 12 54 Z" fill="${VERT}"/><path d="M10 52 C24 38 40 24 56 10" stroke="${VERT_F}" stroke-width="2.5" fill="none"/>`),
  bois_mort: svg(`<path d="M10 52 C22 40 36 30 52 20 L58 26 L50 14 L60 16" fill="none" stroke="${GRIS}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 42 L18 30" stroke="${GRIS}" stroke-width="5" stroke-linecap="round"/>`),
  forme: svg(`<rect x="29" y="48" width="6" height="12" fill="${BOIS}"/><circle cx="32" cy="30" r="22" fill="${VERT}"/><circle cx="24" cy="22" r="7" fill="#8cc46a"/>
    <path d="M6 30 A26 26 0 0 1 58 30" fill="none" stroke="#2f5228" stroke-width="2" stroke-dasharray="4 3"/>`),
  fleurs: svg(`<g transform="translate(32 30)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-12" rx="7" ry="11" transform="rotate(${a})" fill="#e58fb0"/>`).join('')}<circle r="7" fill="#f6d04a"/></g>
    <path d="M32 44 L32 62" stroke="${VERT_F}" stroke-width="4"/>`),
  printemps: svg(`<circle cx="32" cy="32" r="28" fill="#eaf5d3"/><g transform="translate(32 30)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="5" ry="8" transform="rotate(${a})" fill="#f6c1d4"/>`).join('')}<circle r="5" fill="#f6d04a"/></g>
    <path d="M14 52 C20 44 26 46 32 52 C38 46 44 44 50 52" stroke="${VERT}" stroke-width="3" fill="none"/>`),
  ete: svg(`<circle cx="32" cy="32" r="28" fill="#fff4cc"/><circle cx="32" cy="32" r="11" fill="#f6b21e"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M32 12 L32 17" transform="rotate(${a} 32 32)" stroke="#f6b21e" stroke-width="4" stroke-linecap="round"/>`).join('')}`),
  hiver: svg(`<circle cx="32" cy="32" r="28" fill="#e4f1fb"/>${[0, 60, 120].map(a => `<path d="M32 12 L32 52 M26 16 L32 22 L38 16 M26 48 L32 42 L38 48" transform="rotate(${a} 32 32)" stroke="#5b97dc" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join('')}`),
  apres_fleurs: svg(`<circle cx="32" cy="32" r="28" fill="#f3f0ea"/><g transform="translate(22 26)">${[0, 90, 180, 270].map(a => `<ellipse cx="0" cy="-6" rx="3.5" ry="5.5" transform="rotate(${a})" fill="#c9a8b5" opacity=".7"/>`).join('')}<circle r="3" fill="#b8a050"/></g>
    <path d="M36 40 L54 40 M48 34 L54 40 L48 46" stroke="#555" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M14 50 L52 50" stroke="#9a8f86" stroke-width="2" stroke-dasharray="3 3"/>`),
  coupe_biais: svg(`<path d="M24 62 L24 22 L40 12 L40 62 Z" fill="${BOIS}"/><path d="M24 22 L40 12" stroke="#e8c88a" stroke-width="3"/><ellipse cx="45" cy="30" rx="4" ry="6.5" transform="rotate(30 45 30)" fill="${BOURGEON}"/>
    <path d="M12 30 L54 4" stroke="${VERT_F}" stroke-width="2.5" stroke-dasharray="5 3"/>`),
  coupe_plate: svg(`<path d="M24 62 L24 16 L40 16 L40 62 Z" fill="${BOIS}"/><path d="M24 16 L40 16" stroke="#e8c88a" stroke-width="3"/><path d="M28 16 C26 22 30 24 28 30" stroke="#5b97dc" stroke-width="3" fill="none"/>
    <circle cx="32" cy="13" r="4" fill="#5b97dc"/>`),
  oeil_exterieur: svg(`<path d="M20 62 L20 6" stroke="${BOIS}" stroke-width="6" stroke-linecap="round"/><ellipse cx="27" cy="30" rx="4" ry="7" transform="rotate(35 27 30)" fill="${BOURGEON}"/>
    <path d="M32 26 L54 14 M46 12 L54 14 L50 22" stroke="${VERT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  grosse_branche: svg(`<path d="M6 44 C20 40 40 34 58 24" stroke="${BOIS}" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M30 37 L34 52" stroke="#e8c88a" stroke-width="2.5"/>`),
  brouette: svg(`<path d="M8 22 L44 22 L38 40 L14 40 Z" fill="#3a6f9a"/><path d="M14 40 L40 40 L56 30" stroke="#444" stroke-width="3" fill="none"/><circle cx="18" cy="48" r="7" fill="#444"/><circle cx="18" cy="48" r="2.5" fill="#aaa"/>
    <path d="M14 22 C14 14 22 14 22 20 C24 12 34 12 34 20 C36 14 44 16 42 22" fill="${VERT}"/>`),
  arbuste: svg(`<rect x="29" y="44" width="6" height="16" fill="${BOIS}"/><circle cx="22" cy="36" r="13" fill="${VERT_F}"/><circle cx="42" cy="36" r="13" fill="${VERT_F}"/><circle cx="32" cy="26" r="16" fill="${VERT}"/>`),
  haie: svg(`<path d="M4 52 L4 26 C4 18 60 18 60 26 L60 52 Z" fill="${VERT}"/><path d="M4 52 L60 52" stroke="${VERT_F}" stroke-width="4"/><circle cx="16" cy="24" r="6" fill="#8cc46a"/><circle cx="40" cy="22" r="6" fill="#8cc46a"/>`),
  juste: svg(`<circle cx="32" cy="32" r="28" fill="#2e7d32"/><path d="M18 33 L28 43 L46 22" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  faux: svg(`<circle cx="32" cy="32" r="28" fill="${ROUGE}"/><path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`),
  attention: svg(`<path d="M32 4 L62 58 L2 58 Z" fill="#f6d04a" stroke="#c9302c" stroke-width="4" stroke-linejoin="round"/><path d="M32 22 L32 40" stroke="#222" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="49" r="3.5" fill="#222"/>`),
  // — Plantation —
  beche: svg(`<path d="M32 4 L32 38" stroke="${BOIS}" stroke-width="5" stroke-linecap="round"/><path d="M24 4 L40 4" stroke="${BOIS}" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 38 L42 38 L42 54 C42 60 22 60 22 54 Z" fill="#9aa6ad" stroke="#6a767d" stroke-width="2"/>`),
  brouette_vide: svg(`<path d="M8 22 L44 22 L38 40 L14 40 Z" fill="#3a6f9a"/><path d="M14 40 L40 40 L56 30" stroke="#444" stroke-width="3" fill="none"/><circle cx="18" cy="48" r="7" fill="#444"/>`),
  arrosoir: svg(`<path d="M14 26 L40 26 L42 54 L12 54 Z" fill="#5fa04a"/><path d="M40 32 L58 18 L60 22" stroke="#5fa04a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M14 30 C4 30 4 46 12 46" stroke="#3f7a32" stroke-width="4" fill="none"/><circle cx="60" cy="26" r="1.8" fill="#5b97dc"/><circle cx="62" cy="32" r="1.8" fill="#5b97dc"/><circle cx="57" cy="34" r="1.8" fill="#5b97dc"/>`),
  seau: svg(`<path d="M12 22 L52 22 L46 58 L18 58 Z" fill="#9aa6ad"/><ellipse cx="32" cy="22" rx="20" ry="5" fill="#5b97dc"/><path d="M12 22 C12 4 52 4 52 22" stroke="#555" stroke-width="2.5" fill="none"/>
    <rect x="24" y="14" width="16" height="10" rx="3" fill="#5e4026"/>`),
  chaussures: svg(`<path d="M8 48 L8 24 L26 24 L28 38 L54 42 C60 44 60 52 54 52 L8 52 Z" fill="#3a3a3a"/><path d="M8 46 L56 46" stroke="#f2c14e" stroke-width="3"/><rect x="8" y="24" width="18" height="6" fill="#555"/>`),
  dos_droit: svg(`<circle cx="30" cy="10" r="6" fill="#333"/><path d="M30 16 L30 36 M30 36 L20 46 L24 60 M30 36 L40 46 L36 60 M30 22 L44 30" stroke="#333" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44 30 L48 58" stroke="${BOIS}" stroke-width="3"/><path d="M42 56 L54 56 L52 62 L44 62 Z" fill="#9aa6ad"/><path d="M38 12 L50 12" stroke="#2e7d32" stroke-width="3"/>`),
  motte: svg(`<rect x="18" y="20" width="28" height="34" rx="6" fill="#5e4026"/><path d="M22 30 C16 38 14 46 14 54 M42 28 C48 36 50 46 50 54" stroke="#d9c0a0" stroke-width="2" fill="none"/>
    <rect x="30" y="4" width="4" height="18" fill="${BOIS}"/><circle cx="32" cy="6" r="6" fill="${VERT}"/>`),
  fosse: svg(`<rect x="0" y="22" width="64" height="42" fill="#b98a5e"/><path d="M10 22 L16 56 L48 56 L54 22 Z" fill="#5e4026"/><path d="M4 18 L60 18" stroke="${VERT}" stroke-width="4"/>`),
  paillage: svg(`<rect x="0" y="36" width="64" height="28" fill="#b98a5e"/><path d="M2 36 Q32 28 62 36 L62 42 Q32 34 2 42 Z" fill="#d9822b"/>
    <rect x="29" y="12" width="6" height="26" fill="${BOIS}"/><circle cx="32" cy="12" r="10" fill="${VERT}"/>`),
  desherber: svg(`<rect x="0" y="44" width="64" height="20" fill="#b98a5e"/><path d="M20 44 C18 30 12 26 8 24 M20 44 C22 30 30 26 34 22" stroke="${VERT}" stroke-width="3" fill="none"/>
    <path d="M44 14 L52 44" stroke="${BOIS}" stroke-width="4"/><path d="M36 10 L54 10" stroke="${BOIS}" stroke-width="4" stroke-linecap="round"/><path d="M48 44 L58 44 L56 50 L50 50 Z" fill="#9aa6ad"/>`),
  collet: svg(`<rect x="0" y="34" width="64" height="30" fill="#b98a5e"/><rect x="29" y="6" width="6" height="30" fill="${BOIS}"/><path d="M32 36 C26 44 20 50 14 58 M32 36 C38 44 44 50 50 58 M32 36 L32 60" stroke="#5e4026" stroke-width="3" fill="none"/>
    <path d="M18 34 L46 34" stroke="#f2c14e" stroke-width="4"/>`),
  fleche: svg(`<path d="M8 32 L50 32 M38 18 L52 32 L38 46" stroke="#555" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
};

export const icone = nom => ICONES[nom] ?? '';
