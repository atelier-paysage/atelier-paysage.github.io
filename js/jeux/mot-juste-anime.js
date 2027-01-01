// Les ANIMATIONS DOUCES du « Mot juste » (idée 341, demande d'Anthony du 01/01/2027) : lettres qui se posent, vol de la
// luciole (ou du papillon) jusqu'au bocal, lampion qui s'allume et se balance, jardinier content, passage du jour à la nuit.
// L'écran montre toujours le résultat AVANT l'animation : si elle est coupée (mode calme, autre ordinateur, clic rapide),
// rien ne manque. Les sons sont calés sur TEMPS (mot-juste-sons.js). La respiration et les regards sont dans css/mot-juste.css.
import { h } from '../dom.js';
import { modeCalme } from '../affichage.js';

// Quand un mot est trouvé, en secondes après la réponse : une chose après l'autre.
export const TEMPS = { vol: 0.1, entre: 0.14, duree: 0.72, lampion: 0.85, saut: 1, unSaut: 0.42 };
export const arrivee = i => TEMPS.vol + i * TEMPS.entre + TEMPS.duree;

const DOUX = 'cubic-bezier(.45, .05, .35, 1)';
const immobile = () => modeCalme() || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function anime(el, images, { duree, retard = 0, courbe = DOUX, garder = false }) {
  if (!el?.animate || immobile()) return null;
  return el.animate(images, { duration: duree * 1000, delay: retard * 1000, easing: courbe, fill: garder ? 'both' : 'backwards' });
}

// Les lettres du mot se posent une à une dans le champ (le mot est déjà dedans : on le cache le temps de l'animation).
function poserLettres(champ) {
  if (immobile() || !champ.animate) return;
  const lettres = [...champ.value], pas = Math.min(0.03, 0.3 / lettres.length);
  const el = h('div', { class: 'mj-lettres', 'aria-hidden': 'true' }, lettres.map(l => h('span', {}, l)));
  champ.parentElement.append(el);
  if (el.scrollWidth > el.clientWidth) { el.remove(); return; }          // un mot trop long pour le champ : sans animation
  champ.classList.add('se-pose');
  let derniere = null;
  [...el.children].forEach((l, i) => { derniere = anime(l, [{ opacity: 0, transform: 'translateY(-11px)' }, { opacity: 1, transform: 'translateY(1.5px)', offset: 0.75 }, { opacity: 1, transform: 'none' }], { duree: 0.32, retard: i * pas }); });
  const ranger = () => { el.remove(); champ.classList.remove('se-pose'); };
  if (derniere) derniere.onfinish = derniere.oncancel = ranger; else ranger();
}

// Le vol : une luciole part du champ, monte en courbe, passe au-dessus du bocal et descend à sa place.
function voler(ecran, champ, bocal, place, retard) {
  const cadre = ecran.getBoundingClientRect(), a = champ.getBoundingClientRect(), b = bocal.getBoundingClientRect(), c = place.getBoundingClientRect();
  if (!c.width) return;
  const classe = ecran.classList.contains('jour') ? '.mj-de-jour' : '.mj-de-nuit', k = b.width / 190, taille = 40 * k, boite = place.querySelector(classe).getBBox();
  const el = h('div', { class: 'mj-envol', 'aria-hidden': 'true', html: `<svg viewBox="${boite.x + boite.width / 2 - 20} ${boite.y + boite.height / 2 - 20} 40 40" style="width:${taille}px">${place.querySelector(classe).innerHTML}</svg>` });
  const depart = [a.left + a.width / 2, a.bottom], col = [b.left + b.width / 2, b.top - 6 * k], but = [c.left + c.width / 2, c.top + c.height / 2];
  const cote = Math.sign(col[0] - depart[0]) || 1, sommet = [(depart[0] + col[0]) / 2, Math.min(depart[1], col[1]) - 46];
  const images = [];
  for (let i = 0; i <= 16; i++) {                                       // une courbe jusqu'au col, puis la descente
    const t = i / 16, u = Math.min(1, t / 0.74), v = Math.max(0, (t - 0.74) / 0.26), q = j => (1 - u) ** 2 * depart[j] + 2 * u * (1 - u) * sommet[j] + u * u * col[j];
    const x = q(0) + (but[0] - col[0]) * v, y = q(1) + (but[1] - col[1]) * v, penche = 12 * cote * Math.sin(Math.PI * u);
    images.push({ offset: t, opacity: Math.min(1, t * 6), transform: `translate(${(x - cadre.left - taille / 2).toFixed(1)}px, ${(y - cadre.top - taille / 2).toFixed(1)}px) rotate(${penche.toFixed(1)}deg) scale(${(1.7 - 0.7 * v).toFixed(2)})` });
  }
  ecran.append(el);
  const vol = anime(el, images, { duree: TEMPS.duree, retard, garder: true });
  vol.onfinish = vol.oncancel = () => el.remove();
}

