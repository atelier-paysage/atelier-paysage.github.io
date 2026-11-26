// Les canards de la mare : une famille de colverts. La cane mène, les canetons la suivent de près ; le mâle fait ses
// propres détours (plus loin dans l'eau, dans l'herbe) et revient régulièrement retrouver la famille (points de
// rendez-vous communs, atteints au même moment). Ils nagent, sortent se promener, et vont jusqu'au bassin de la forêt.
// Le canard se retourne selon le sens de la marche ; ses pattes n'apparaissent que sur l'herbe.
import { ecran } from './iso.js';
import { hasard } from './faune.js';

const f1 = v => v.toFixed(1);

// Le trajet de la famille (points de rendez-vous) : un tour de mare, une sortie dans l'herbe, le bassin s'il y en a un.
function trajet(cx, cy, r, bassin = null) {
  const tour = (n, depart) => Array.from({ length: n }, (_, i) => {
    const a = depart + (i / n) * Math.PI * 2;
    return { x: cx + Math.cos(a) * r * 0.75, y: cy + Math.sin(a) * r * 0.5, eau: true };
  });
  const herbe = (x, y) => ({ x, y, eau: false });
  const visite = [];
  if (bassin) {
    const ronde = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return { x: bassin.x + Math.cos(a) * 0.28, y: bassin.y + Math.sin(a) * 0.18, eau: true }; });
    const milieu = { x: (cx - r + bassin.x) / 2, y: (cy + bassin.y) / 2 + 0.6 };
    visite.push({ x: cx - r * 0.9, y: cy, eau: true }, herbe(cx - r * 1.4, cy + 0.2), herbe(milieu.x, milieu.y), herbe(bassin.x + 0.7, bassin.y + 0.3),
      ...ronde, ...ronde, herbe(bassin.x + 0.7, bassin.y - 0.2), herbe(milieu.x, milieu.y - 0.5), herbe(cx - r * 1.4, cy - 0.2), { x: cx - r * 0.8, y: cy, eau: true });
  }
  return [
    ...tour(12, 0),
    ...visite,
    { x: cx + r * 0.9, y: cy + r * 0.5, eau: true }, herbe(cx + r * 1.5, cy + r * 1.2), herbe(cx + r * 1.2, cy + r * 2.1), herbe(cx + r * 0.3, cy + r * 2.4),
    herbe(cx - r * 0.2, cy + r * 1.7), { x: cx, y: cy + r * 0.8, eau: true },
    ...tour(12, Math.PI / 2),
    { x: cx - r * 0.9, y: cy - r * 0.4, eau: true }, herbe(cx - r * 1.6, cy - r * 0.9), herbe(cx - r * 1.4, cy - r * 1.8), herbe(cx - r * 0.6, cy - r * 1.6),
    { x: cx - r * 0.3, y: cy - r * 0.7, eau: true },
  ];
}

function canard(taille, couleurs) {
  const k = taille;
  const pattes = `<g class="pattes"><path d="M ${-1.5 * k} 0 l 0 ${2.5 * k} M ${1.5 * k} 0 l 0 ${2.5 * k}" stroke="#e8902c" stroke-width="${1.2 * k}" stroke-linecap="round"/></g>`;
  const rond = `<ellipse class="rond-eau" cx="0" cy="${0.6 * k}" rx="${8 * k}" ry="${2.4 * k}" fill="none" stroke="#e4f3fa" stroke-width="1"/>`;
  return { pattes, rond, corps: `<ellipse cx="0" cy="${-3 * k}" rx="${6 * k}" ry="${3.6 * k}" fill="${couleurs.corps}"/>`
    + `<path d="M ${-6 * k} ${-4 * k} L ${-8.5 * k} ${-6 * k} L ${-5 * k} ${-2.5 * k} Z" fill="${couleurs.queue}"/>`
    + `<ellipse cx="${-0.5 * k}" cy="${-3.6 * k}" rx="${3.4 * k}" ry="${1.8 * k}" fill="${couleurs.aile}"/>`
    + (couleurs.miroir ? `<rect x="${-2 * k}" y="${-4.4 * k}" width="${2.4 * k}" height="${0.9 * k}" fill="${couleurs.miroir}"/>` : '')
    + (couleurs.collier ? `<rect x="${3.2 * k}" y="${-6.2 * k}" width="${2.4 * k}" height="${0.9 * k}" fill="#fff"/>` : '')
    + `<circle cx="${4.6 * k}" cy="${-7.6 * k}" r="${2.6 * k}" fill="${couleurs.tete}"/>`
    + `<path d="M ${6.6 * k} ${-8.2 * k} L ${9.4 * k} ${-7.4 * k} L ${6.6 * k} ${-6.6 * k} Z" fill="${couleurs.bec}"/>`
    + `<circle cx="${5.4 * k}" cy="${-8.3 * k}" r="${0.55 * k}" fill="#1f1f1f"/>` };
}

const MALE = { corps: '#c9b79c', queue: '#3a3a3a', aile: '#9c8466', miroir: '#3f5fae', tete: '#2f7a4a', bec: '#f2c14e', collier: true };
const CANE = { corps: '#a8875e', queue: '#6a5038', aile: '#86683f', miroir: '#3f5fae', tete: '#94744f', bec: '#d8883a' };
const CANETON = { corps: '#f6d84a', queue: '#e8c23a', aile: '#e8c23a', tete: '#f6d84a', bec: '#e8902c' };

