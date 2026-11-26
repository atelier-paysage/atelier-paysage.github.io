// Les visiteurs sauvages (idée d'Anthony, 23/11/2026) : de temps en temps, un animal de nos campagnes traverse l'île
// d'un bord à l'autre et disparaît. Un seul à la fois, à un rythme raisonnable ; plus la forêt est végétalisée, plus
// ils passent souvent (aucun en dessous de 4 végétaux). Rien ne bouge si l'élève a demandé moins d'animations.
import { ecran } from './iso.js';

const f1 = v => v.toFixed(1);
// Chaque animal est dessiné de profil, tourné vers la droite ; vitesse en pixels par seconde ; sol = au ras du sol.
export const ANIMAUX = {
  renard: { vitesse: 34, dessin: `<path d="M -12 -6 C -18 -9 -24 -6 -26 -2 C -22 -3 -18 -2 -14 -3 Z" fill="#d9752c"/><path d="M -26 -2 C -25 -4 -23 -4.6 -21.5 -4" fill="#fff"/>`
      + `<ellipse cx="-3" cy="-7" rx="10" ry="4.4" fill="#e07f30"/><path d="M -6 -4 C -3 -2.6 2 -2.6 5 -4" fill="#f4e6d0"/>`
      + `<path d="M 5 -9 L 12 -8 L 14 -6 L 8 -4 Z" fill="#e07f30"/><path d="M 12.5 -6.6 L 14.5 -6 L 13 -5.4 Z" fill="#2b2b2b"/><path d="M 6 -9 L 7 -13 L 9 -9 Z M 8.5 -9 L 10 -12.5 L 11 -8.6 Z" fill="#c9652a"/>`
      + `<path d="M -10 -4 L -11 1 M -7 -4 L -6 1 M 1 -4 L 0 1 M 4 -4 L 5 1" stroke="#3a2a20" stroke-width="1.6" stroke-linecap="round"/>`, sol: true, trot: 0.35 },
  chevreuil: { vitesse: 40, dessin: `<ellipse cx="-2" cy="-11" rx="10" ry="4.6" fill="#a8743f"/><ellipse cx="-11" cy="-11" rx="2.6" ry="3" fill="#f4ece0"/>`
      + `<path d="M 5 -13 L 9 -21 L 12 -21 L 10 -13 Z" fill="#a8743f"/><path d="M 9 -21 L 15 -19 L 15 -17 L 11 -18 Z" fill="#9a6a38"/><circle cx="14.6" cy="-18" r="0.8" fill="#2b2b2b"/>`
      + `<path d="M 10 -22 L 9 -27 M 9.4 -25 L 7.6 -26 M 11.5 -22 L 12 -27 M 11.8 -25 L 13.6 -26" stroke="#6a4a2a" stroke-width="1" stroke-linecap="round"/>`
      + `<path d="M -9 -8 L -10 1 M -6 -8 L -5 1 M 4 -8 L 3 1 M 7 -8 L 8 1" stroke="#7a5230" stroke-width="1.4" stroke-linecap="round"/>`, sol: true, trot: 0.3 },
  lapin: { vitesse: 30, dessin: `<ellipse cx="0" cy="-5" rx="7" ry="4.6" fill="#9a8a78"/><circle cx="-7" cy="-5" r="2.4" fill="#fff"/><circle cx="6" cy="-8" r="3.4" fill="#a8988a"/>`
      + `<path d="M 4 -10 C 3 -16 5 -18 6 -17 C 7 -15 6 -12 6 -10 Z M 6.5 -10 C 7 -16 9 -17 9.6 -15.6 C 9.8 -13 8.6 -11 8 -10 Z" fill="#b8a898"/><circle cx="7.6" cy="-8.4" r="0.7" fill="#2b2b2b"/>`
      + `<path d="M -4 -1 L -6 0.6 M 3 -1 L 4 0.6" stroke="#8a7a68" stroke-width="2" stroke-linecap="round"/>`, sol: true, saut: true },
  ecureuil: { vitesse: 36, dessin: `<path d="M -5 -5 C -14 -6 -15 -16 -9 -19 C -6 -20 -4 -17 -6 -15 C -9 -13 -8 -9 -4 -8 Z" fill="#c4581f"/>`
      + `<ellipse cx="0" cy="-5" rx="5" ry="3.4" fill="#d06424"/><circle cx="5" cy="-7.4" r="2.8" fill="#d06424"/><path d="M 4.4 -10 L 5 -12.6 L 6.2 -10 Z" fill="#c4581f"/>`
      + `<circle cx="6.2" cy="-7.8" r="0.6" fill="#2b2b2b"/><path d="M 1 -3 C 2 -2 3 -2.2 3.6 -3" fill="#f4e6d0"/>`
      + `<path d="M -2 -2 L -3 0.6 M 2 -2 L 3 0.6" stroke="#8a3a14" stroke-width="1.4" stroke-linecap="round"/>`, sol: true, saut: true },
  blaireau: { vitesse: 22, dessin: `<ellipse cx="-2" cy="-5" rx="10" ry="4.6" fill="#8d8a84"/><path d="M -12 -5 L -15 -4 L -12 -3 Z" fill="#6a6762"/>`
      + `<path d="M 6 -8 C 10 -8 14 -6 15 -4 L 8 -2 Z" fill="#f4f2ec"/><path d="M 7 -7.6 C 10 -7 12.6 -5.8 14 -4.4 L 12 -4 C 10.6 -5 9 -5.8 7.4 -6.2 Z" fill="#2b2b2b"/>`
      + `<path d="M -9 -1 L -10 1 M -5 -1 L -5 1 M 2 -1 L 2 1 M 5 -1 L 6 1" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round"/>`, sol: true, trot: 0.4 },
  faisan: { vitesse: 26, dessin: `<path d="M -6 -6 L -22 -10 L -20 -8 L -7 -4 Z" fill="#8a5a2a"/><ellipse cx="0" cy="-6" rx="7" ry="4.4" fill="#b8642a"/>`
      + `<path d="M 4 -8 C 5 -12 7 -14 9 -14 L 10 -12 C 8 -12 7 -10 6.6 -7 Z" fill="#1f6a4a"/><path d="M 5.2 -10 L 7.6 -9.4" stroke="#fff" stroke-width="1"/><path d="M 8.4 -14.4 L 10.6 -13.6 L 9.6 -12.6 Z" fill="#c9302c"/>`
      + `<path d="M 10 -12.6 L 12.4 -12 L 10 -11.4 Z" fill="#e8c23a"/><path d="M -1 -2 L -2 1 M 2 -2 L 3 1" stroke="#7a5a3a" stroke-width="1.2" stroke-linecap="round"/>`, sol: true, trot: 0.3 },
  papillon: { vitesse: 24, dessin: `<g class="ailes-papillon"><path d="M 0 0 C -6 -8 -10 -4 -8 0 C -10 4 -5 6 0 1 Z" fill="#f2a83a"/><path d="M 0 0 C 6 -8 10 -4 8 0 C 10 4 5 6 0 1 Z" fill="#f2b84a"/>`
      + `<circle cx="-5" cy="-3" r="1.2" fill="#2b2b2b"/><circle cx="5" cy="-3" r="1.2" fill="#2b2b2b"/></g><path d="M 0 -3 L 0 3" stroke="#3a2a20" stroke-width="1.4" stroke-linecap="round"/>`, sol: false },
};

