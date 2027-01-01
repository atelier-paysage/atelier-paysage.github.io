// Le plateau de « La course du jardinier » en mouvement (idée 341, demande d'Anthony du 01/01/2027) : des gestes doux.
// Le jardinier saute de case en case, prend l'escalier au bout de la terrasse, grimpe l'échelle barreau par barreau,
// glisse sur l'échelle cassée, regarde où il va et respire en attendant son tour.
// Rien ici ne décide de la partie : course.js donne les positions, la scène les montre. Le temps vient de simples
// minuteries : une animation coupée (page cachée) ne change rien. Mode calme, « réduire les animations » ou page cachée : résultat direct.
import { h } from '../dom.js';
import { son } from './sons-jeux.js';
import { bruit } from './course-sons.js';
import { VUE, dessinerJardin, dessinerPion, placePion, placeAnneau, cheminEscalier, cheminEchelle } from './course-decor.js';
import { EFFETS } from './course-effets.js';

export const pause = ms => new Promise(r => setTimeout(r, ms));
export const sansMouvement = () => document.hidden || document.documentElement.dataset.calme === 'oui' || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const SOUPLE = 'cubic-bezier(.4, .05, .6, .95)';
const pose = (y = 0, r = 0, sx = 1, sy = 1) => `translateY(${y}px) rotate(${r}deg) scale(${sx}, ${sy})`;
const a = ([x, y]) => `translate(${x}px, ${y}px)`;

