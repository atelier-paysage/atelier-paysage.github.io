// Un bâtiment acheté s'implante sous les yeux de l'élève (idée 323, choix d'Anthony du 31/12/2026) : le chantier monte
// pièce par pièce dans la poussière, puis l'échafaudage s'enlève et les confettis partent, avec une petite musique.
// Dessin en unités du village, depuis le coin arrière du bâtiment : il occupe le losange (0,0) (96,48) (0,96) (-96,48).
// Une image ne dépend que du temps t (en secondes) : on peut vérifier n'importe quel instant.
import * as M from '../musique.js';      // « M. » : un navigateur qui a gardé l'ancienne musique ne bloque pas la page

export const DUREE = 5.6;
const NS = 'http://www.w3.org/2000/svg';
const el = (parent, nom, a = {}) => { const e = document.createElementNS(NS, nom); for (const k in a) e.setAttribute(k, a[k]); parent.append(e); return e; };
const borne = v => Math.max(0, Math.min(1, v)), part = (t, a, b) => borne((t - a) / (b - a));
const sort = p => 1 - (1 - p) ** 3, entre = p => p * p;
const rebond = p => (p < .72 ? (p / .72) ** 2 : 1 - .07 * Math.sin(Math.PI * (p - .72) / .28));
const hasard = g => () => { g = (g * 16807) % 2147483647; return (g - 1) / 2147483646; };
const FETE = 2.6;   // dans le mélange : la fête commence quand l'échafaudage s'enlève
const TERRE = ['#d8c39c', '#e9dcc0', '#c9b088', '#f1e8d4'];

