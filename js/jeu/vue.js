// La caméra du village : on glisse pour se déplacer, on zoome (molette, deux doigts, boutons + / −),
// et quand on entre dans un bâtiment, la vue plonge dessus avant d'ouvrir la page (effet de zoom).
// La position est gardée pendant la visite : après une plantation ou un retour, on retrouve la même vue.

import { HAUTEUR_CASE } from './iso.js';

const ZOOM_MIN = 1, ZOOM_MAX = 4;
let memoire = null;                    // { cx, cy, z } de la dernière vue
let avantPlongee = null;               // la vue d'avant l'entrée dans un bâtiment (pour reculer au retour)
let dejaVu = false;                   // le zoom d'entrée ne se joue qu'une fois par visite
const sansAnimation = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function activerVue(scene, cadre) {
  const svg = scene.querySelector('svg');
  const etat = memoire ? { ...memoire } : vueDeDepart(scene, svg, cadre);
  let glisse = null, pinces = new Map(), aBouge = false;

  const largeurBase = () => {
    const r = scene.getBoundingClientRect(), ratio = r.width / Math.max(1, r.height);
    return Math.max(cadre.largeur, cadre.hauteur * ratio);   // à z = 1, toute l'île est visible
  };
  // Sur un petit écran, une case doit faire au moins 44 points de haut pour être touchée du doigt (idée 318).
  const zoomCases = () => {
    const r = scene.getBoundingClientRect();
    return r.width && (r.width < 700 || r.height < 500) ? (47 / HAUTEUR_CASE) * largeurBase() / r.width : 0;
  };
  const zoomMax = () => Math.max(ZOOM_MAX, zoomCases());
  function borner() {
    etat.z = Math.min(zoomMax(), Math.max(ZOOM_MIN, etat.z));
    etat.cx = Math.min(cadre.x + cadre.largeur, Math.max(cadre.x, etat.cx));
    etat.cy = Math.min(cadre.y + cadre.hauteur, Math.max(cadre.y, etat.cy));
  }
  function appliquer() {
    const r = scene.getBoundingClientRect();
    if (!scene.isConnected || !r.width || !r.height) return;   // scène remplacée ou cachée : ne rien toucher
    borner();
    const l = largeurBase() / etat.z, hauteur = l * (r.height / Math.max(1, r.width));
    svg.setAttribute('viewBox', `${(etat.cx - l / 2).toFixed(1)} ${(etat.cy - hauteur / 2).toFixed(1)} ${l.toFixed(1)} ${hauteur.toFixed(1)}`);
    memoire = { ...etat };
  }
  // Point de l'écran → point du dessin.
  function versDessin(clientX, clientY) {
    const r = scene.getBoundingClientRect(), l = largeurBase() / etat.z;
    return [etat.cx + (clientX - r.left - r.width / 2) * (l / r.width), etat.cy + (clientY - r.top - r.height / 2) * (l / r.width)];
  }
  // Zoomer en gardant le point (clientX, clientY) sous le doigt.
  function zoomer(facteur, clientX, clientY) {
    const [ax, ay] = versDessin(clientX, clientY);
    etat.z = Math.min(zoomMax(), Math.max(ZOOM_MIN, etat.z * facteur));
    const [bx, by] = versDessin(clientX, clientY);
    etat.cx += ax - bx; etat.cy += ay - by;
    appliquer();
  }
  // Animation douce vers une vue (promesse résolue à la fin).
  function allerVers(cible, duree = 450) {
    if (sansAnimation()) { Object.assign(etat, cible); appliquer(); return Promise.resolve(); }
    const depart = { ...etat }, t0 = performance.now();
    return new Promise(fin => {
      const pas = t => {
        const k = Math.min(1, (t - t0) / duree), e = 1 - (1 - k) ** 3;
        for (const c of ['cx', 'cy', 'z']) etat[c] = depart[c] + ((cible[c] ?? depart[c]) - depart[c]) * e;
        appliquer();
        if (k < 1) requestAnimationFrame(pas); else fin();
      };
      requestAnimationFrame(pas);
    });
  }

  scene.addEventListener('wheel', e => { if (e.target.closest('.panneau, .panneau-musique')) return; e.preventDefault(); zoomer(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  scene.addEventListener('pointerdown', e => {
    if (e.target.closest('.commandes-vue, .panneau, .hud')) return;
    pinces.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinces.size === 1) { glisse = { x: e.clientX, y: e.clientY, cx: etat.cx, cy: etat.cy }; aBouge = false; }
  });
  scene.addEventListener('pointermove', e => {
    if (!pinces.has(e.pointerId)) return;
    const avant = pinces.get(e.pointerId);
    pinces.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinces.size === 2) {                                   // deux doigts : pincer pour zoomer
      const [p, q] = [...pinces.values()], autre = [...pinces.entries()].find(([id]) => id !== e.pointerId)[1];
      const dAvant = Math.hypot(avant[0] - autre[0], avant[1] - autre[1]), dApres = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (dAvant > 0) zoomer(dApres / dAvant, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      aBouge = true; glisse = null; return;
    }
    if (!glisse) return;
    const dx = e.clientX - glisse.x, dy = e.clientY - glisse.y;
    if (!aBouge && Math.hypot(dx, dy) < 6) return;
    if (!aBouge) { aBouge = true; scene.classList.add('glisse'); try { scene.setPointerCapture(e.pointerId); } catch { /* rien */ } }
    const r = scene.getBoundingClientRect(), echelle = (largeurBase() / etat.z) / r.width;
    etat.cx = glisse.cx - dx * echelle; etat.cy = glisse.cy - dy * echelle;
    appliquer();
  });
  const lacher = e => { pinces.delete(e.pointerId); if (!pinces.size) { glisse = null; scene.classList.remove('glisse'); } };
  scene.addEventListener('pointerup', lacher);
  scene.addEventListener('pointercancel', lacher);
  // Après un glissement, le clic qui suit ne doit rien ouvrir ni planter.
  scene.addEventListener('click', e => {
    if (aBouge) { e.preventDefault(); e.stopPropagation(); aBouge = false; return; }
    const lien = e.target.closest('a.batiment, a.lien-etiquette');
    if (!lien) return;
    e.preventDefault();
    const href = lien.getAttribute('href');
    scene.classList.add('plonge');
    avantPlongee = { cx: etat.cx, cy: etat.cy, z: etat.z };
    allerVers({ cx: Number(lien.dataset.cx), cy: Number(lien.dataset.cy), z: ZOOM_MAX }, 420).then(() => { location.hash = href; });
  }, true);

  const observateur = new ResizeObserver(() => { if (scene.isConnected) appliquer(); else observateur.disconnect(); });
  observateur.observe(scene);
  appliquer();
  if (!dejaVu) {                                              // première arrivée : petit zoom d'entrée vers la forêt
    dejaVu = true;
    const cible = { ...etat };
    etat.z = Math.max(ZOOM_MIN, cible.z * 0.8); appliquer();
    allerVers(cible, 700);
  } else if (avantPlongee) {                                  // retour d'un bâtiment : la vue recule doucement
    const cible = avantPlongee; avantPlongee = null;
    allerVers(cible, 500);
  }

  return {
    plus: () => { const r = scene.getBoundingClientRect(); zoomer(1.3, r.left + r.width / 2, r.top + r.height / 2); },
    moins: () => { const r = scene.getBoundingClientRect(); zoomer(1 / 1.3, r.left + r.width / 2, r.top + r.height / 2); },
    recentrer: () => allerVers(vueDeDepart(scene, svg, cadre)),
    surBatiment: lien => { const a = [...svg.querySelectorAll('a.batiment')].find(e => e.getAttribute('href') === lien); if (a) allerVers({ cx: Number(a.dataset.cx), cy: Number(a.dataset.cy), z: Math.max(etat.z, 1.5) }); },
    surForet: () => allerVers({ cx: Number(svg.dataset.foretX), cy: Number(svg.dataset.foretY), z: Math.max(etat.z, 1.8) }),
    // Pour construire : comme surForet, et assez près pour toucher les cases du doigt sur un téléphone.
    surCases: () => allerVers({ cx: Number(svg.dataset.foretX), cy: Number(svg.dataset.foretY), z: Math.max(etat.z, 1.8, zoomCases()) }),
  };
}

// Vue de départ : toute l'île sur un grand écran ; sur un téléphone (écran haut et étroit), zoom sur la forêt.
function vueDeDepart(scene, svg, cadre) {
  const r = scene.getBoundingClientRect(), ratio = r.width / Math.max(1, r.height);
  const z = ratio < 0.9 ? 2.2 : ratio < 1.3 ? 1.4 : 1.05;
  return { cx: Number(svg.dataset.foretX), cy: Number(svg.dataset.foretY) - (ratio < 0.9 ? 20 : 40), z };
}
