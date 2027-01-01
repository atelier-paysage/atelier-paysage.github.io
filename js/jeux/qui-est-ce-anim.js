// Les mouvements de PAPIER du « Qui est-ce ? » (idée 341, demande d'Anthony du 01/01/2027) : doux, courts, calés sur les
// bruits de qui-est-ce-sons.js. Ils se jouent APRÈS que le jeu a dessiné son nouvel état : coupés ou non, la partie est la
// même. Mode calme ou « réduire les animations » : rien ne bouge, on voit directement le résultat.
import { h } from '../dom.js';

const doux = () => document.documentElement.dataset.calme !== 'oui' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const bouge = (el, images, duree, { delai = 0, allure = 'cubic-bezier(.25,.7,.3,1)' } = {}) => (el && doux() ? el.animate(images, { duration: duree, delay: delai, easing: allure, fill: 'backwards' }) : null);
const cartesDe = zone => [...zone.querySelectorAll('.grille-qui .carte-qui')];

// Les cartes s'étalent une à une, depuis un petit tas au milieu de la première rangée.
export function etaler(zone) {
  const cartes = cartesDe(zone), grille = zone.querySelector('.grille-qui');
  if (!cartes.length || !doux()) return;
  const g = grille.getBoundingClientRect(), pas = Math.min(55, 640 / cartes.length);
  const places = cartes.map(c => c.getBoundingClientRect());
  cartes.forEach((c, k) => {
    const r = places[k], x = g.left + g.width / 2 - (r.left + r.width / 2), y = g.top - r.top + 14;
    bouge(c, [{ transform: `translate(${x}px, ${y}px) rotate(${(k % 5) * 4 - 8}deg) scale(.9)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], 380, { delai: k * pas });
  });
}
// Une carte bascule : on voit encore l'ancienne face, puis la nouvelle.
function basculer(carte, delai = 0) {
  if (!carte || !doux()) return;
  const couchee = carte.classList.contains('retournee'), face = oui => carte.classList.toggle('retournee', oui);
  face(!couchee);
  const a = bouge(carte, [{ transform: 'perspective(700px) rotateY(0)' }, { transform: 'perspective(700px) translateY(-6px) rotateY(90deg)' }], 130, { delai, allure: 'ease-in' });
  a.oncancel = () => face(couchee);
  a.onfinish = () => { face(couchee); bouge(carte, [{ transform: 'perspective(700px) translateY(-6px) rotateY(-90deg)' }, { transform: 'perspective(700px) rotateY(0)' }], 170); };
}
// Les cartes dont l'état vient de changer (numéros dans la grille) basculent l'une après l'autre.
export function basculerCartes(zone, numeros, delai = 0) {
  const cartes = cartesDe(zone), pas = Math.min(80, 320 / Math.max(1, numeros.length));
  numeros.forEach((n, k) => basculer(cartes[n], delai + k * pas));
}

// Le haut de ce qui se voit vraiment (sous le bandeau du site, s'il reste collé en haut).
function hautVisible() {
  const e = document.elementsFromPoint(innerWidth / 2, 4).find(x => ['sticky', 'fixed'].includes(getComputedStyle(x).position));
  return (e ? Math.min(e.getBoundingClientRect().bottom, 220) : 0) + 40;
}
// Un morceau de papier qui vole d'un endroit à l'autre, par-dessus le jeu (un seul à la fois).
function voler(papier, r, cible, duree, { finale = 1, tourne = 0, arc = 40, efface = false } = {}) {
  document.querySelector('.vol-qui')?.remove();
  if (!cible || !doux()) return;
  const t = cible.getBoundingClientRect(), x = t.left + t.width / 2 - (r.left + r.width / 2), haut = Math.min(innerHeight - 40, Math.max(hautVisible(), t.top + t.height / 2));
  const y = haut - (r.top + r.height / 2), cachee = haut !== t.top + t.height / 2;   // la cible est hors de l'écran : le papier s'efface au bord
  const vol = h('div', { class: 'papier-qui vol-qui', 'aria-hidden': 'true', style: `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` }, papier);
  document.body.append(vol);
  const a = bouge(vol, [{ transform: 'none', opacity: 1 }, { transform: `translate(${x * 0.5}px, ${y * 0.5 - arc}px) rotate(${tourne}deg) scale(${(1 + finale) / 2})`, opacity: 1, offset: 0.5 }, { transform: `translate(${x}px, ${y}px) scale(${finale})`, opacity: efface || cachee ? 0 : 1 }], duree, { allure: 'ease-in-out' });
  a.onfinish = a.oncancel = () => vol.remove();
}
// À prendre AVANT que le jeu se redessine : la copie d'une carte et sa place.
export function saisir(zone, numero) {
  const carte = cartesDe(zone)[numero];
  if (!carte || !doux()) return null;
  const copie = carte.cloneNode(true), image = carte.querySelector('.photo-qui');
  copie.classList.remove('retournee', 'proposable');
  if (image) copie.querySelector('.photo-qui').style.objectFit = getComputedStyle(image).objectFit;
  return { copie, r: carte.getBoundingClientRect() };
}
// Ma carte secrète glisse contre moi.
export const garder = (prise, zone) => { if (prise) voler(prise.copie, prise.r, zone.querySelector('.carte'), 450, { finale: 0.45, tourne: -5, arc: 10, efface: true }); };
// La question part chez l'adversaire, comme un petit mot plié.
export function envoyerMot(depuis, zone) {
  if (!depuis || !doux()) return;
  const mot = h('div', { class: 'mot-plie-qui', html: '<svg viewBox="0 0 64 46"><path d="M2 4H62V44H2z" fill="#fbf3e2"/><path d="M2 4H62L32 28z" fill="#e9d8b6"/><path d="M2 4L32 28L62 4" fill="none" stroke="#b59f78" stroke-width="1.500"/><circle cx="32" cy="27" r="6" fill="#e67a5b"/></svg>' });
  voler(mot, { left: depuis.left + depuis.width / 2 - 32, top: depuis.top + depuis.height / 2 - 23, width: 64, height: 46 }, zone.querySelector('.repere-qui:not(.ma-carte-qui) .jardinier-qui'), 680, { finale: 0.55, tourne: 8, arc: 30 });
}
// La fenêtre de l'adversaire se déplie (le texte, lui, ne bouge pas), puis s'efface quand on a répondu.
export const ouvrirFenetre = zone => { bouge(zone.querySelector('.voile-qui'), [{ opacity: 0 }, { opacity: 1 }], 200); deplier(zone.querySelector('.repondre-qui'), 'milieu'); };
export function deplier(feuille, depuis = 'haut') {
  bouge(feuille, [{ clipPath: depuis === 'haut' ? 'inset(0 -40px 100% -40px)' : 'inset(49% -40px 49% -40px)', opacity: 0.4 }, { clipPath: 'inset(-40px)', opacity: 1 }], 300);
}
export function effacerFenetre(voile, zone) {
  const plateau = zone.querySelector('.plateau-qui');
  if (!voile || !plateau || !doux()) return;
  voile.inert = true; plateau.append(voile);
  const a = bouge(voile, [{ opacity: 1 }, { opacity: 0 }], 200);
  a.onfinish = a.oncancel = () => voile.remove();
}
// Le tampon descend, touche le papier (à 0,12 s, avec le bruit) et se pose.
export const tamponner = el => bouge(el, [{ transform: 'translateY(-14px) scale(1.5) rotate(-7deg)', opacity: 0 }, { transform: 'scale(.95) rotate(1deg)', opacity: 1, offset: 0.42 }, { transform: 'none', opacity: 1 }], 290, { allure: 'ease-in-out' });
export const apparaitre = el => bouge(el, [{ opacity: 0 }, { opacity: 1 }], 350);

// Le paysage se déplie : les feuilles montent, puis la carte cachée sort de derrière la colline.
export function deplierPaysage(zone) {
  const [fond, devant] = zone.querySelectorAll('.feuille-qui');
  bouge(fond, [{ transform: 'translateY(36px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420);
  bouge(devant, [{ transform: 'translateY(56px)' }, { transform: 'none' }], 420, { delai: 90 });
  sortirSecrete(zone, 300);
}
export const sortirSecrete = (zone, delai = 0) => bouge(zone.querySelector('.secrete-qui'), [{ transform: 'translateY(130px) rotate(-7deg)' }, { transform: 'translateY(-8px) rotate(-4deg)', offset: 0.7 }, { transform: 'rotate(-7deg)' }], 420, { delai });
// La carte proposée est la bonne : elle vole jusqu'au paysage et la carte secrète se dévoile.
export function trouver(prise, zone) {
  const secrete = zone.querySelector('.secrete-qui');
  if (prise && secrete) voler(prise.copie, prise.r, secrete, 380, { finale: Math.min(0.8, secrete.offsetHeight / prise.r.height), tourne: 4 });
  devoiler(zone, prise ? 340 : 0);
}
export const devoiler = (zone, delai = 360) => bouge(zone.querySelector('.secrete-qui'), [{ transform: 'perspective(700px) rotateY(90deg) scale(.9)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'perspective(700px) rotateY(-10deg) scale(1.05)', offset: 0.65 }, { transform: 'none', opacity: 1 }], 420, { delai });
// La carte proposée n'est pas la bonne : elle s'avance, fait doucement « non », et se couche pour celui qui l'a proposée.
export function refuser(zone, numero, couche) {
  const carte = cartesDe(zone)[numero];
  if (!carte || !doux()) return;
  if (couche) carte.classList.remove('retournee');
  const a = bouge(carte, [{ transform: 'none' }, { transform: 'translateY(-9px)', offset: 0.3 }, { transform: 'translateY(-9px) rotate(-2.5deg)', offset: 0.5 }, { transform: 'translateY(-9px) rotate(2.5deg)', offset: 0.72 }, { transform: 'none' }], 480, { allure: 'ease-in-out' });
  const fin = () => { if (couche) carte.classList.add('retournee'); };
  a.oncancel = fin; a.onfinish = () => { fin(); if (couche) basculer(carte); };
}
// On prend une carte en main : le petit dessin du bouton se soulève.
export const soulever = tuile => bouge(tuile?.querySelector('.icone-tuile'), [{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-5deg)', offset: 0.45 }, { transform: 'none' }], 320, { allure: 'ease-in-out' });
// La photo en grand s'approche, et s'éloigne quand on la ferme.
export const approcher = fenetre => bouge(fenetre, [{ transform: 'scale(.88)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260);
export function eloigner(fenetre) {
  if (!doux()) { fenetre.close(); return; }
  bouge(fenetre, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.94)', opacity: 0 }], 150, { allure: 'ease-in' });
  setTimeout(() => fenetre.close(), 140);
}
// Les paquets s'ouvrent en éventail.
export const ouvrirEventails = zone => zone.querySelectorAll('.eventail-qui').forEach((e, k) => [...e.children].forEach(x => bouge(x, [{ transform: 'rotate(0) translateY(6px)' }, { transform: getComputedStyle(x).transform }], 420, { delai: k * 90 })));
// C'est au tour d'un autre : son jardinier fait un petit bond (ensuite il respire doucement : qui-est-ce.css).
export function saluer(zone) {
  const pions = [...zone.querySelectorAll('.statut-jeu .joueur')], n = pions.findIndex(j => j.classList.contains('tour'));
  const avant = zone.dataset.jardinierQui; zone.dataset.jardinierQui = String(n);
  if (n < 0 || avant === undefined || avant === String(n)) return;
  bouge(pions[n].querySelector('.jardinier-qui'), [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.06, .92)', offset: 0.2 }, { transform: 'translateY(-8px) rotate(-5deg)', offset: 0.55 }, { transform: 'scale(1.04, .95)', offset: 0.85 }, { transform: 'none' }], 560, { allure: 'ease-in-out' });
}
