// Les dessins du bilan de la semaine (idée 327, 31/12/2026, demande d'Anthony : « plus jolies », une dizaine par question).
// Dessinés pour le site, dans son style : des aplats de couleur, sans contour. Rien n'est téléchargé.
// Chaque choix : { cle, nom, dessin, ton } ; ton = 1 (ça va bien), 0 (entre les deux), -1 (difficile).
// Le « ton » n'est jamais montré à l'élève. Il sert à prévenir le professeur (voir bilan.js).
const svg = d => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${d}</svg>`;

// ——— Les visages ———
const OEIL = '#3d3a35', ROUGE = '#c9605a', BLANC = '#ffffff';
const yeux = (y = 28, r = 3.4) => `<circle cx="23" cy="${y}" r="${r}" fill="${OEIL}"/><circle cx="41" cy="${y}" r="${r}" fill="${OEIL}"/>`;
const trait = (d, couleur = OEIL, e = 3.4) => `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
const joues = c => `<circle cx="16" cy="37" r="4.2" fill="${c}"/><circle cx="48" cy="37" r="4.2" fill="${c}"/>`;
const visage = (fond, ombre, d) => svg(`<circle cx="32" cy="32" r="27" fill="${fond}"/><path d="M59 32a27 27 0 0 1-50 14.200a30 30 0 0 0 43-32.300A27 27 0 0 1 59 32z" fill="${ombre}"/>${d}`);

export const HUMEURS = [
  { cle: 'joie', nom: 'De la joie', ton: 1, dessin: visage('#ffd35c', '#f6bd3a',
    trait('M18 28q5-7 10 0M36 28q5-7 10 0') + joues('#f79a63') + `<path d="M19 37h26a13 13 0 0 1-26 0z" fill="${OEIL}"/><path d="M24 46a13 13 0 0 0 16 0a9 9 0 0 0-16 0z" fill="${ROUGE}"/>`) },
  { cle: 'fierte', nom: 'De la fierté', ton: 1, dessin: visage('#ffc56b', '#f2ab45',
    yeux(29) + trait('M22 40q10 9 20 0') + joues('#f28a5b') + '<path d="M32 3l3.700 7.500 8.300 1.200-6 5.800 1.400 8.200L32 21.800l-7.400 3.900 1.400-8.200-6-5.800 8.300-1.200z" fill="#e2574c"/>') },
  { cle: 'bonne-humeur', nom: 'De la bonne humeur', ton: 1, dessin: visage('#ffe07a', '#f7ca50', yeux() + trait('M21 38q11 12 22 0') + joues('#f9ab72')) },
  { cle: 'calme', nom: 'Du calme', ton: 1, dessin: visage('#a9dba0', '#8cc983',
    trait('M18 28q5 5 10 0M36 28q5 5 10 0') + trait('M25 41q7 5 14 0') + joues('#e9b48e')) },
  { cle: 'ca-va', nom: 'Ça va', ton: 0, dessin: visage('#f3dc9a', '#e4c878', yeux() + trait('M23 42h18')) },
  { cle: 'ennui', nom: 'De l’ennui', ton: 0, dessin: visage('#cfc8b8', '#b8b09e',
    `<path d="M17 27h12a6 6 0 0 1-12 0zM35 27h12a6 6 0 0 1-12 0z" fill="${BLANC}"/><path d="M20 27h6a3 3 0 0 1-6 0zM38 27h6a3 3 0 0 1-6 0z" fill="${OEIL}"/>` + trait('M16 27h14M34 27h14') + trait('M25 44q8-4 15 0')) },
  { cle: 'deception', nom: 'De la déception', ton: -1, dessin: visage('#e8b98a', '#d7a26f',
    yeux(31) + trait('M17 25l9-3M47 25l-9-3') + trait('M23 46q9-8 18 0')) },
  { cle: 'stress', nom: 'Du stress', ton: -1, dessin: visage('#c9b6e6', '#b19ad6',
    `<circle cx="23" cy="28" r="6" fill="${BLANC}"/><circle cx="41" cy="28" r="6" fill="${BLANC}"/>` + yeux(28, 2.6) + trait('M20 44l4-4 4 4 4-4 4 4 4-4 4 4') + '<path d="M51 12c4 6 5 8 5 10a5 5 0 0 1-10 0c0-2 1-4 5-10z" fill="#62b4e6"/>') },
  { cle: 'tristesse', nom: 'De la tristesse', ton: -1, dessin: visage('#a5cdec', '#86b6dc',
    yeux(30) + trait('M17 25l9-4M47 25l-9-4') + trait('M23 46q9-9 18 0') + '<path d="M44 35c4 6 5 8 5 10a5 5 0 0 1-10 0c0-2 1-4 5-10z" fill="#3f8fcf"/>') },
  { cle: 'colere', nom: 'De la colère', ton: -1, dessin: visage('#f08a72', '#dd6c55',
    yeux(31) + trait('M17 22l11 5M47 22l-11 5', OEIL, 4) + trait('M23 46q9-8 18 0')) },
];