// Des bouffées de poussière : chaque grain gonfle, s'écarte et s'efface.
function poussiere(calque) {
  const grains = [];
  return { souffler(x, y, t0, n, { large = 20, force = 26, taille = 9, vie = .8, r }) {
    for (let i = 0; i < n; i++) { const c = (r() * 2 - 1); grains.push({ e: el(calque, 'circle', { fill: TERRE[i % 4], opacity: 0 }), x: x + c * large, y: y + (r() - .5) * large * .35, vx: c * force, vy: -6 - r() * 16, t0: t0 + r() * .12, vie: vie * (.7 + r() * .6), r: taille * (.6 + r() * .7) }); }
  }, image(t) {
    for (const g of grains) { const p = (t - g.t0) / g.vie; if (p <= 0 || p >= 1) { g.e.setAttribute('opacity', 0); continue; }
      const s = sort(p); g.e.setAttribute('cx', (g.x + g.vx * s).toFixed(1)); g.e.setAttribute('cy', (g.y + g.vy * s).toFixed(1)); g.e.setAttribute('r', (g.r * (.35 + .9 * s)).toFixed(1)); g.e.setAttribute('opacity', (.85 * (1 - p) ** 1.2).toFixed(2)); }
  } };
}
// Trois fusées qui éclatent en confettis ; t = 0 au départ de la fête.
function fusees(fx, haut, r) {
  const COUL = ['#e0413a', '#f2c81e', '#3f8f5a', '#3a7fc0', '#e58fb0', '#f08a2c', '#ffffff'], bouts = [], tirs = [[-70, haut - 34, .35], [64, haut - 48, .6], [0, haut - 78, .85]];
  const traits = tirs.map(() => el(fx, 'path', { stroke: '#f6d04a', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' })), eclats = tirs.map(() => el(fx, 'circle', { fill: 'none', stroke: '#fff3b8' }));
  tirs.forEach(([x, y, t0], k) => { for (let i = 0; i < 46; i++) { const a = r() * 6.283, v = 40 + r() * 95; bouts.push({ e: el(fx, 'rect', { width: 8, height: 5, x: -4, y: -2.5, rx: 1, fill: COUL[(i + k) % 7] }), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - 34, t0: t0 + .38, vie: 1.4 + r() * .7, w: 200 + r() * 500, b: r() * 6, f: 4 + r() * 6 }); } });
  return t => {
    tirs.forEach(([x, y, t0], k) => { const m = part(t, t0, t0 + .38), d = 80, y1 = d + (y - d) * sort(m), y0 = d + (y - d) * sort(borne(m - .25)); traits[k].setAttribute('d', `M${x} ${y0.toFixed(1)}L${x} ${y1.toFixed(1)}`); voir(traits[k], m > 0 && m < 1 ? 1 : 0);
      const q = part(t, t0 + .38, t0 + .75); eclats[k].setAttribute('cx', x); eclats[k].setAttribute('cy', y); eclats[k].setAttribute('r', (6 + 52 * sort(q)).toFixed(1)); eclats[k].setAttribute('stroke-width', (6 * (1 - q)).toFixed(1)); voir(eclats[k], q > 0 && q < 1 ? 1 - q : 0); });
    for (const b of bouts) { const a = t - b.t0, q = a / b.vie; if (q <= 0 || q >= 1) { b.e.setAttribute('opacity', 0); continue; } const f = (1 - Math.exp(-2.6 * a)) / 2.6; b.e.setAttribute('opacity', (q > .75 ? (1 - q) * 4 : 1).toFixed(2));
      b.e.setAttribute('transform', `translate(${(b.x + b.vx * f + Math.sin(a * b.f + b.b) * 5).toFixed(1)} ${(b.y + b.vy * f + 44 * a * a).toFixed(1)}) rotate(${(b.w * a).toFixed(0)}) scale(1 ${(.35 + .65 * Math.abs(Math.cos(a * b.f + b.b))).toFixed(2)})`); }
  };
}
const voir = (g, o) => g.setAttribute('opacity', o.toFixed(2));
const autour = (r, faire) => { for (let i = 0; i < 12; i++) { const k = i / 11, gauche = k < .5, q = gauche ? k * 2 : (k - .5) * 2; faire(gauche ? -96 + 96 * q : 96 * q, gauche ? 48 + 48 * q : 96 - 48 * q); } };   // les deux bords de devant

// corps : le groupe (vide ou non) à animer ; ancien et neuf : les deux dessins → image(t)
export function preparer(corps, { ancien, neuf, hauteur }) {
  const r = hasard(692); corps.replaceChildren();
  const sol = el(corps, 'g'), gA = el(corps, 'g'), gN = el(corps, 'g'), fx = el(corps, 'g', { 'pointer-events': 'none' }); gA.innerHTML = ancien; gN.innerHTML = neuf;
  const nuage = poussiere(fx), fete = fusees(fx, 48 - hauteur, r);
  const partir = t => { const p = entre(part(t, 0, .35)); voir(gA, 1 - p); gA.setAttribute('transform', `translate(0 60) scale(1 ${(1 - .55 * p).toFixed(3)}) translate(0 -60)`); };
  const terre = el(sol, 'path', { d: 'M0 6L90 50L0 94L-90 50z', fill: '#b48a5c', stroke: '#96703f', 'stroke-width': 1.5 });
  // Les pièces : le dessin découpé en morceaux qui se suivent (du fond vers l'avant). Une pièce = une grande face et ses détails.
  const tout = [...gN.childNodes].filter(e => e.nodeType === 1), surface = e => { try { const b = e.getBBox(); return b.width * b.height; } catch { return 0; } };
  const total = tout.reduce((s, e) => s + Math.sqrt(surface(e)), 0), N = 13, pieces = []; let g = null, somme = 0;
  for (const e of tout) { if (!g || somme >= total / N) { g = el(gN, 'g'); pieces.push({ g }); somme = 0; } somme += Math.sqrt(surface(e)); g.append(e); }
  const pas = 1.95 / pieces.length;
  pieces.forEach((p, i) => { const b = p.g.getBBox(); p.t0 = .5 + i * pas; p.x = i % 2 ? 16 : -16; nuage.souffler(b.x + b.width / 2, Math.min(94, b.y + b.height), p.t0 + .24, 4, { large: Math.min(46, b.width / 2), force: 20, taille: 7, vie: .6, r }); });
  const echaf = el(fx, 'g'), T = (a, b, c = '#c9a15f', w = 3) => el(echaf, 'path', { d: `M${a}L${b}`, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', fill: 'none' }), H = Math.min(100, hauteur * .72);
  for (const z of [H * .45, H * .88]) { T([-104, 50 - z], [0, 102 - z], '#a87b40', 5); T([0, 102 - z], [104, 50 - z], '#8f6632', 5); }
  for (const k of [0, 1 / 3, 2 / 3, 1]) { T([-104 + 104 * k, 50 + 52 * k], [-104 + 104 * k, 50 + 52 * k - H]); if (k) T([104 * k, 102 - 52 * k], [104 * k, 102 - 52 * k - H]); }
  fx.prepend(echaf);
  nuage.souffler(0, 60, .05, 14, { large: 70, force: 40, taille: 13, vie: .8, r });
  autour(r, (x, y) => nuage.souffler(x, y, 2.75, 4, { large: 14, force: x * .35, taille: 15, vie: 1, r })); nuage.souffler(0, 40, 2.75, 14, { large: 80, force: 34, taille: 17, vie: .9, r });
  const image = t => { partir(t); voir(terre, part(t, .15, .4) * (1 - part(t, 2.9, 3.4)));
    for (const p of pieces) { const q = part(t, p.t0, p.t0 + .34); p.g.setAttribute('opacity', part(t, p.t0, p.t0 + .08).toFixed(2)); p.g.setAttribute('transform', q >= 1 ? '' : `translate(${(p.x * (1 - q)).toFixed(1)} ${(-78 * (1 - rebond(q))).toFixed(1)})`); }
    const m = sort(part(t, .3, .6)), d = entre(part(t, 2.8, 3.1)); voir(echaf, part(t, .3, .42) * (1 - d)); echaf.setAttribute('transform', `translate(0 ${(24 * (1 - m) + 34 * d).toFixed(1)})`); fete(t - FETE); };
  return t => { image(t); nuage.image(t); };
}

// Les sons sont fabriqués par le navigateur : aucun fichier.
export function bruiter(ctx, sortie) {
  let t0 = ctx.currentTime + .03;
  const r = hasard(41), long = ctx.sampleRate * 2, bruit = ctx.createBuffer(1, long, ctx.sampleRate), d = bruit.getChannelData(0); for (let i = 0; i < long; i++) d[i] = r() * 2 - 1;
  const env = (t, a, v, dur) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(sortie); return g; };
  const note = (f, t, dur, v = .14, forme = 'triangle', f2) => { const o = ctx.createOscillator(); o.type = forme; o.frequency.setValueAtTime(f, t0 + t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + t + dur); o.connect(env(t0 + t, .012, v, dur)); o.start(t0 + t); o.stop(t0 + t + dur + .02); };
  const souffle = (t, dur, v, f, f2 = f, type = 'lowpass', a = .02) => { const s = ctx.createBufferSource(); s.buffer = bruit; s.loop = true; const q = ctx.createBiquadFilter(); q.type = type; q.Q.value = .8; q.frequency.setValueAtTime(f, t0 + t); q.frequency.exponentialRampToValueAtTime(f2, t0 + t + dur); s.connect(q); q.connect(env(t0 + t, a, v, dur)); s.start(t0 + t, r()); s.stop(t0 + t + dur + .02); };
  const poc = (t, f, v = .2) => { note(f, t, .09, v, 'triangle', f * .55); souffle(t, .05, v * .7, 2400, 900, 'bandpass', .003); }, boum = (t, v = .4) => { note(120, t, .35, v, 'sine', 42); souffle(t, .5, v * .5, 700, 120); };
  souffle(.05, .5, .13, 900, 250); for (let i = 0; i < 13; i++) poc(.5 + i * 1.95 / 13 + .24, [330, 392, 294, 440][i % 4] * (1 + i * .02), .19); boum(2.75, .34);
  t0 += FETE;
  [.35, .6, .85].forEach(t => { note(600, t, .36, .035, 'sine', 1500); souffle(t + .38, .45, .2, 1800, 350, 'lowpass', .004); });
    [[523, .75, .16], [523, .92, .1], [523, 1.03, .1], [659, 1.15, .22], [587, 1.4, .16], [659, 1.57, .16], [784, 1.75, 1.1]].forEach(([f, t, l]) => { note(f, t, l + .16, .15); note(f * 2, t, l + .1, .035, 'sine'); }); [262, 330, 392, 523].forEach(f => note(f, 1.75, 1.4, .06)); [1568, 2093, 2637].forEach((f, i) => note(f, 1.95 + i * .1, .5, .03, 'sine'));
}

// Joue l'animation sur le bâtiment déjà dessiné. ancien : le contenu de son dessin d'avant (dans le repère du village).
// quandFete : appelé une seule fois, quand le bâtiment est fini (ou si l'élève part avant la fin).
// quandFini : appelé quand tout est terminé (les messages et les boutons du village reviennent).
export function implanter(svg, lien, { ancien, hauteur, quandFete, quandFini }) {
  const les = classe => [...svg.querySelectorAll(classe)].find(a => a.getAttribute('href') === lien);
  const groupe = les('a.batiment')?.querySelector('.corps > g'), etiquette = les('a.lien-etiquette');
  let dire = () => { dire = () => {}; quandFete?.(); };
  if (!groupe) { dire(); quandFini?.(); return; }
  const neuf = groupe.innerHTML, [x, y] = groupe.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
  let image;
  const finir = () => { groupe.innerHTML = neuf; etiquette?.removeAttribute('opacity'); dire(); quandFini?.(); };
  try { image = preparer(groupe, { ancien: `<g transform="translate(${-x},${-y})">${ancien}</g>`, neuf, hauteur }); image(0); } catch { finir(); return; }
  let depart = 0, couper = null;
  const pas = maintenant => {
    if (!depart) { depart = maintenant; couper = M.jouerSon?.(bruiter, DUREE); }
    const t = (maintenant - depart) / 1000;
    if (!groupe.isConnected) { couper?.(); dire(); return; }       // le village a été redessiné, ou l'élève a changé de page
    if (t >= DUREE) { finir(); return; }
    image(t); if (t >= FETE + .6) dire();
    etiquette?.setAttribute('opacity', Math.min(1, Math.max(1 - t / .25, (t - DUREE + .4) / .4, 0)).toFixed(2));
    requestAnimationFrame(pas);
  };
  setTimeout(() => requestAnimationFrame(pas), 450);               // la vue arrive d'abord sur le bâtiment
}
