// Les dessins du duel de questions, en aplats du site : face claire, face foncée, sans trait noir (idées 336 et 337,
// choix d'Anthony du 01/01/2027 : « Le grand décor »). Tout est dessiné ici, aucune image d'Internet.
// Trois batailles : les écureuils et leur noisette, les grenouilles sur leur nénuphar, les abeilles sur leur fleur.
// Repères : un animal a les pieds en 0,0 et regarde vers la droite ; la scène fait 900 × 470 (de y = -70 à y = 400).
// Le personnage à côté du nom : jeux/personnages.js, commun à tous les jeux.
// Les animaux et leurs habits : duel-habits.js. Ils n'ont aucun accessoire tant que l'élève n'en a pas choisi.
import { DEGRADE, animalHabille, cercle, deux, pl, suite } from './duel-habits.js';
const ell = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const h01 = k => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };   // un « hasard » toujours pareil

// ——— Les trois décors ———
const AUTOMNE = ['#d9722e', '#e59a35', '#c9542b'];
const fl = (x, y, s, a, c) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C4-8 14-8 20 0 14 7 4 7 0 0Z" fill="${c}"/>`;
const nua = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${ell(0, 0, 36, 13, '#fff') + cercle(-11, -10, 15, '#fff') + cercle(12, -8, 11, '#fff')}</g>`;
const arbreP = (x, y, s, c, f) => `<g transform="translate(${x} ${y}) scale(${s})">${deux('M-8 0L-6-70H6L8 0Z', '#b98a4a', '#8f6630', -4, 0)}${deux('M0-156C40-156 56-118 46-90 38-62 0-62 0-62 0-62-38-62-46-90-56-118-40-156 0-156Z', c, f, -16, -4)}</g>`;
const fleurP = (x,y,c)=>`<path d="M${x-1.5} ${y}h3v16h-3Z" fill="#3f7f38"/>`+suite(5,i=>cercle((x+Math.cos(i*1.257)*5).toFixed(1),(y+Math.sin(i*1.257)*5).toFixed(1),4,c))+cercle(x,y,3.4,'#ffd34d');
const maison = (x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-34H30V0Z" fill="#f6e3bd"/><path d="M30 0V-34H52V0Z" fill="#dfc492"/><path d="M-5-32L15-58H40L57-32Z" fill="#e8552f"/><path d="M15-58H40L57-32H30Z" fill="#bd4022"/><path d="M10 0V-20H20V0Z" fill="#8f6630"/><path d="M36-24H46V-13H36Z" fill="#cfeaf6"/></g>`;
const ile = (f, y) => `<g transform="translate(18 ${y}) scale(1.35)">${f}</g>`;
const nenuphar = () => ell(320,246,222,38,'#3d8f4a')+ell(320,238,222,36,'#6cc05f')+pl('M320 238L540 232A222 36 0 0 1 320 274Z','#57a84e')+pl('M320 238L470 211 500 216Z','#62b6cf');
const grandeFleur = () => `<g transform="translate(320 226) scale(1 .28)">${suite(16,i=>`<ellipse cx="160" rx="92" ry="36" fill="${i%2?'#f7a8c9':'#ee7fab'}" transform="rotate(${i*22.5})"/>`)}</g>${ell(320,222,116,22,'#d9962a')+ell(320,214,116,21,'#ffcf3f')}`;
export const noisette = () => pl('M-60-37H60V-31H-60Z','#c99a5a')+deux('M0-62C-22-62-26-38-20-26-13-12 0-8 0-8 0-8 13-12 20-26 26-38 22-62 0-62Z','#d39a55','#a86f35',-8,0)+pl('M-25-40C-28-62-12-70 0-69 12-70 28-62 25-40L15-50 8-38 0-50-8-38-15-50Z','#8fb85a');

