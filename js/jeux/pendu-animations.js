// Les animations douces du pendu (idée 341, demande d'Anthony du 01/01/2027). Elles ne font que montrer : l'état du jeu est
// déjà posé avant qu'elles commencent, donc une animation coupée ne change rien. En mode calme, ou avec « réduire les
// animations », rien ne bouge. Seuls transform et opacity sont animés, pour rester fluide sur un ordinateur modeste.
import { h } from '../dom.js';

const doux = 'cubic-bezier(.45, .05, .55, .95)';
export const sansMouvement = () => typeof document === 'undefined' || document.hidden || document.documentElement.dataset.calme === 'oui' || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const animer = (el, images, options) => (sansMouvement() || !el?.animate ? null : el.animate(images, { easing: doux, fill: 'backwards', ...options }));

// Une vague de feuilles se détache et plane jusqu'au sol en se balançant. nappes : 4 toiles, une par brin (pendu-feuillage.js).
// Chaque brin descend en s'aplatissant vers le pied de l'arbre, à son rythme ; quelques feuilles seules tourbillonnent en plus.
export function tomber(vol, vague, nappes, couleurs) {
  if (vol.childElementCount > 40) return;
  nappes.forEach((nappe, b) => {
    nappe.classList.add('pd-nappe');
    const s = b % 2 ? -1 : 1, x = 9 + b * 3;
    const pas = (px, y, angle) => `translateX(${px * s}px) rotate(${angle * s}deg) scaleY(${y})`;
    vol.append(nappe);
    nappe.animate([{ transform: pas(0, 1, 0), opacity: 1 }, { transform: pas(x, 0.84, -1.6), offset: 0.25 }, { transform: pas(-x * 0.8, 0.56, 1.8), offset: 0.52 }, { transform: pas(x * 0.6, 0.27, -1.2), offset: 0.78, opacity: 1 }, { transform: pas(0, 0.07, 0), offset: 0.94, opacity: 0.9 }, { transform: pas(0, 0.07, 0), opacity: 0 }],
      { duration: 1550 + b * 130, delay: b * 60, easing: 'linear', fill: 'both' }).finished.catch(() => {}).then(() => nappe.remove());
  });
  const H = vol.clientHeight, W = vol.clientWidth / 2, r = H / 412;
  for (let k = 0; k < 7; k++) {
    const part = (k * 0.618 + vague * 0.37) % 1, x0 = W + (part - 0.5) * 270 * r, y0 = H * (0.18 + ((k * 0.37 + vague * 0.21) % 1) * 0.3), s = k % 2 ? -1 : 1, bas = H * 0.94 - y0;
    const f = h('i', { class: 'pd-volante', style: `left:${x0}px;top:${y0}px;background:${couleurs[k % 4]}` });
    vol.append(f);
    f.animate([0, 1, 2, 3, 4, 5].map(i => ({ transform: `translate(${Math.sin(i * 1.7 + k) * 20 * s * r * 1.4}px, ${bas * (i / 5) ** 1.15}px) rotate(${i * 50 * s + k * 40}deg)`, opacity: i === 5 ? 0 : 1 })),
      { duration: 1500 + k * 70, delay: k * 55, easing: 'linear', fill: 'both' }).finished.catch(() => {}).then(() => f.remove());
  }
}

// La pancarte se retourne : le trait d'un côté, la lettre de l'autre.
export function retourner(el, rang = 0) {
  const options = { duration: 480, delay: Math.min(rang, 8) * 140 };
  if (!animer(el, [{ transform: 'perspective(320px) rotateY(0)' }, { transform: 'perspective(320px) rotateY(90deg)' }, { transform: 'perspective(320px) rotateY(0)' }], options)) return;
  animer(el.querySelector('.trait'), [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], options);
  animer(el.lastChild, [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.5 }, { opacity: 1 }], options);
}
// Un nouveau mot : ses pancartes sortent de terre l'une après l'autre.
export const planter = (el, rang) => animer(el, [{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'translateY(-3px)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: Math.min(rang, 17) * 35 });
// Un petit saut sur place, avec une retombée souple.
const SAUT = [{ transform: 'none' }, { transform: 'scale(1.04, .94)', offset: 0.2 }, { transform: 'translateY(-16%) scale(.98, 1.03)', offset: 0.55 }, { transform: 'scale(1.03, .96)', offset: 0.85 }, { transform: 'none' }];
export const sauter = el => animer(el, SAUT, { duration: 560 });

// Mot trouvé : le jardinier du gagnant arrive à petits pas au pied de l'arbre, puis saute deux fois de joie.
export function jardinierArrive(scene, perso) {
  scene.querySelector('.pd-jardinier')?.remove();
  const el = h('div', { class: 'pd-jardinier' }, perso);
  scene.querySelector('.pd-image').append(el);
  const marche = animer(el, [{ transform: 'translateX(-170%)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 1050, delay: 450, easing: 'cubic-bezier(.3, .1, .3, 1)' });
  if (!marche) return;
  animer(perso, Array.from({ length: 9 }, (_, i) => ({ transform: i % 8 === 0 ? 'none' : `translateY(${i % 2 ? -4 : 0}%) rotate(${i % 4 < 2 ? 4 : 1}deg)` })), { duration: 1050, delay: 450, easing: 'linear' });
  marche.finished.then(() => el.isConnected && perso.animate(SAUT, { duration: 560, iterations: 2, easing: doux })).catch(() => {});
}
// Au mot suivant, il repart du même côté.
export function jardinierPart(scene) {
  const el = scene.querySelector('.pd-jardinier');
  if (!el) return;
  const depart = animer(el, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-130%)', opacity: 0 }], { duration: 650, fill: 'forwards' });
  if (depart) depart.finished.catch(() => {}).then(() => el.remove()); else el.remove();
}
