// Les ANIMATIONS DOUCES de l'Horti’Jardi Poursuit (idée 341, 01/01/2027) : elles ne font que montrer, jamais décider. La place
// du pion est posée tout de suite ; l'image part de l'ancienne place et rejoint la nouvelle. Coupée en route (onglet caché,
// autre ordinateur), la partie est la même. Seulement transform et opacity : fluide sur un ordinateur modeste.
// Mode calme et « réduire les animations » : on voit directement le résultat. Les autres mouvements sont dans css/hjp.css.
import { modeCalme } from '../affichage.js';

export const doux = () => !modeCalme() && !matchMedia('(prefers-reduced-motion: reduce)').matches;
// Durées en millisecondes ; « pose » : le moment où le pion retouche le plateau (le son part à ce moment-là).
export const DUREES = { saut: 390, pose: 290, vol: 1050, glisse: 340, nuit: 900 };
const SOUPLE = 'cubic-bezier(.45, .05, .35, 1)';

// poser() met le pion à sa nouvelle place. genre : 'saut' (une case), 'vol' (le raccourci), 'glisse' (on se pousse un peu).
export function bouger(el, poser, genre = 'glisse') {
  const avant = el.getBoundingClientRect();
  poser();
  if (!avant.width || !el.animate || !doux()) return;
  el.getAnimations().forEach(a => a.cancel());
  const apres = el.getBoundingClientRect(), dx = avant.left - apres.left, dy = avant.top - apres.top;
  if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(avant.width - apres.width) < 1) return;
  const ici = { transform: `translate(${dx}px, ${dy}px) scale(${avant.width / apres.width})` }, la = { transform: 'none' };
  const duration = DUREES[genre];
  if (genre === 'glisse') { el.animate([ici, la], { duration, easing: SOUPLE }); return; }
  const vol = genre === 'vol', [depart, arrivee] = vol ? [0.08, 0.86] : [0.1, 0.78];
  el.animate([{ ...ici, offset: 0 }, { ...ici, offset: depart, easing: vol ? SOUPLE : 'ease-in-out' }, { ...la, offset: arrivee }, { ...la, offset: 1 }], { duration });
  // Le pion prend son élan, se penche vers où il va, monte, retombe et s'assouplit ; son ombre reste au sol.
  const penche = Math.sign(Math.round(-dx)) * (vol ? 10 : 7), milieu = (depart + arrivee) / 2, [haut, grand] = vol ? [-95, 1.22] : [-44, 1.04];
  el.querySelector('.hjp-corps')?.animate([
    { transform: 'none', offset: 0, easing: 'ease-out' },
    { transform: 'translateY(4%) scale(1.07, .91)', offset: depart, easing: 'cubic-bezier(.2, .7, .4, 1)' },
    { transform: `translateY(${haut}%) rotate(${penche}deg) scale(${grand})`, offset: milieu, easing: 'cubic-bezier(.6, 0, .8, .3)' },
    { transform: 'translateY(4%) scale(1.07, .91)', offset: arrivee, easing: 'ease-out' },
    { transform: 'none', offset: 1 }], { duration });
  el.querySelector('.hjp-ombre')?.animate([
    { transform: 'none', opacity: 1, offset: depart }, { transform: `scale(${vol ? 0.6 : 0.78})`, opacity: vol ? 0.35 : 0.55, offset: milieu }, { transform: 'none', opacity: 1, offset: arrivee }], { duration });
}

// Du jour à la nuit, et retour : un voile couleur du ciel passe doucement, et l'ambiance change dessous. (Les deux écrans n'ont
// pas la même hauteur : les fondre l'un dans l'autre montrerait tout en double.) changer() peut être appelé deux fois sans risque.
export function fondre(ecran, versLaNuit, changer) {
  ecran.querySelectorAll(':scope > .hjp-voile').forEach(v => v.remove());
  if (!doux() || !ecran.animate) { changer(); return; }
  const voile = document.createElement('div'), milieu = 0.45;
  voile.className = 'hjp-voile'; voile.style.background = versLaNuit ? '#141d40' : '#fdf0cf'; voile.setAttribute('aria-hidden', 'true');
  ecran.append(voile);
  voile.animate([{ opacity: 0, easing: 'ease-in-out' }, { opacity: 1, offset: milieu }, { opacity: 1, offset: milieu + 0.08, easing: 'ease-in-out' }, { opacity: 0 }], { duration: DUREES.nuit });
  setTimeout(changer, DUREES.nuit * (milieu + 0.04)); setTimeout(() => voile.remove(), DUREES.nuit - 15);
}
// La carte de la question s'en va en descendant un peu (sur grand écran ; au téléphone, on change d'écran).
export function rangerCarte(carte) {
  if (!carte.classList.contains('ouverte') || !carte.parentElement || !carte.animate || !doux() || getComputedStyle(carte).position !== 'absolute') return;
  const image = carte.cloneNode(true);   // une image de la carte, qui s'efface : on peut déjà jouer dessous
  image.classList.add('hjp-fantome'); image.inert = true; image.setAttribute('aria-hidden', 'true');
  carte.parentElement.append(image);
  image.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px) scale(.985)' }], { duration: 260, easing: 'ease-in-out' });
  setTimeout(() => image.remove(), 245);
}