const deNom = nom => (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(nom) ? `d’${nom}` : `de ${nom}`);
// sol : où se posent les animaux ; echelle et ecart : leur taille et leur distance au milieu ; touche : ce que fait
// l'animal qui gagne le point (nom : null pour « ton » animal).
export const BATAILLES = {
  ecureuil: { nom: 'La noisette des écureuils', sol: 358, echelle: 2.3, ecart: 140, devant: '#5f9f4d', bas: '#33632c',
    touche: nom => `${nom ? `L’écureuil ${deNom(nom)}` : 'Ton écureuil'} tire la noisette vers lui.`,
    fond: () => nua(165,52,1.15)+nua(752,46,1)+pl('M0 262Q200 176 450 244T900 212V400H0Z','#cfe6a8')+maison(206,234,.8)+pl('M0 288Q240 222 520 276T900 256V400H0Z','#b9dc94')+arbreP(64,318,1.45,'#e8823a','#cf632a')+arbreP(846,318,1.5,'#eb9a35','#d07a22')+arbreP(742,284,.62,'#dd5f3a','#bb4528')+pl('M0 308Q450 272 900 308V400H0Z','#97c96f')+pl('M0 372Q450 346 900 372V401H0Z','#5f9f4d')+suite(26,i=>fl((i*34+12+h01(i)*20).toFixed(),(322+h01(i+60)*66).toFixed(),.95,i*47,AUTOMNE[i%3])) },
  grenouille: { nom: 'Le nénuphar des grenouilles', sol: 344, echelle: 2.1, ecart: 124, devant: '#3d8ba8', bas: '#235a70',
    touche: nom => `${nom ? `La grenouille ${deNom(nom)}` : 'Ta grenouille'} saute et pousse l’autre.`,
    fond: () => nua(150,50,1.1)+nua(756,58,1.1)+pl('M0 196Q220 130 460 186T900 160V260H0Z','#cfe6a8')+pl('M0 216Q260 168 520 208T900 194V270H0Z','#97c96f')+pl('M0 234H900V401H0Z','#7cc4da')+pl('M0 296Q450 264 900 300V401H0Z','#62b6cf')+pl('M0 378Q450 350 900 380V401H0Z','#3d8ba8')+[[30,0],[62,18],[94,6],[812,10],[844,0],[876,20]].map(([x,d])=>pl(`M${x} 330V${150+d}h6V330Z`,'#5f9f4d')+`<rect x="${x-5}" y="${128+d}" width="16" height="48" rx="8" fill="#8f6630"/><rect x="${x-5}" y="${128+d}" width="8" height="48" rx="4" fill="#b98a4a"/>`).join('')+ile(nenuphar(), 20)+`<g transform="translate(752 322)"><path d="M0 0C-26 0-34-10-36-18-22-18-8-12 0 0ZM0 0C26 0 34-10 36-18 22-18 8-12 0 0Z" fill="#f38bb5"/><path d="M0 0C-16-10-14-26 0-34 14-26 16-10 0 0Z" fill="#fbc3d9"/></g>` },
  abeille: { nom: 'La fleur des abeilles', sol: 306, echelle: 2, ecart: 156, devant: '#5f9f4d', bas: '#33632c',
    touche: nom => `${nom ? `L’abeille ${deNom(nom)}` : 'Ton abeille'} pousse l’autre du ventre.`,
    fond: () => nua(150,52,1.15)+nua(764,56,1)+pl('M0 254Q200 176 450 238T900 206V400H0Z','#cfe6a8')+pl('M0 290Q260 232 520 280T900 262V400H0Z','#b9dc94')+arbreP(52,300,.95,'#7cc25a','#57993f')+arbreP(852,300,1,'#7cc25a','#57993f')+pl('M0 330Q450 296 900 330V400H0Z','#97c96f')+pl('M440 300H460V401H440Z','#3f7f38')+ile(grandeFleur(), 6)+pl('M0 384Q450 372 900 384V401H0Z','#5f9f4d')+[40,96,170,742,806,868].map((x,i)=>fleurP(x,352+i*7%16,['#e8552f','#fff','#b58be0'][i%3])).join('') },
};

// La scène complète. Classes utiles au jeu : .duel-soleil, .duel-c2, .duel-c3 (bandes du ciel), .duel-etoiles,
// .duel-corde (la noisette), .duel-j0 et .duel-j1 (les deux animaux).
export function sceneDuel(espece, trajet, tenues = [{}, {}]) {
  const B = BATAILLES[espece];
  return `<svg class="duel-vue" viewBox="0 -70 900 470" aria-hidden="true">${DEGRADE}${
    '<path class="duel-c2" d="M0 62Q450 6 900 62V400H0Z"/><path class="duel-c3" d="M0 158Q450 112 900 158V400H0Z"/>'
    + `<g class="duel-etoiles">${suite(22, i => cercle((20 + h01(i) * 860).toFixed(), (-56 + h01(i + 40) * 190).toFixed(), (1.4 + h01(i + 9) * 1.8).toFixed(1), '#fff'))}</g>`
    + `<path d="${trajet}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 15" stroke-linecap="round"/>`
    + `<g class="duel-soleil">${suite(10, i => `<path d="M-5-33L0-47 5-33Z" fill="#ffc22e" transform="rotate(${i * 36})"/>`)}<circle class="duel-rond" r="28"/><path d="M0-28A28 28 0 0 1 0 28 34 34 0 0 0 0-28Z" fill="#e07a00" fill-opacity=".22"/></g>`
    + B.fond()
    + [-1, 1].map(s => `<ellipse cx="${450 + s * B.ecart}" cy="${B.sol + 4}" rx="84" ry="9" fill="#1d3a16" opacity=".2"/>`).join('')
    + (espece === 'ecureuil' ? `<g class="duel-corde"><g transform="translate(450 ${B.sol}) scale(1.95)">${noisette()}</g></g>` : '')
    + [0, 1].map(j => `<g transform="translate(${450 + (j ? 1 : -1) * B.ecart} ${B.sol}) scale(${j ? -B.echelle : B.echelle} ${B.echelle})"><g class="duel-j${j}"><g class="duel-respire">${animalHabille(espece, tenues[j], j)}</g></g></g>`).join('')
  }</svg>`;
}
