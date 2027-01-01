// Le DÉ en 3D de l'Horti’Jardi Poursuit (Anthony, 13/12/2026) : il tourne, retombe sur la bonne face, puis le chiffre
// apparaît dans une pastille. En mode calme : pas d'animation, la face et le chiffre s'affichent tout de suite.
import { h } from '../dom.js';
import { modeCalme } from '../affichage.js';
import { son } from './sons-jeux.js';

const POINTS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const POSE = { 1: 'rotateY(0deg)', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' };
const VERS = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };   // rotation qui montre la face
const attendre = ms => new Promise(r => setTimeout(r, ms));

export function creerDe() {
  const cube = h('div', { class: 'hjp-de' }, Object.keys(POINTS).map(n => h('div', { class: 'hjp-face', style: `transform:${POSE[n]} translateZ(var(--demi))` },
    Array.from({ length: 9 }, (_, k) => h(POINTS[n].includes(k + 1) ? 'b' : 'span')))));
  const chiffre = h('div', { class: 'hjp-chiffre', 'aria-live': 'polite' });
  const el = h('div', { class: 'hjp-scene', 'aria-hidden': 'false' }, cube, chiffre);
  let tours = 0;
  return {
    el,
    effacer() { chiffre.classList.remove('montre'); chiffre.textContent = ''; },
    async lancer(v) {
      chiffre.classList.remove('montre');
      const [rx, ry] = VERS[v] ?? [0, 0];
      tours += 2;
      son('de');
      if (modeCalme()) { cube.style.transition = 'none'; cube.style.transform = `rotateX(${rx - 20}deg) rotateY(${ry + 25}deg)`; }
      else { cube.style.transition = ''; cube.style.transform = `rotateX(${rx + 360 * tours - 20}deg) rotateY(${ry + 360 * (tours + 1) + 25}deg)`; await attendre(1100); }
      chiffre.textContent = v; void chiffre.offsetWidth; chiffre.classList.add('montre');
      chiffre.setAttribute('aria-label', `Le dé fait ${v}`);
      await attendre(modeCalme() ? 150 : 600);
    },
  };
}