// Le mot est trouvé. avant / apres : les points du joueur (déjà à jour à l'écran).
export function motTrouve({ ecran, champ, joueur, lampion, avant, apres }) {
  poserLettres(champ);
  if (immobile() || !ecran.animate) return;
  const bocal = joueur.querySelector('.mj-bocal'), places = [...joueur.querySelectorAll('.mj-luciole')], gain = apres - avant;
  for (let i = 0; i < gain; i++) {
    const place = places[Math.min(avant + i, places.length - 1)];       // bocal plein : elle rejoint les autres
    voler(ecran, champ, bocal, place, TEMPS.vol + i * TEMPS.entre);
    if (avant + i < places.length) anime(place, [{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1)' }], { duree: arrivee(i), courbe: 'linear' });
  }
  // Le couvercle se soulève pour laisser entrer, puis se repose.
  anime(joueur.querySelector('.mj-couvercle'), [{ transform: 'none' }, { transform: 'translate(10px, -26px) rotate(9deg)', offset: 0.35 }, { transform: 'translate(10px, -26px) rotate(9deg)', offset: 0.72 }, { transform: 'none' }], { duree: arrivee(gain - 1) + 0.15 });
  if (lampion) {
    anime(lampion.querySelector('.mj-lueur'), [{ opacity: 0 }, { opacity: 1 }], { duree: 0.55, retard: TEMPS.lampion });
    anime(lampion.querySelector('svg'), [0, 7, -5, 3, -1.5, 0].map(r => ({ transform: `rotate(${r}deg)` })), { duree: 1.5, retard: TEMPS.lampion, courbe: 'ease-in-out' });
  }
  // Le jardinier : un petit élan, deux sauts, une retombée souple.
  const saut = [{ transform: 'none' }, { transform: 'translateY(0) scale(1.03, .96)', offset: 0.18 }, { transform: 'translateY(-10px) scale(.99, 1.02)', offset: 0.55 }, { transform: 'translateY(0) scale(1.02, .98)', offset: 0.88 }, { transform: 'none' }];
  [0, 1].forEach(k => { const e = joueur.querySelector('.mj-perso > *'); if (e?.animate && !immobile()) e.animate(saut, { duration: TEMPS.unSaut * 1000, delay: (TEMPS.saut + k * TEMPS.unSaut) * 1000, easing: 'ease-in-out' }); });
}

// Une autre définition : elle apparaît sur place, en fondu. Le texte à lire ne bouge jamais.
export const nouvelleDefinition = panneau => anime(panneau, [{ opacity: 0 }, { opacity: 1 }], { duree: 0.35, courbe: 'ease-out' });
export const indiceEclaire = retour => anime(retour, [{ opacity: 0 }, { opacity: 1 }], { duree: 0.5, courbe: 'ease-out' });

// Les lampions s'accrochent à la guirlande, l'un après l'autre.
export const accrocher = lampions => lampions.forEach((l, i) => anime(l, [{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'translateY(3px)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duree: 0.4, retard: 0.05 + i * Math.min(0.08, 0.4 / lampions.length) }));

// Le jour se lève ou la nuit tombe : l'ancien décor s'efface pendant que le soleil ou la lune monte.
export function changerDecor(ecran, fond, mettre) {
  ecran.querySelectorAll('.mj-fond-passe').forEach(e => e.remove());
  if (immobile() || !fond.animate) { mettre(); return; }
  const ancien = fond.cloneNode(true);
  ancien.classList.add('mj-fond-passe');
  mettre();
  fond.after(ancien);
  const fondu = anime(ancien, [{ opacity: 1 }, { opacity: 0 }], { duree: 0.8, courbe: 'ease-in-out', garder: true });
  fondu.onfinish = fondu.oncancel = () => ancien.remove();
  anime(fond.querySelector('.mj-astre'), [{ transform: 'translateY(90px)' }, { transform: 'none' }], { duree: 1.1, courbe: 'cubic-bezier(.2, .7, .3, 1)' });
  ecran.querySelectorAll('.mj-luciole.la').forEach(l => anime(l, [{ opacity: 0 }, { opacity: 1 }], { duree: 0.6, retard: 0.2, courbe: 'ease-out' }));
}
