// Le dos des cartes du Memory, module par module (idée 156, demande d'Anthony du 09/12/2026) :
//  - Reconnaissance des végétaux (RV) : SON motif (« Motif Carte.png » du dossier « 3 - Mémory reco »), comme dans l'Atelier ;
//    ce motif est réservé à ce module ;
//  - les autres modules : un dos dessiné en lien avec le module. Trois propositions par module (PROPOSITIONS) ;
//    CHOIX dit laquelle est utilisée. Aperçu de toutes les propositions : public/_apercu-dos-memory/index.html.
// Les dessins sont des images SVG (carte au format A6 : 105 × 148) ; texte en Segoe UI, comme partout.

export const MOTIF_VEGETAUX = 'images/memory/dos-vegetaux.png';

const POLICE = "font-family=\"'Segoe UI', Arial, sans-serif\"";
const BORDEAUX = '#7b1e2b', SAPIN = '#1e4d2b';
const svg = corps => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 105 148">${corps}</svg>`;
// Le titre, comme sur le motif d'Anthony : « Memory » en bordeaux, le nom du module en vert, sur un cartouche blanc.
const titre = (l1, l2, y = 62, fond = 'rgba(255,255,255,.88)') => `<rect x="9" y="${y}" width="87" height="27" rx="6" fill="${fond}"/>`
  + `<text x="52.5" y="${y + 12}" text-anchor="middle" ${POLICE} font-size="11.5" font-weight="700" font-style="italic" fill="${BORDEAUX}">Memory</text>`
  + `<text x="52.5" y="${y + 22.5}" text-anchor="middle" ${POLICE} font-size="7.2" font-weight="700" fill="${SAPIN}">${l1}${l2 ? ` ${l2}` : ''}</text>`;
const repete = (pas, f) => { let s = ''; for (let y = -pas; y < 148 + pas; y += pas) for (let x = -pas; x < 105 + pas; x += pas) s += f(x, y); return s; };
const feuille = (x, y, r = 0, c = '#9cc47a', t = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${t})" d="M0 0 C4 -3 9 -3 12 0 C9 3 4 3 0 0Z" fill="${c}"/>`;

