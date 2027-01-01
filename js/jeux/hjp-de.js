// Le DÉ de l'Horti’Jardi Poursuit, redessiné le 01/01/2027 (Anthony) : en aplats, comme le dé des cases « Relance », avec la même
// tranche épaisse que les cases du plateau. On le prend, il roule de face en face en ralentissant, bascule une dernière fois et se
// pose ; puis le chiffre apparaît dans une pastille. Mode calme ou « réduire les animations » : la face s'affiche tout de suite.
import { h } from '../dom.js';
import { doux } from './hjp-anim.js';
import { son } from './sons-jeux.js';

const POINTS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
export const face = v => `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="1.5" y="1.5" width="61" height="61" rx="15" fill="#fffdf6" stroke="#5b4a3a" stroke-width="3"/>${
  POINTS[v].map(k => `<circle cx="${17 + (k % 3) * 15}" cy="${17 + Math.floor(k / 3) * 15}" r="${v === 1 ? 7.5 : 5.5}" fill="${v === 1 ? '#c9402a' : '#5b4a3a'}"/>`).join('')}</svg>`;
const attendre = ms => new Promise(r => setTimeout(r, ms));

// Le trajet : chaque appui au sol tombe sur un petit choc du son « de » (sons-jeux.js : 0 · 0,09 · 0,2 · 0,34 · 0,52 · 0,7 s).
const PRISE = 190, DUREE = 1030, REPOS = -6;
const APPUIS = [[0, -84, -366], [90, -56, -276], [200, -31, -186], [340, -11, -96], [520, 0, REPOS]];   // [ms, place, angle]
const FIN = 700;
export function trajet() {
  const t = ms => (PRISE + ms) / DUREE, tombe = 'cubic-bezier(.45, .15, .75, .85)', place = [], tour = [], sol = [];
  const poser = (ms, x, y, angle, easing = tombe) => {
    place.push({ offset: t(ms), transform: `translate(${x}px, ${y}px)`, easing });
    tour.push({ offset: t(ms), transform: `rotate(${angle}deg)`, easing });
    sol.push({ offset: t(ms), transform: `translateX(${x}px) scaleX(${(1 + y / 70).toFixed(2)})`, easing });
  };
  poser(-PRISE, 0, 0, REPOS - 360, 'ease-in-out'); poser(-PRISE * 0.35, -62, -20, -378, 'ease-in');
  APPUIS.forEach(([ms, x, angle], i) => {
    poser(ms, x, 0, angle, 'ease-out');
    const suite = APPUIS[i + 1];
    if (suite) poser((ms + suite[0]) / 2, (x + suite[1]) / 2, -12, (angle + suite[2]) / 2, 'ease-in');
  });
  poser(600, 3, -5, 13, 'ease-in-out');   // il hésite, puis retombe sur sa face
  poser(FIN, 0, 0, REPOS - 3, 'ease-out'); poser(DUREE - PRISE, 0, 0, REPOS);
  return { place, tour, sol };
}

export function creerDe() {
  const dessin = h('div', { class: 'hjp-de-face', html: face(1) }), corps = h('div', { class: 'hjp-de' }, dessin), ombre = h('div', { class: 'hjp-de-ombre' });
  const chiffre = h('div', { class: 'hjp-chiffre', 'aria-live': 'polite' });
  const el = h('div', { class: 'hjp-scene', 'aria-hidden': 'false' }, ombre, corps, chiffre);
  let visible = 1;
  const montrer = v => { visible = v; dessin.innerHTML = face(v); };
  return {
    el,
    effacer() { chiffre.classList.remove('montre'); chiffre.textContent = ''; },
    async lancer(v) {
      chiffre.classList.remove('montre');
      if (doux() && corps.animate) {
        const { place, tour, sol } = trajet();
        corps.animate(place, { duration: DUREE }); dessin.animate(tour, { duration: DUREE }); ombre.animate(sol, { duration: DUREE });
        await attendre(PRISE);
        son('de');
        // Une nouvelle face à chaque bascule ; la dernière est la bonne (le tirage est déjà fait, on ne fait que le montrer).
        const debut = performance.now();
        for (let i = 0; i < APPUIS.length - 1; i++) {
          await attendre(Math.max(0, (APPUIS[i][0] + APPUIS[i + 1][0]) / 2 - (performance.now() - debut)));
          montrer(i === APPUIS.length - 2 ? v : [1, 2, 3, 4, 5, 6].filter(n => n !== visible && n !== v)[Math.floor(Math.random() * 4)]);
        }
        await attendre(Math.max(0, FIN + 40 - (performance.now() - debut)));
      } else { son('de'); montrer(v); }
      chiffre.textContent = v; void chiffre.offsetWidth; chiffre.classList.add('montre');
      chiffre.setAttribute('aria-label', `Le dé fait ${v}`);
      await attendre(doux() ? 600 : 150);
    },
  };
}
