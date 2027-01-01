// Le décor du pendu, « L'arbre des quatre saisons » (idée 337) : le temps passe avec les erreurs. Toutes les couleurs qui
// changent sont des variables css de la saison (css/pendu.css), posées sur la scène par data-saison.
import { dessinArbre, VAGUES } from './pendu-arbre.js';
import { feuillage } from './pendu-feuillage.js';

export const SAISONS = { ete: 'Été', automne: 'Automne', fin: 'Fin d’automne', hiver: 'Hiver', printemps: 'Printemps' };
export const saisonDe = (erreurs, trouve = false) => (trouve ? 'printemps' : erreurs < 2 ? 'ete' : erreurs < 5 ? 'automne' : erreurs < VAGUES ? 'fin' : 'hiver');

const P = (d, c, o = '') => `<path d="${d}" fill="${c}" ${o}/>`, alea = k => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const SAPINS = [20, 58, 96, 140, 230, 262, 300, 680, 716, 752, 800, 842, 880, 915, 950, 985];
const paysage = () => `<svg class="pd-paysage" viewBox="0 0 1000 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <g class="pd-soleil"><circle cx="690" cy="222" r="70" fill="#fff6d8" opacity=".35"/><circle cx="690" cy="222" r="44" fill="#fff6d8" opacity=".95"/></g>
  ${P('M0 270Q130 170 290 250Q430 180 600 246Q780 160 1000 250V480H0z', 'var(--loin)')}
  ${SAPINS.map((x, k) => { const l = Math.round(30 + alea(k) * 26); return P(`M${x} ${282 - l}l13 ${l}h-26z`, 'var(--f1)', 'opacity=".6"'); }).join('')}
  ${P('M0 300Q260 250 520 292T1000 276V480H0z', 'var(--pre)')}${P('M0 384Q300 340 560 372T1000 356V480H0z', 'var(--pre2)')}
  <g transform="translate(140 250)">${P('M0 66V24h84v42z', '#f0dfbd')}${P('M84 24h34v42H84z', '#d4b98c')}${P('M-9 26L16-8H100l27 34z', '#b4532f')}${P('M100-8l27 34H84z', '#8f3e22')}
    ${P('M30 66V38h20v28z', '#7d5230')}${P('M60 36h15v15H60z', '#9fc9da')}${P('M-9 26L16-8H100l4 5H20L-2 26z', '#fff', 'class="pd-neige"')}</g>
  <path transform="translate(828 292)" d="M0 0h130M0 18h130M6-12V34M44-12V34M82-12V34M120-12V34" stroke="#9a7145" stroke-width="7" stroke-linecap="round" fill="none"/>
  <g class="pd-neige pd-flocons">${Array.from({ length: 46 }, (_, k) => `<circle cx="${Math.round(alea(k) * 1000)}" cy="${Math.round(alea(k * 3 + 1) * 400)}" r="${(2 + alea(k * 7) * 3).toFixed(1)}" fill="#fff"/>`).join('')}</g></svg>`;
// Un ciel par saison, l'un sur l'autre : on passe de l'un à l'autre en fondu.
export const decor = () => `${Object.keys(SAISONS).map(s => `<div class="pd-ciel" data-ciel="${s}"></div>`).join('')}${paysage()}
  <div class="pd-couche pd-tapis"></div>
  <div class="pd-couche pd-balance"><svg class="pd-arbre" viewBox="0 0 400 412" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${dessinArbre().tronc}</svg><div class="pd-couche pd-feuillage"></div></div>
  <div class="pd-couche pd-vol"></div>`;

// Met la scène au bon moment de la partie : la saison, les feuilles tombées (pendu-feuillage.js).
const feuillages = new WeakMap();
export function montrerSaison(scene, erreurs, trouve = false) {
  const saison = saisonDe(erreurs, trouve);
  if (!feuillages.has(scene)) feuillages.set(scene, feuillage(scene));
  feuillages.get(scene)(saison, trouve ? 0 : erreurs);
  scene.dataset.saison = saison;
  scene.querySelectorAll('.pd-ciel').forEach(c => c.classList.toggle('la', c.dataset.ciel === saison));
  return SAISONS[saison];
}