// ——— La motivation : des images du jardin et du chantier ———
const TERRE = '<path d="M8 52q24-9 48 0v3a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#9a6b43"/>';
export const MOTIVATIONS = [
  { cle: 'a-fond', nom: 'À fond !', ton: 1, dessin: svg('<path d="M32 3c10 8 13 19 11 33H21C19 22 22 11 32 3z" fill="#c6d6e2"/><path d="M32 3c4 3.200 7 7 9 11H23c2-4 5-7.800 9-11z" fill="#e2574c"/><path d="M21 27l-9 11v9l10-6zM43 27l9 11v9l-10-6z" fill="#c9453b"/><circle cx="32" cy="23" r="5.500" fill="#5aa9dc"/><path d="M24 38h16l-2 5H26z" fill="#8a8f98"/><path d="M26 44h12c0 7-3 11-6 17-3-6-6-10-6-17z" fill="#f7a53a"/><path d="M29 44h6c0 4-1.500 6-3 9-1.500-3-3-5-3-9z" fill="#ffe07a"/>') },
  { cle: 'envie-apprendre', nom: 'Envie d’apprendre', ton: 1, dessin: svg('<path d="M32 5a19 19 0 0 1 11 34.500c-2 1.600-3 3.500-3 6.500H24c0-3-1-4.900-3-6.500A19 19 0 0 1 32 5z" fill="#ffd35c"/><path d="M32 5a19 19 0 0 1 11 34.500c-2 1.600-3 3.500-3 6.500h-5c0-14 9-22 5-39a19 19 0 0 0-8-2z" fill="#f6bd3a"/><path d="M32 41c-8-2-10-8-9-14 6 1 9 5 9 14zM32 36c0-8 3-12 9-13 1 7-2 11-9 13z" fill="#5d9c47"/><rect x="24" y="48" width="16" height="5" rx="2" fill="#8a8f98"/><path d="M26 55h12a6 5 0 0 1-12 0z" fill="#6d727b"/>') },
  { cle: 'but', nom: 'J’ai un but', ton: 1, dessin: svg('<circle cx="29" cy="35" r="25" fill="#e2574c"/><circle cx="29" cy="35" r="18" fill="#fff6ea"/><circle cx="29" cy="35" r="11" fill="#e2574c"/><circle cx="29" cy="35" r="4.500" fill="#fff6ea"/><path d="M28 33.500L47 14l3 3-19.500 19.500z" fill="#6b4a2f"/><path d="M45 9l9-7 1 7 7 1-7 9-8-1-2-1z" fill="#4f9a4a"/>') },
  { cle: 'avance', nom: 'J’avance bien', ton: 1, dessin: svg(TERRE + '<path d="M30 53c0-14 0-22 1-32h3c-1 10-1 18-1 32z" fill="#4c8a3c"/><path d="M32 26C20 26 14 19 13 8c12 0 19 7 19 18z" fill="#74b85a"/><path d="M33 21c0-10 6-16 17-17 0 11-6 17-17 17z" fill="#5d9c47"/><path d="M31 42c-9 0-14-4-15-12 9 0 15 4 15 12zM33 38c0-7 5-11 14-11 0 8-5 12-14 11z" fill="#8bcb6d"/>') },
  { cle: 'dehors', nom: 'J’aime être dehors', ton: 1, dessin: svg('<g fill="#f7a53a"><path d="M29 2h6l-3 9zM8 12l4-4 5 8zM56 12l-4-4-5 8zM2 31v6l9-3zM62 31v6l-9-3z"/></g><circle cx="32" cy="32" r="17" fill="#ffd35c"/><path d="M2 48q15-13 31-4t29-3v16a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#74b85a"/><path d="M2 55q18-9 32-3t28-2v7a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#5d9c47"/>') },
  { cle: 'selon-les-jours', nom: 'Ça dépend des jours', ton: 0, dessin: svg('<circle cx="23" cy="23" r="15" fill="#ffd35c"/><path d="M18 54a12 12 0 0 1 0-24 16 16 0 0 1 30-1 12.500 12.500 0 0 1 0 25z" fill="#dfe8ee"/><path d="M18 54a12 12 0 0 1-11-8c14 4 34 3 50-10a12.500 12.500 0 0 1-9 18z" fill="#c3d2dc"/>') },
  { cle: 'coup-de-pouce', nom: 'Besoin d’un coup de pouce', ton: 0, dessin: svg('<path d="M25 29c5-6 7-12 7-21 0-6 11-5 11 4 0 6-2 10-3 14h13a5 5 0 0 1 3 9 5 5 0 0 1-1 9 5 5 0 0 1-3 8 5 5 0 0 1-4 7H34c-4 0-6-2-9-3z" fill="#f2b98a"/><path d="M56 35a5 5 0 0 1-1 9 5 5 0 0 1-3 8 5 5 0 0 1-4 7H34c-4 0-6-2-9-3v-5c10 4 22 2 31-16z" fill="#e2a071"/><rect x="6" y="27" width="17" height="32" rx="4" fill="#4f9a4a"/><circle cx="14.500" cy="52" r="2.600" fill="#cfe8c4"/>') },
  { cle: 'au-ralenti', nom: 'Au ralenti', ton: -1, dessin: svg('<path d="M4 54c0-5 5-6 12-6h26c4 0 5-3 5-9v-9a7 7 0 0 1 14 0c0 16-6 26-20 26H7c-2 0-3-1-3-2z" fill="#e6c48f"/><path d="M50 25l-4-12M57 25l3-12" stroke="#e6c48f" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="12" r="2.800" fill="#c79d62"/><circle cx="60" cy="12" r="2.800" fill="#c79d62"/><circle cx="56" cy="31" r="2" fill="#3d3a35"/><circle cx="26" cy="33" r="18" fill="#b9744a"/><circle cx="26" cy="33" r="12.500" fill="#d6935f"/><circle cx="26" cy="33" r="7.500" fill="#b9744a"/><circle cx="26" cy="33" r="3" fill="#f0c99e"/>') },
  { cle: 'envie-de-rien', nom: 'Envie de rien', ton: -1, dessin: svg('<path d="M30 42c0-14-1-26 9-28 8-1 11 5 11 11h-3.500c0-5-2-8-7-7.500C32 19 33.500 30 33.500 42z" fill="#8a8a55"/><path d="M48 23c7 3 8 10 5 17-6-3-9-9-5-17z" fill="#b98f5a"/><path d="M47 24c-7 1-10 7-9 13 6 0 11-6 9-13z" fill="#cda56c"/><path d="M31 34c-8-2-14 1-16 8 7 2 13-1 16-8z" fill="#a9a060"/><path d="M15 41h34l-4 18a3 3 0 0 1-3 2H22a3 3 0 0 1-3-2z" fill="#c8693f"/><path d="M12 38h40v7H12z" fill="#dd7f52"/>') },
  { cle: 'envie-arreter', nom: 'Envie d’arrêter', ton: -1, dessin: svg('<path d="M14 50V14a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v36z" fill="#8a5d3b"/><path d="M19 50V14h26v36z" fill="#3f4a55"/><path d="M19 14l17 5v37l-17-6z" fill="#c48a58"/><circle cx="31.500" cy="36" r="2.300" fill="#ffd35c"/><path d="M6 50h52v5H6z" fill="#a9a294"/>') },
];