let minuteur = null;

// À appeler après chaque affichage du village. svg : le dessin du village ; N : taille du terrain ; vegetaux : nombre de végétaux.
export function demarrerVisiteurs(svg, { N, vegetaux }) {
  clearTimeout(minuteur);
  if (!svg || vegetaux < 4 || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.calme === 'oui') return;
  // Un passage toutes les 40 s environ avec 4 végétaux, jusqu'à toutes les 12 s environ dans une forêt très riche.
  const attente = () => Math.max(12, 45 - Math.min(33, (vegetaux - 4) * 1.1)) * (0.6 + Math.random() * 0.8) * 1000;
  const suivant = () => {
    minuteur = setTimeout(() => {
      if (!svg.isConnected) return;                         // on a quitté le village : on s'arrête
      if (!document.hidden && !svg.querySelector('.visiteur')) traverser(svg, N);
      suivant();
    }, attente());
  };
  suivant();
}

export function traverser(svg, N) {
  const noms = Object.keys(ANIMAUX);
  const nom = noms[Math.floor(Math.random() * noms.length)];
  const a = ANIMAUX[nom];
  // Il entre par un bord de l'île et sort par le bord d'en face (en x ou en y), en évitant le tout début des coins.
  const parX = Math.random() < 0.5, aller = Math.random() < 0.5;
  const t1 = 2 + Math.random() * (N - 4), t2 = 2 + Math.random() * (N - 4);
  const [depart, arrivee] = parX ? [[0.2, t1], [N - 0.2, t2]] : [[t1, 0.2], [t2, N - 0.2]];
  const [A, B] = aller ? [depart, arrivee] : [arrivee, depart];
  const haut = a.sol ? 0 : 30;
  const p1 = ecran(A[0], A[1], haut), p2 = ecran(B[0], B[1], haut);
  const milieu = ecran((A[0] + B[0]) / 2 + (Math.random() - 0.5) * 3, (A[1] + B[1]) / 2 + (Math.random() - 0.5) * 3, haut);
  const duree = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / a.vitesse;
  const tourne = p2[0] < p1[0] ? 'scale(-1,1)' : '';
  const bond = a.saut ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="0.45s" repeatCount="indefinite"/>`
    : a.trot ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -0.8;0 0" dur="${a.trot}s" repeatCount="indefinite"/>`
      : `<animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 2;0 0" dur="1.6s" repeatCount="indefinite"/>`;
  const ns = 'http://www.w3.org/2000/svg';
  const g = document.createElementNS(ns, 'g');
  g.setAttribute('class', `visiteur visiteur-${nom}`);
  g.innerHTML = `<g transform="${tourne}"><g>${bond}<ellipse cx="0" cy="1" rx="9" ry="2.6" fill="rgba(0,0,0,.14)"/>${a.dessin}</g></g>`
    + `<animateMotion dur="${duree.toFixed(1)}s" begin="indefinite" fill="freeze" path="M ${f1(p1[0])} ${f1(p1[1])} Q ${f1(milieu[0])} ${f1(milieu[1])} ${f1(p2[0])} ${f1(p2[1])}"/>`
    + `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.94;1" dur="${duree.toFixed(1)}s" begin="indefinite" fill="freeze"/>`;
  (svg.querySelector('.faune') ?? svg).append(g);
  // Le moment de départ (temps du dessin) : si le village est redessiné pendant la traversée, l'animal continue.
  g.dataset.debut = String(svg.getCurrentTime());
  for (const an of g.querySelectorAll('animateMotion, animate[attributeName="opacity"]')) an.beginElement();
  setTimeout(() => g.remove(), duree * 1000 + 300);
}