// tempsPoints[i] = moment (fraction de 0 à 1) où le canard est au point i : sert à le retourner et à montrer ses pattes.
function animationCanard(points, ecr, tempsPoints, duree, begin, d, sensInitial = 1) {
  const sens = [], surHerbe = [], temps = [];
  for (let i = 1; i < ecr.length; i++) {
    temps.push(tempsPoints[i - 1].toFixed(4));
    sens.push(ecr[i][0] >= ecr[i - 1][0] ? '1 1' : '-1 1');
    surHerbe.push(!points[i - 1].eau || !points[i].eau ? 1 : 0);
  }
  const discret = (attr, valeurs) => `<animate attributeName="${attr}" values="${valeurs.join(';')}" keyTimes="${temps.join(';')}" calcMode="discrete" dur="${duree}s" begin="${begin}" repeatCount="indefinite"/>`;
  const retourne = `<animateTransform attributeName="transform" type="scale" values="${sens.join(';')}" keyTimes="${temps.join(';')}" calcMode="discrete" dur="${duree}s" begin="${begin}" repeatCount="indefinite"/>`;
  const pattes = d.pattes.replace('<g class="pattes">', `<g class="pattes" opacity="0">${discret('opacity', surHerbe)}`);
  const rond = d.rond.replace('/>', `>${discret('opacity', surHerbe.map(v => 1 - v))}</ellipse>`);
  return { retourne, pattes, rond };
}

// cx, cy : centre de la mare (terrain) ; r : son rayon (en cases) ; bassin : centre d'un bassin de la forêt (facultatif).
export function dessinerCanards(cx, cy, r, anime = true, bassin = null) {
  const pts = trajet(cx, cy, r, bassin);
  pts.push(pts[0]);                                                 // boucle fermée
  const ecr = pts.map(p => ecran(p.x, p.y));
  if (!anime) {
    const [x, y] = ecr[0];
    return [[CANE, 1.2], [MALE, 1.3], [CANETON, 0.8], [CANETON, 0.8]].map(([c, k], i) => { const d = canard(k, c); return `<g transform="translate(${f1(x - i * 9)},${f1(y + i * 3)})">${d.rond}${d.corps}</g>`; }).join('');
  }
  // La famille : temps de passage à chaque point de rendez-vous (vitesse constante).
  const longueurs = ecr.map((p, i) => (i ? Math.hypot(p[0] - ecr[i - 1][0], p[1] - ecr[i - 1][1]) : 0));
  const total = longueurs.reduce((a, b) => a + b, 0);
  let cumul = 0;
  const tempsRdv = longueurs.map(l => (cumul += l) / total);       // de 0 à 1
  const duree = Math.max(60, Math.round(total / 7));     // une promenade tranquille
  const chemin = `M ${ecr.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(' L ')}`;


  // Les canetons suivent la cane à distance (quelques secondes d'écart) : chacun reste bien visible.
  const famille = [[CANE, 1.2, 0], [CANETON, 0.8, 2.4], [CANETON, 0.8, 4.6], [CANETON, 0.75, 6.8]].map(([c, k, retard], i) => {
    const d = canard(k, c), begin = `-${retard}s`;
    const a = animationCanard(pts, ecr, tempsRdv, duree, begin, d);
    const dandine = `<animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="${0.9 + i * 0.15}s" repeatCount="indefinite"/>`;
    return `<g class="canard"><g>${a.retourne}${a.rond}${a.pattes}<g>${dandine}${d.corps}</g></g><animateMotion dur="${duree}s" begin="${begin}" repeatCount="indefinite" path="${chemin}"/></g>`;
  }).join('');

  // Le mâle : entre certains rendez-vous, il fait un détour (plus loin), puis rejoint la famille au rendez-vous suivant.
  const alea = hasard(Math.round(cx * 100 + cy * 10));
  const ptsM = [pts[0]], tempsM = [0];
  for (let i = 1; i < pts.length; i++) {
    if (alea() < 0.18) {
      const a = pts[i - 1], b = pts[i];
      const dx = (a.x + b.x) / 2 - cx, dy = (a.y + b.y) / 2 - cy, n = Math.hypot(dx, dy) || 1, loin = 0.3 + alea() * 0.45;
      const det = { x: (a.x + b.x) / 2 + (dx / n) * loin, y: (a.y + b.y) / 2 + (dy / n) * loin };
      det.eau = ((det.x - cx) / (r * 1.2)) ** 2 + ((det.y - cy) / (r * 0.8)) ** 2 < 0.8;
      ptsM.push(det); tempsM.push((tempsRdv[i - 1] + tempsRdv[i]) / 2);
    }
    ptsM.push(pts[i]); tempsM.push(tempsRdv[i]);
  }
  const ecrM = ptsM.map(p => ecran(p.x, p.y));
  const longM = ecrM.map((p, i) => (i ? Math.hypot(p[0] - ecrM[i - 1][0], p[1] - ecrM[i - 1][1]) : 0));
  const totalM = longM.reduce((a, b) => a + b, 0);
  let cm = 0;
  const keyPoints = longM.map(l => ((cm += l) / totalM).toFixed(4)).join(';');
  const keyTimes = tempsM.map(t => Math.min(1, t).toFixed(4)).join(';');
  const dM = canard(1.3, MALE), beginM = '-3.5s';   // le mâle va un peu devant, sans coller la cane
  const aM = animationCanard(ptsM, ecrM, tempsM, duree, beginM, dM);
  const male = `<g class="canard male"><g>${aM.retourne}${aM.rond}${aM.pattes}<g><animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="0.85s" repeatCount="indefinite"/>${dM.corps}</g></g>`
    + `<animateMotion dur="${duree}s" begin="${beginM}" repeatCount="indefinite" calcMode="linear" keyPoints="${keyPoints}" keyTimes="${keyTimes}" path="M ${ecrM.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(' L ')}"/></g>`;
  return famille + male;
}