// ——— L'énergie ———
const pile = (couleur, niveau) => svg(`<rect x="24" y="3" width="16" height="7" rx="2.500" fill="#6d727b"/><rect x="15" y="8" width="34" height="53" rx="7" fill="#8a8f98"/><rect x="20" y="13" width="24" height="43" rx="4" fill="#eef1f0"/>${niveau ? `<rect x="20" y="${56 - niveau}" width="24" height="${niveau}" rx="4" fill="${couleur}"/>` : ''}`);
export const ENERGIES = [
  { cle: 'pleine-forme', nom: 'En pleine forme', ton: 1, dessin: pile('#5fae4c', 43) },
  { cle: 'a-revendre', nom: 'De l’énergie à revendre', ton: 1, dessin: svg('<circle cx="32" cy="32" r="28" fill="#4a7fb5"/><path d="M37 5L15 36h14l-4 23 24-33H34z" fill="#ffd35c"/><path d="M49 26L25 59l3-17 11-16z" fill="#f6bd3a"/>') },
  { cle: 'elan', nom: 'De l’élan', ton: 1, dessin: svg('<path d="M33 3c2 10 18 17 18 35a19 19 0 0 1-38 1c0-9 5-14 8-20 2 3 3 5 4 8 5-6 8-14 8-24z" fill="#ee6a3c"/><path d="M33 23c1 7 10 11 10 20a11 11 0 0 1-22 0c0-5 3-8 5-11 1 2 2 3 2 5 3-4 5-8 5-14z" fill="#f7a53a"/><path d="M32 39c1 4 5 5 5 9a5 5 0 0 1-10 0c0-4 4-5 5-9z" fill="#ffe07a"/>') },
  { cle: 'force', nom: 'La force d’un chêne', ton: 1, dessin: svg('<path d="M27 40h10l3 20H24z" fill="#8a5d3b"/><path d="M32 40h5l3 20h-6z" fill="#70492d"/><circle cx="17" cy="30" r="13" fill="#5d9c47"/><circle cx="47" cy="30" r="13" fill="#4c8a3c"/><circle cx="32" cy="19" r="16" fill="#74b85a"/><circle cx="32" cy="34" r="12" fill="#5d9c47"/><circle cx="24" cy="17" r="5" fill="#8bcb6d"/>') },
  { cle: 'bien-dormi', nom: 'J’ai bien dormi', ton: 1, dessin: svg('<rect x="4" y="16" width="6" height="42" rx="3" fill="#8a5d3b"/><rect x="54" y="32" width="6" height="26" rx="3" fill="#8a5d3b"/><rect x="8" y="42" width="48" height="10" fill="#a8774d"/><rect x="11" y="31" width="17" height="11" rx="5" fill="#ffffff"/><path d="M24 42c0-8 5-12 12-12h13a7 7 0 0 1 7 7v7H24z" fill="#5aa9dc"/><path d="M24 42c0-4 1-7 3-9 4 3 6 6 6 11h-9z" fill="#d6ecf8"/><circle cx="46" cy="12" r="8" fill="#ffd35c"/>') },
  { cle: 'moyenne', nom: 'Moyenne', ton: 0, dessin: pile('#f2b23a', 22) },
  { cle: 'pause', nom: 'Besoin d’une pause', ton: 0, dessin: svg('<path d="M20 20c-5-6 4-8 0-15M32 20c-5-6 4-8 0-15" stroke="#c3d2dc" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M44 30h6a9 9 0 0 1 0 18h-7v-5h7a4 4 0 0 0 0-8h-6z" fill="#3f8a78"/><path d="M7 26h38v20a11 11 0 0 1-11 11H18A11 11 0 0 1 7 46z" fill="#52a592"/><path d="M7 26h38v6H7z" fill="#7a4b2c"/>') },
  { cle: 'mal-dormi', nom: 'J’ai mal dormi', ton: -1, dessin: svg('<circle cx="32" cy="32" r="28" fill="#3d4f7c"/><path d="M36 10a22 22 0 1 0 17 33A19 19 0 0 1 36 10z" fill="#ffe07a"/><path d="M39 17h10v3l-6 7h6v3.500H38.500v-3l6-7H39zM50 30h7v2.500l-4 5h4V40h-7.500v-2.500l4-5H50z" fill="#d6ecf8"/>') },
  { cle: 'courbatures', nom: 'Des courbatures', ton: -1, dessin: svg('<g transform="rotate(-38 32 32)"><rect x="3" y="20" width="58" height="24" rx="12" fill="#eebc8c"/><rect x="21" y="20" width="22" height="24" fill="#f9e0c4"/><g fill="#d99e69"><circle cx="27" cy="27" r="1.900"/><circle cx="37" cy="27" r="1.900"/><circle cx="32" cy="32" r="1.900"/><circle cx="27" cy="37" r="1.900"/><circle cx="37" cy="37" r="1.900"/></g></g>') },
  { cle: 'a-plat', nom: 'À plat', ton: -1, dessin: pile('#e2574c', 7) },
];