// ——— MP1 · L'entreprise du paysage ———
const MP1 = [
  { nom: 'Plan de jardin', idee: 'Un plan vu de dessus, comme sur une étude de projet : pelouse, allée, massifs, arbres, maison.',
    svg: svg(`<rect width="105" height="148" fill="#f4efe1"/>${repete(8, (x, y) => `<path d="M${x} ${y}h8v8" fill="none" stroke="#e2dac4" stroke-width=".4"/>`)}`
      + '<rect x="10" y="10" width="40" height="28" fill="#c8603a" stroke="#8a3a1e" stroke-width="1.2"/><path d="M10 10l12 14h16l12-14z" fill="#d9774f"/><path d="M10 38l12-14h16l12 14z" fill="#b5532f"/><path d="M22 24h16" stroke="#7a2e14" stroke-width="1.2"/>'
      + '<rect x="8" y="96" width="89" height="42" rx="4" fill="#9cc47a"/><path d="M30 38 C30 70 75 70 75 100 L75 148" fill="none" stroke="#e8dcc0" stroke-width="9"/>'
      + '<path d="M30 38 C30 70 75 70 75 100 L75 148" fill="none" stroke="#c9b48a" stroke-width=".6" stroke-dasharray="2 2"/>'
      + [[78, 20, 9], [92, 40, 6], [16, 112, 8], [40, 128, 6], [92, 118, 7], [60, 18, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3f7d3a" stroke="#2a5a26" stroke-width=".8"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#5f9d52"/>`).join('')
      + '<path d="M8 96 q10 -8 20 0 q10 8 20 0" fill="none" stroke="#c76b8f" stroke-width="3" stroke-linecap="round"/>'
      + titre("L'entreprise", 'du paysage', 60)) },
  { nom: 'Casques et feuilles', idee: 'Le métier : un casque de chantier et une feuille, sur un fond de petits casques et feuilles répétés.',
    svg: svg('<rect width="105" height="148" fill="#fdf7e7"/>' + repete(21, (x, y) => `<g opacity=".28"><path transform="translate(${x + 3} ${y + 12})" d="M0 0a7 7 0 0 1 14 0h2v2h-18v-2z" fill="#e8a33a"/>${feuille(x + 12, y + 4, -30, '#6aa84f', .8)}</g>`)
      + '<g transform="translate(52.5 40)"><path d="M-24 6 a24 22 0 0 1 48 0 h6 v6 h-60 v-6z" fill="#f2b632" stroke="#b9821c" stroke-width="1.2"/><rect x="-4" y="-16" width="8" height="22" rx="3" fill="#f7c95a"/></g>'
      + `${feuille(40, 118, -20, '#3f7d3a', 2.4)}${feuille(52, 112, -60, '#5f9d52', 1.8)}` + titre("L'entreprise", 'du paysage', 64)) },
  { nom: 'Carnet du paysagiste', idee: 'Une page de carnet quadrillé avec un tampon « Entreprise du paysage », un crayon et un mètre.',
    svg: svg(`<rect width="105" height="148" fill="#fff"/>${repete(6, (x, y) => `<path d="M${x} ${y}h6M${x} ${y}v6" stroke="#cfe0ef" stroke-width=".35"/>`)}`
      + '<path d="M14 0v148" stroke="#e7a3a3" stroke-width=".8"/>' + [8, 24, 40, 56, 72, 88, 104, 120, 136].map(y => `<circle cx="6" cy="${y}" r="2" fill="#ddd"/>`).join('')
      + `<g transform="translate(60 32) rotate(-12)"><circle r="20" fill="none" stroke="${SAPIN}" stroke-width="1.6"/><circle r="15.5" fill="none" stroke="${SAPIN}" stroke-width=".6"/>`
      + `<text y="-6" text-anchor="middle" ${POLICE} font-size="4.6" font-weight="700" fill="${SAPIN}">ENTREPRISE</text><text y="9" text-anchor="middle" ${POLICE} font-size="4.6" font-weight="700" fill="${SAPIN}">DU PAYSAGE</text>${feuille(-6, 1, 0, SAPIN, 1)}</g>`
      + '<g transform="translate(22 128) rotate(-35)"><rect width="56" height="6" fill="#f2b632"/><path d="M56 0l8 3-8 3z" fill="#e3c9a0"/><rect x="-5" width="5" height="6" fill="#d77"/></g>'
      + '<rect x="70" y="104" width="30" height="7" fill="#f6d34a" stroke="#b8961c" stroke-width=".5"/>' + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${72 + i * 5} 104v${i % 2 ? 2 : 3.5}" stroke="#333" stroke-width=".4"/>`).join('')
      + titre("L'entreprise", 'du paysage', 64)) },
];

// ——— MP2 · L'atelier mécanique ———
const engrenage = (x, y, r, dents, c) => { let d = ''; for (let i = 0; i < dents; i++) { const a = (i / dents) * 360; d += `<rect x="${-r * .14}" y="${-r - r * .22}" width="${r * .28}" height="${r * .3}" fill="${c}" transform="rotate(${a})"/>`; } return `<g transform="translate(${x} ${y})">${d}<circle r="${r}" fill="${c}"/><circle r="${r * .38}" fill="#2b3640"/></g>`; };
const cle = (x, y, r, c = '#c9d1d8') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-2.5" y="0" width="5" height="34" rx="2" fill="${c}"/><path d="M-7 -6 a8 8 0 1 0 14 0 l-3 4 h-8z" fill="${c}"/></g>`;
const MP2 = [
  { nom: 'Engrenages', idee: 'Des engrenages qui s’emboîtent et une clé plate, sur un fond gris acier.',
    svg: svg(`<rect width="105" height="148" fill="#34414d"/>${repete(10, (x, y) => `<circle cx="${x + 5}" cy="${y + 5}" r=".7" fill="#4a5a68"/>`)}`
      + engrenage(30, 30, 16, 10, '#e8a33a') + engrenage(64, 22, 10, 8, '#c9d1d8') + engrenage(78, 118, 18, 11, '#c9d1d8') + engrenage(40, 122, 10, 8, '#e8a33a') + cle(84, 40, 30)
      + titre("L'atelier", 'mécanique', 62)) },
  { nom: 'Panneau d’outils', idee: 'Le panneau perforé de l’atelier, avec les outils accrochés : clé, tournevis, marteau, bougie.',
    svg: svg(`<rect width="105" height="148" fill="#c9a274"/>${repete(7, (x, y) => `<circle cx="${x + 3.5}" cy="${y + 3.5}" r=".9" fill="#8a6a44"/>`)}`
      + cle(20, 12, 0, '#9aa6b0') + '<g transform="translate(50 10)"><rect x="-3" width="6" height="18" rx="2" fill="#d33"/><rect x="-1" y="18" width="2" height="22" fill="#9aa6b0"/></g>'
      + '<g transform="translate(80 12)"><rect x="-1.8" width="3.6" height="40" fill="#8a5a3b"/><rect x="-9" y="-2" width="18" height="8" rx="1" fill="#55606a"/></g>'
      + '<g transform="translate(26 104)"><rect x="-4" y="0" width="8" height="12" fill="#eee"/><rect x="-5" y="12" width="10" height="5" fill="#9aa6b0"/><rect x="-3" y="17" width="6" height="10" fill="#c9d1d8"/><path d="M0 27v5h3" stroke="#9aa6b0" stroke-width="1.2" fill="none"/></g>'
      + '<g transform="translate(76 100) rotate(20)"><path d="M0 0h6v24l-3 8-3-8z" fill="#9aa6b0"/><rect x="-1" y="-14" width="8" height="14" rx="2" fill="#2a7ac9"/></g>'
      + titre("L'atelier", 'mécanique', 62)) },
  { nom: 'Plan technique', idee: 'Un « plan bleu » d’ingénieur : la bougie et un engrenage dessinés au trait blanc, avec les cotes.',
    svg: svg(`<rect width="105" height="148" fill="#1f4f86"/>${repete(10, (x, y) => `<path d="M${x} ${y}h10M${x} ${y}v10" stroke="#3a6aa3" stroke-width=".35"/>`)}`
      + '<g fill="none" stroke="#fff" stroke-width=".9"><rect x="44" y="10" width="17" height="10"/><path d="M42 20h21v6h-21zM46 26h13v16h-13zM50 42h5v6h-5zM52.5 48v5h4"/>'
      + '<path d="M36 10v38M34 10h4M34 48h4" stroke-width=".5"/></g>'
      + `<text x="31" y="31" ${POLICE} font-size="4" fill="#fff" transform="rotate(-90 31 31)" text-anchor="middle">38 mm</text>`
      + '<g fill="none" stroke="#fff" stroke-width=".9" transform="translate(52 118)"><circle r="16"/><circle r="6"/><circle r="20" stroke-dasharray="3 2"/><path d="M-26 0h52M0 -26v52" stroke-width=".4" stroke-dasharray="4 1 1 1"/></g>'
      + titre("L'atelier", 'mécanique', 62, 'rgba(255,255,255,.92)')) },
];

// ——— MP3 · La création de jardin (thème donné par Anthony le 09/12/2026 : « pas uniquement un chantier ») ———
const arbuste = (x, y, t = 1, c = '#3f7d3a') => `<g transform="translate(${x} ${y}) scale(${t})"><rect x="-1" y="-10" width="2" height="10" fill="#7a5230"/><circle cy="-14" r="8" fill="${c}"/><circle cx="-4" cy="-17" r="3" fill="#6aa84f"/></g>`;
const fleur = (x, y, c = '#e05a8a', r = 2.2) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${r}" r="${r * .75}" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .6}" fill="#f6d34a"/></g>`;
const etiquette = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-.5" y="-2" width="1" height="10" fill="#c9a274"/><rect x="-4" y="-6" width="8" height="5" rx="1" fill="#fff" stroke="#999" stroke-width=".3"/></g>`;
const MP3 = [
  { nom: 'Plantation d’un arbre', idee: 'Un jeune arbre mis en terre, vu en coupe : le trou, la motte et les racines, le tuteur, la bêche.',
    svg: svg('<rect width="105" height="148" fill="#dff0f7"/><rect y="62" width="105" height="86" fill="#8b6a48"/><rect y="62" width="105" height="8" fill="#5e4630"/>'
      + repete(9, (x, y) => (y > 70 ? `<circle cx="${x + 3}" cy="${y + 4}" r=".8" fill="#6f5136"/>` : ''))
      + '<path d="M26 62 q26 46 53 0z" fill="#6b4a2f"/><circle cx="52.5" cy="80" r="12" fill="#4a3220"/>'
      + '<path d="M46 86 q-6 6 -10 12 M52 90 v12 M59 86 q6 6 10 11 M44 80 q-8 1 -12 5 M61 80 q8 1 12 5" stroke="#d9c1a0" stroke-width="1" fill="none"/>'
      + '<rect x="50.5" y="26" width="4" height="56" fill="#7a5230"/><rect x="62" y="22" width="2" height="76" fill="#d1b183"/><path d="M54.5 40 h7.5 M54.5 54 h7.5" stroke="#3f7d3a" stroke-width="1.4"/>'
      + '<circle cx="52.5" cy="20" r="15" fill="#3f7d3a"/><circle cx="40" cy="26" r="9" fill="#4f8d45"/><circle cx="65" cy="26" r="9" fill="#4f8d45"/><circle cx="47" cy="14" r="5" fill="#6aa84f"/>'
      + '<g transform="translate(14 44) rotate(-10)"><rect x="-1.2" width="2.4" height="40" fill="#8a5a3b"/><rect x="-5" y="-4" width="10" height="4" rx="2" fill="#8a5a3b"/><path d="M-5 40 h10 v10 q-5 5 -10 0z" fill="#9aa6b0"/></g>'
      + titre('Création', 'de jardin', 94)) },
  { nom: 'Avant / après', idee: 'À gauche le terrain nu avec les piquets et le cordeau ; à droite le jardin créé : pelouse, massif fleuri, arbre.',
    svg: svg('<rect width="52.5" height="148" fill="#a98158"/>' + repete(7, (x, y) => (x < 50 ? `<circle cx="${x + 3}" cy="${y + 3}" r=".9" fill="#8b6a48"/>` : ''))
      + '<rect x="52.5" width="52.5" height="148" fill="#8cc56f"/>' + [14, 38].map(x => `<rect x="${x}" y="18" width="2" height="16" fill="#e8dcc0"/><rect x="${x}" y="108" width="2" height="16" fill="#e8dcc0"/>`).join('')
      + '<path d="M15 22 H39 V112 H15z" fill="none" stroke="#fff" stroke-width=".7" stroke-dasharray="2 1.5"/>'
      + '<path d="M60 112 q20 -14 40 0 v20 h-40z" fill="#6b4a2f"/>' + [[66, 116, '#e05a8a'], [74, 112, '#f6d34a'], [82, 115, '#9b6ad6'], [90, 112, '#e05a8a'], [96, 118, '#f6d34a'], [70, 124, '#9b6ad6'], [86, 124, '#e05a8a']].map(([x, y, c]) => fleur(x, y, c)).join('')
      + arbuste(80, 46, 1.6) + '<path d="M52.5 0 V148" stroke="#fff" stroke-width="1.2" stroke-dasharray="4 3"/>'
      + `<text x="26" y="12" text-anchor="middle" ${POLICE} font-size="6" font-weight="700" fill="#fff">avant</text><text x="79" y="12" text-anchor="middle" ${POLICE} font-size="6" font-weight="700" fill="${SAPIN}">après</text>`
      + titre('Création', 'de jardin', 62)) },
  { nom: 'Massif en création', idee: 'Un massif tout juste planté : jeunes arbustes avec leur étiquette, paillage, bordure en pierres, brouette de terre.',
    svg: svg('<rect width="105" height="148" fill="#f1f6ea"/><rect y="104" width="105" height="44" fill="#6b4a2f"/>' + repete(4, (x, y) => (y > 104 ? `<rect x="${x + 1}" y="${y + 1}" width="2.2" height=".9" fill="#b5875a" transform="rotate(${(x * 7 + y) % 60} ${x + 2} ${y + 1.5})"/>` : ''))
      + arbuste(18, 104, 1.1) + arbuste(42, 104, 1.4, '#2f6a2a') + arbuste(68, 104, 1.2) + arbuste(92, 104, 1.0, '#4f8d45') + etiquette(26, 100) + etiquette(52, 100) + etiquette(76, 100)
      + [10, 30, 50, 70, 90].map(x => `<rect x="${x - 9}" y="128" width="18" height="8" rx="4" fill="#b9b2a6" stroke="#8f877a" stroke-width=".5"/>`).join('')
      + '<g transform="translate(78 30)"><path d="M-16 -8 h24 l-4 10 h-18z" fill="#2f7d3a"/><path d="M-15 -8 q10 -7 22 0" fill="#6b4a2f"/><circle cx="-6" cy="5" r="4" fill="#333"/><path d="M8 -8 l10 -4" stroke="#555" stroke-width="1.4"/></g>'
      + `${fleur(14, 20, '#e05a8a', 3)}${fleur(28, 14, '#f6d34a', 3)}` + titre('Création', 'de jardin', 46)) },
];

// ——— MP4 · L'entretien du jardin (thème donné par Anthony le 09/12/2026) ———
const pot = (x, y, t = 1) => `<g transform="translate(${x} ${y}) scale(${t})"><path d="M-6 0h12l-2 10h-8z" fill="#d9773a"/><rect x="-7" y="-2" width="14" height="3" fill="#e88a4a"/>${feuille(0, -3, -60, '#3f7d3a', .9)}${feuille(0, -3, -120, '#5f9d52', .9)}</g>`;
const cisaille = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 L26 -4 L27 -1 L2 3z" fill="#c9d1d8" stroke="#6e7a84" stroke-width=".5"/><path d="M0 0 L26 4 L27 1 L2 -3z" fill="#aeb8c0" stroke="#6e7a84" stroke-width=".5"/><rect x="-20" y="-6" width="20" height="3.5" rx="1.5" fill="#d6262b" transform="rotate(8)"/><rect x="-20" y="2.5" width="20" height="3.5" rx="1.5" fill="#d6262b" transform="rotate(-8)"/><circle r="1.6" fill="#555"/></g>`;
const AUTOMNE = ['#d9773a', '#c94f2a', '#e8b13a', '#a8541f'];
const MP4 = [
  { nom: 'Taille de la haie', idee: 'Une haie taillée bien droite, la cisaille à haie et les petites feuilles coupées qui tombent.',
    svg: svg('<rect width="105" height="148" fill="#e3f1f8"/><rect y="134" width="105" height="14" fill="#8cc56f"/><rect x="2" y="80" width="101" height="56" rx="3" fill="#3f7d3a"/>'
      + repete(7, (x, y) => (y > 80 && y < 132 && x > 0 && x < 100 ? feuille(x + 1, y + 4, (x * 13 + y * 7) % 180, (x + y) % 14 ? '#2f6a2a' : '#5f9d52', .6) : ''))
      + '<path d="M2 80 h101" stroke="#6aa84f" stroke-width="1.6"/>' + cisaille(34, 22, 12)
      + [[62, 30, 20], [70, 40, 80], [58, 48, 140], [76, 26, 200], [66, 56, 60], [80, 50, 300]].map(([x, y, r]) => feuille(x, y, r, '#5f9d52', .7)).join('')
      + titre('Entretien', 'de jardin', 62)) },
  { nom: 'Les quatre saisons', idee: 'L’entretien toute l’année : fleurs du printemps, arrosage de l’été, feuilles de l’automne, taille de l’hiver.',
    svg: svg('<rect width="52.5" height="74" fill="#e9f5d9"/><rect x="52.5" width="52.5" height="74" fill="#fff3c4"/><rect y="74" width="52.5" height="74" fill="#f6e0c8"/><rect x="52.5" y="74" width="52.5" height="74" fill="#e6eef5"/>'
      + [[12, 22, '#e05a8a'], [26, 14, '#f6d34a'], [38, 26, '#9b6ad6'], [18, 38, '#f6d34a'], [34, 44, '#e05a8a']].map(([x, y, c]) => fleur(x, y, c, 3)).join('')
      + '<circle cx="90" cy="14" r="7" fill="#f6c32a"/><g transform="translate(70 34)"><path d="M-9 -6 h14 v12 h-14z" fill="#2f7d9a"/><path d="M5 -2 L16 -10 l1.5 2 L7 2z" fill="#2f7d9a"/><path d="M-9 -3 q-5 3 0 7" fill="none" stroke="#25657d" stroke-width="1.6"/></g>' + [[88, 30], [92, 36], [86, 40]].map(([x, y]) => `<path d="M${x} ${y} q1.5 3 0 4 q-1.5 -1 0 -4z" fill="#5aa6d8"/>`).join('')
      + [[10, 96, 20], [24, 110, 120], [38, 100, 250], [16, 124, 300], [34, 130, 60], [44, 118, 160]].map(([x, y, r], i) => feuille(x, y, r, AUTOMNE[i % 4], 1.1)).join('')
      + '<path d="M78 146 V104 M78 120 l-10 -10 M78 112 l9 -9 M68 110 l-4 -6 M87 103 l3 -6" stroke="#6b4a2f" stroke-width="1.6" fill="none" stroke-linecap="round"/>' + [[62, 90], [94, 96], [70, 136], [96, 128], [90, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff" stroke="#b8c7d6" stroke-width=".4"/>`).join('')
      + titre('Entretien', 'de jardin', 60.5)) },
  { nom: 'Râteau et feuilles mortes', idee: 'Le ramassage des feuilles à l’automne : la pelouse, les feuilles mortes, le râteau et le tas de feuilles.',
    svg: svg('<rect width="105" height="148" fill="#8cc56f"/>' + [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${i * 15}" width="15" height="148" fill="${i % 2 ? '#9bd07e' : '#8cc56f'}"/>`).join('')
      + [[12, 14, 30], [30, 30, 120], [80, 12, 200], [92, 34, 80], [20, 100, 260], [60, 22, 160], [44, 8, 310], [10, 128, 40]].map(([x, y, r], i) => feuille(x, y, r, AUTOMNE[i % 4], 1.4)).join('')
      + '<path d="M66 112 q16 -16 36 0 v10 h-36z" fill="#c94f2a"/>' + [[70, 110, 20], [78, 104, 150], [88, 102, 260], [96, 108, 70], [84, 112, 330], [74, 116, 200]].map(([x, y, r], i) => feuille(x, y, r, AUTOMNE[(i + 1) % 4], 1.3)).join('')
      + '<g transform="translate(40 96) rotate(28)"><rect x="-1.4" y="-60" width="2.8" height="62" fill="#8a5a3b"/><rect x="-14" y="0" width="28" height="3" rx="1" fill="#55606a"/>' + [-12, -8, -4, 0, 4, 8, 12].map(x => `<rect x="${x - .5}" y="3" width="1" height="7" fill="#55606a"/>`).join('') + '</g>'
      + titre('Entretien', 'de jardin', 50)) },
];

export const PROPOSITIONS = { MP1, MP2, MP3, MP4 };
export const NOMS_MODULES = { MP1: "MP1 · L'entreprise du paysage", MP2: "MP2 · L'atelier mécanique", MP3: 'MP3 · La création de jardin', MP4: "MP4 · L'entretien du jardin", RV: 'Reconnaissance des végétaux' };
// Les dos choisis par Anthony (09/12/2026) : MP1 « Plan de jardin », MP2 « Plan technique », MP3 « Plantation d’un arbre »,
// MP4 « Taille de la haie ». Les autres propositions restent visibles dans l'aperçu (public/_apercu-dos-memory).
export const CHOIX = { MP1: 0, MP2: 2, MP3: 0, MP4: 0 };

// L'image du dos pour un module : une adresse (motif d'Anthony) ou une image SVG ; null = dos simple vert (module inconnu).
export const enDataUrl = code => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(code)}`;
export function dosDuModule(categorie) {
  if (categorie === 'RV') return MOTIF_VEGETAUX;
  const p = PROPOSITIONS[categorie];
  return p ? enDataUrl(p[CHOIX[categorie] ?? 0].svg) : null;
}