// positions : le tableau des positions, tenu par course.js ; joueurs : le nombre de joueurs.
export function creerScene({ cases, montees, descentes, speciales, couleurs, joueurs, positions }) {
  let qui = 0, zoom = 1, toutVoir = false, coin = [0, 0];
  const svg = contenu => `<svg viewBox="0 0 ${VUE.l} ${VUE.h}" aria-hidden="true"><g transform="translate(${-VUE.x} ${-VUE.y})">${contenu}</g></svg>`;
  // Deux calques : le décor, qui ne bouge pas, et les jardiniers. L'ordinateur ne redessine que le second.
  const monde = h('div', { class: 'monde-course', html: svg(dessinerJardin({ cases, montees, descentes, speciales }))
    + svg(`<ellipse class="anneau-tour"/><g class="pions-course">${Array.from({ length: joueurs }, (_, i) => `<g class="pion-course"><g class="saut-pion"><g class="souffle-pion">${dessinerPion(couleurs[i % couleurs.length])}</g></g></g>`).join('')}</g><g class="effets-course"></g>`) });
  const vue = h('div', { class: 'vue-course', role: 'img' }, monde);
  const loupe = h('button', { type: 'button', class: 'bouton loupe-course', onclick: () => { toutVoir = !toutVoir; bruit(toutVoir ? 'loin' : 'pres'); cadrer(500); } });
  const el = h('div', { class: 'cadre-plateau' }, vue, loupe);
  const pions = [...monde.querySelectorAll('.pion-course')], sauts = pions.map(p => p.querySelector('.saut-pion')), yeux = pions.map(p => p.querySelector('.yeux-pion'));
  const anneau = monde.querySelector('.anneau-tour'), effets = monde.querySelector('.effets-course'), battants = [...monde.querySelectorAll('.battant')];
  const ordre = positions.map((_, i) => i);                        // qui est dessiné devant qui : le joueur du tour passe devant
  const ou = i => { const ensemble = ordre.filter(j => positions[j] === positions[i]); return placePion(positions[i], ensemble.indexOf(i), ensemble.length, cases - 1); };

  // ——— La vue : tout le jardin, ou près du joueur sur un petit écran. Elle glisse vers lui sans à-coup. ———
  function cadrer(duree = 0) {
    const petit = vue.clientWidth > 0 && vue.clientWidth < 620, avant = zoom, ancien = coin;
    zoom = petit && !toutVoir ? 1.9 : 1;
    loupe.hidden = !petit; loupe.textContent = toutVoir ? '🔍 Près du joueur' : '🗺️ Tout le jardin';
    const [x, y] = ou(qui), borne = v => Math.min(0, Math.max(1 - zoom, v)), pc = (v, z = 1) => `translate(${(v[0] / zoom * 100).toFixed(2)}%, ${(v[1] / zoom * 100).toFixed(2)}%) scale(${z})`;
    coin = [borne(.5 - zoom * (x - VUE.x) / VUE.l), borne(.55 - zoom * (y - 20 - VUE.y) / VUE.h)];
    monde.style.width = `${zoom * 100}%`;
    monde.style.transform = pc(coin);
    if (duree && !sansMouvement() && (avant !== zoom || ancien.some((v, i) => v !== coin[i]))) monde.animate([{ transform: pc(ancien, avant / zoom) }, { transform: pc(coin) }], { duration: duree, easing: 'ease-in-out' });
  }
  if (typeof ResizeObserver !== 'undefined') { let large = 0; new ResizeObserver(() => { if (vue.clientWidth !== large) { large = vue.clientWidth; requestAnimationFrame(() => cadrer()); } }).observe(vue); }

  // Le regard : 'gauche', 'droite', 'dos' (il monte, on ne voit plus son visage) ou rien (il nous regarde).
  const regarder = (i, sens = '') => { yeux[i].dataset.sens = sens; };
  const sensDe = (de, vers) => (vers[0] > de[0] + 2 ? 'droite' : vers[0] < de[0] - 2 ? 'gauche' : '');
  function placer() {
    pions.forEach((g, i) => { g.style.transform = a(ou(i)); });
    for (const [cle, v] of Object.entries(placeAnneau(positions[qui], ou(qui), cases - 1))) anneau.setAttribute(cle, v);
  }

  // Un trajet : etapes = [{ vers, ms, saut, penche, pas }]. Le pion suit tout le chemin d'un seul élan.
  async function trajet(i, cible, etapes, suivre = true) {
    const depart = ou(i);
    positions[i] = cible;
    if (sansMouvement()) { placer(); if (suivre) cadrer(); return; }
    const g = pions[i], total = etapes.reduce((s, e) => s + e.ms, 0), chemin = [{ transform: a(depart), easing: SOUPLE }], corps = [{ transform: pose(0, 0, 1.03, .96), easing: 'ease-out' }];
    if (!etapes.at(-1).sur) etapes.at(-1).vers = ou(i);
    let t = 0;
    for (const e of etapes) {
      const debut = t; t += e.ms;
      chemin.push({ transform: a(e.vers), offset: t / total, easing: e.allure ?? SOUPLE });
      corps.push({ transform: pose(-(e.saut ?? 0), e.penche ?? 0), offset: (debut + e.ms * .45) / total, easing: 'ease-in' }, { transform: pose(0, (e.penche ?? 0) / 2, 1.03, .96), offset: t / total, easing: 'ease-out' });
    }
    anneau.classList.remove('visible'); g.classList.remove('attend'); g.classList.add('en-marche');
    placer();
    g.animate(chemin, { duration: total }); sauts[i].animate(corps, { duration: total });
    if (suivre) cadrer(Math.max(600, total));
    const t0 = performance.now(); let de = depart; t = 0;
    for (const e of etapes) {
      regarder(i, e.regard ?? sensDe(de, e.vers));
      t += e.ms; de = e.vers;
      await pause(Math.max(0, t - (performance.now() - t0)));
      if (e.pas) son('pas');
    }
    g.classList.remove('en-marche'); regarder(i);
    sauts[i].animate([{ transform: pose(0, 0, 1.06, .92) }, { transform: pose(-2, 0, .98, 1.03) }, { transform: pose() }], { duration: 260, easing: 'ease-out' });   // la petite retombée
  }

  // De case en case. Au bout d'une terrasse, il prend l'escalier.
  async function marcher(i, cible) {
    cible = Math.max(0, Math.min(cases - 1, cible));
    const depart = positions[i], sens = Math.sign(cible - depart), etapes = [];
    for (let k = depart; k !== cible; k += sens) {
      const vers = placePion(k + sens, 0, 1, cases - 1), [bas, haut] = cheminEscalier(Math.min(k, k + sens)) ?? [];
      if (bas) {
        const monte = sens > 0;
        etapes.push({ vers: monte ? bas : haut, ms: 130, saut: 5 }, { vers: monte ? haut : bas, ms: 210, saut: 8, regard: monte ? 'dos' : '', pas: true }, { vers, ms: 150, saut: 5, pas: true });
      } else etapes.push({ vers, ms: 200, saut: 11, pas: true, penche: vers[0] > placePion(k, 0, 1, cases - 1)[0] ? 4 : -4 });
    }
    if (!etapes.length) return;
    etapes[0].ms += 50; etapes.at(-1).ms += 50;                     // départ et arrivée en douceur
    await trajet(i, cible, etapes);
  }

  // L'échelle : barreau par barreau en montant ; d'une glissade sur l'échelle cassée.
  async function parEchelle(i, cible) {
    const monte = cible > positions[i], pieds = cheminEchelle(monte ? positions[i] : cible), barreaux = pieds.length;
    const bruitage = monte ? 'echelle' : 'glissade', delai = monte ? 110 : 160;
    if (sansMouvement()) bruit(bruitage); else setTimeout(() => bruit(bruitage), delai);
    await trajet(i, cible, monte
      ? [...pieds.map((vers, n) => ({ vers, ms: n ? 130 : 160, saut: 2, regard: 'dos', penche: n % 2 ? 4 : -4 })), { vers: null, ms: 220, saut: 8, regard: 'dos' }].map(finir)
      : [{ vers: pieds[barreaux - 1], ms: 220, saut: 4 }, { vers: pieds[0], ms: 480, saut: 0, penche: 7, regard: '', allure: 'ease-out' }, { vers: null, ms: 180, saut: 5 }].map(finir));
    function finir(e) { return e.vers ? e : { ...e, vers: placePion(cible, 0, 1, cases - 1) }; }
  }

  // Deux jardiniers échangent leur place : l'un passe au-dessus, l'autre en dessous.
  async function echanger(i, j) {
    const [cj, ci] = [positions[i], positions[j]];
    positions[i] = ci; positions[j] = cj;
    const vi = ou(i), vj = ou(j);
    positions[i] = cj; positions[j] = ci;
    bruit('echange');
    await Promise.all([trajet(i, ci, [{ vers: vi, sur: true, ms: 750, saut: 34 }]), trajet(j, cj, [{ vers: vj, sur: true, ms: 750, saut: 10 }], false)]);
    placer();
  }

  // La réaction d'une case, avec son bruit, près du jardinier (ou dans tout le jardin pour le vent).
  async function reaction(nom, i = qui) {
    bruit(nom);
    const effet = EFFETS[nom];
    if (sansMouvement() || !effet) return;
    const groupe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    if (!effet.partout) groupe.setAttribute('transform', `translate(${ou(i).join(' ')})`);
    groupe.innerHTML = effet.pieces.map(([dessin]) => `<g style="opacity:0">${dessin}</g>`).join('');
    effets.append(groupe);
    let fin = 0;
    effet.pieces.forEach(([, images, reglages], n) => {
      const piece = groupe.children[n], visible = images.map((im, x) => (im.opacity == null && (x === 0 || x === images.length - 1) ? { ...im, opacity: 1 } : im));
      piece.animate(visible, { easing: 'ease-in-out', ...reglages }); fin = Math.max(fin, reglages.duration + (reglages.delay ?? 0));
    });
    setTimeout(() => groupe.remove(), fin + 50);
    if (['orage', 'taupe', 'herisson', 'limace'].includes(nom)) sauts[i].animate([{ transform: pose() }, { transform: pose(0, 5, 1.02, .95), offset: .4 }, { transform: pose() }], { duration: 800, easing: 'ease-in-out', delay: 120 });
    if (['pousse', 'arrosoir', 'rejouer', 'defi'].includes(nom)) sauts[i].animate([{ transform: pose() }, { transform: pose(-9, 0, .98, 1.03), offset: .45 }, { transform: pose(0, 0, 1.04, .95), offset: .85 }, { transform: pose() }], { duration: 420, easing: 'ease-in-out', delay: 80 });
    await pause(effet.attente);
  }

  return {
    el, marcher, parEchelle, echanger, reaction,
    // Le coup de vent : les autres reculent tous ensemble, d'un même mouvement.
    async vent(reculer) { await reaction('vent'); reculer(); placer(); if (!sansMouvement()) await pause(600); },
    async portail() { battants.forEach(b => b.classList.add('ouvert')); await reaction('portail'); },
    decu() { if (!sansMouvement()) sauts[qui].animate([{ transform: pose() }, { transform: pose(0, 0, 1.03, .92), offset: .4 }, { transform: pose() }], { duration: 600, easing: 'ease-in-out' }); },
    // Tout le monde à sa place ; le joueur du tour passe devant, la vue va vers lui, il fait un petit bond.
    tour(nouveau, { saluer = true, duree = 700 } = {}) {
      const change = nouveau !== qui;
      qui = nouveau;
      if (ordre.at(-1) !== qui) { ordre.push(...ordre.splice(ordre.indexOf(qui), 1)); pions[qui].parentNode.append(pions[qui]); }
      placer(); cadrer(duree);
      pions.forEach((g, i) => g.classList.toggle('attend', i === qui));
      anneau.classList.toggle('visible', joueurs > 1);
      if (change && saluer && !sansMouvement()) sauts[qui].animate([{ transform: pose() }, { transform: pose(-8, 0, .98, 1.03), offset: .45 }, { transform: pose(0, 0, 1.04, .95), offset: .85 }, { transform: pose() }], { duration: 420, delay: 350, easing: 'ease-in-out' });
    },
    attendre() { pions[qui].classList.add('attend'); placer(); anneau.classList.toggle('visible', joueurs > 1); },
    decrire(texte) { vue.setAttribute('aria-label', texte); },
  };
}