// Les anciens bilans (avant l'idée 327) notaient un numéro de 1 à 5 : on retrouve le dessin le plus proche.
const ANCIENS = {
  humeur: ['tristesse', 'deception', 'ca-va', 'bonne-humeur', 'joie'],
  motivation: ['envie-de-rien', 'au-ralenti', 'selon-les-jours', 'avance', 'a-fond'],
  energie: ['a-plat', 'mal-dormi', 'moyenne', 'a-revendre', 'elan'],
};
export const ECHELLES = [
  { cle: 'humeur', titre: 'Mon humeur', aide: 'Cette semaine, j’ai surtout ressenti…', choix: HUMEURS },
  { cle: 'motivation', titre: 'Ma motivation', aide: 'Cette semaine, pour travailler…', choix: MOTIVATIONS },
  { cle: 'energie', titre: 'Mon énergie', aide: 'Cette semaine, côté énergie…', choix: ENERGIES },
];
export const versCle = (echelle, valeur) => (typeof valeur === 'number' ? ANCIENS[echelle]?.[valeur - 1] ?? null : valeur ?? null);
export const choixDe = (echelle, valeur) => ECHELLES.find(e => e.cle === echelle)?.choix.find(c => c.cle === versCle(echelle, valeur)) ?? null;

// ——— Les forces : pour des élèves de CAPa jardinier paysagiste ———
// Les huit premières phrases d'origine sont gardées mot pour mot : elles servent de repère dans les bilans déjà faits.
export const FORCES = [
  ['Au travail', ['J’ai été à l’heure', 'Mon matériel était prêt', 'J’ai fini mon travail', 'J’ai suivi les consignes', 'J’ai gardé ma concentration', 'J’ai recommencé après une erreur']],
  ['Sur le chantier', ['J’ai porté mes EPI', 'J’ai rangé le chantier', 'J’ai nettoyé mes outils', 'J’ai fait attention à la sécurité des autres', 'J’ai travaillé malgré le froid ou la pluie', 'J’ai soigné la finition', 'J’ai réussi un geste nouveau', 'J’ai reconnu un végétal']],
  ['Avec les autres', ['J’ai aidé quelqu’un', 'J’ai travaillé en équipe', 'J’ai écouté les autres', 'J’ai parlé avec respect', 'J’ai demandé de l’aide']],
  ['Pour moi', ['J’ai posé une question', 'J’ai pris une initiative', 'J’ai gardé mon calme', 'J’ai laissé mon téléphone rangé', 'J’ai révisé mes cours']],
];
