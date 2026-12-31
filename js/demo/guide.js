// MODE DÉMO (idée 218) — LE GUIDE : par-dessus le vrai site, des pastilles bleues numérotées sur chaque élément
// observable ; un clic ouvre une bulle qui l'explique (lue à voix haute avec 🔊). D'abord une visite guidée étape par
// étape (les étapes numérotées de parcours.js), puis une visite libre : les pastilles restent sur toutes les pages.
// Le bac à sable (bac-a-sable.js) a déjà isolé la mémoire et coupé Internet ; ici : l'élève fictive est préparée,
// puis le vrai site démarre.
import { ACCUEIL, EXPLICATIONS, ETAPES, REFERENTIEL, MEMORY_CHAPITRE } from './parcours.js';
import { semer } from './semis.js';
import { appliquer, chargerModifs, cleEtape, cleBulle, clePage } from './textes.js';

// Les textes modifiés par le professeur (contenu/demo-textes.json) remplacent ceux d'origine, avant tout affichage.
appliquer(await chargerModifs());
await semer();
await import('../app.js');

const h = (tag, attrs = {}, ...enfants) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.className = v; else el.setAttribute(k, v === true ? '' : v);
  }
  for (const e of enfants.flat(Infinity)) if (e != null && e !== false) el.append(e.nodeType ? e : document.createTextNode(String(e)));
  return el;
};
const attendre = ms => new Promise(ok => setTimeout(ok, ms));

// ---- L'état de la visite (gardé dans l'onglet) ----
const CLE = 'demo-guide';
let E = { mode: 'accueil', etape: 0, point: -1, lectureAuto: false, vues: [] };
try { E = { ...E, ...JSON.parse(sessionStorage.getItem(CLE)) }; } catch { /* rien */ }
const sauver = () => { try { sessionStorage.setItem(CLE, JSON.stringify(E)); } catch { /* rien */ } };

// ---- Trouver un élément : 'sélecteur' ou 'sélecteur|texte' (le premier VISIBLE) ----
function trouver(cible) {
  const [sel, texte] = cible.split('|');
  for (const el of document.querySelectorAll(sel)) {
    if (texte && !el.textContent.replace(/\u00a0/g, ' ').includes(texte)) continue;   // espaces insécables : js/phrases.js
    if (el.closest('.demo-calque, .demo-bulle, .demo-barre')) continue;
    const r = el.getBoundingClientRect();
    if (r.width || r.height) return el;
  }
  return null;
}
// La page affichée → la liste de ses explications.
function routeActuelle() {
  if (document.querySelector('.demo-prof')) return 'prof';
  if (document.querySelector('.demo-referentiel')) return 'referentiel';
  const [nom = '', param] = location.hash.replace(/^#\/?/, '').split('/');
  if (nom === 'batiment' && EXPLICATIONS[`batiment/${param}`]) return `batiment/${param}`;
  return nom;
}
const explicationsIci = () => EXPLICATIONS[routeActuelle()] ?? [];

// ---- La voix ----
const voixFr = () => { const v = speechSynthesis.getVoices().filter(x => x.lang?.toLowerCase().startsWith('fr')); return v.find(x => x.localService) ?? v[0] ?? null; };
function lire(texte) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte); u.lang = 'fr-FR'; const v = voixFr(); if (v) u.voice = v; u.rate = 0.95;
  speechSynthesis.speak(u);
}
const taire = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };

// ---- Les pastilles ----
const calque = h('div', { class: 'demo-calque' });
const halo = h('div', { class: 'demo-halo', 'aria-hidden': 'true' });
const bulle = h('div', { class: 'demo-bulle', role: 'dialog', 'aria-live': 'polite', hidden: true });
const barre = h('div', { class: 'demo-barre', role: 'region', 'aria-label': 'Démonstration' });
document.body.append(calque, halo, bulle, barre);
let pastilles = [];          // [{ x (explication), el (pastille) }]
let ouverte = null;          // l'explication dont la bulle est ouverte
function poserPastilles() {
  calque.replaceChildren();
  pastilles = explicationsIci().map((x, k) => {
    const el = h('button', { type: 'button', class: 'demo-pastille', title: x.titre, 'aria-label': `Explication ${k + 1} : ${x.titre}`, onclick: ev => { ev.stopPropagation(); ouvrir(x, { libre: true }); } }, k + 1);
    calque.append(el);
    return { x, el };
  });
  placer();
}
function placer() {
  const route = routeActuelle();
  for (const p of pastilles) {
    const cible = trouver(p.x.cible);
    const r = cible?.getBoundingClientRect();
    const visible = r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    p.el.hidden = !visible;
    if (!visible) continue;
    p.el.style.left = `${Math.min(innerWidth - 32, Math.max(4, r.right - 14))}px`;
    p.el.style.top = `${Math.min(innerHeight - 32, Math.max(4, r.top - 12))}px`;
    p.el.classList.toggle('vue', E.vues.includes(`${route}:${p.x.id}`));
    p.el.classList.toggle('active', ouverte === p.x);
  }
  if (ouverte) placerBulle();
}
let prevu = false;
const replacer = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; placer(); }); } };
addEventListener('scroll', replacer, true);
addEventListener('resize', replacer);
new MutationObserver(ms => { if (ms.some(m => !calque.contains(m.target) && !bulle.contains(m.target) && !barre.contains(m.target) && m.target !== halo)) replacer(); })
  .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open'] });

// ---- La bulle ----
function ouvrir(x, { libre = false } = {}) {
  ouverte = x;
  bulle.dataset.cle = x.cle ?? (x.cible ? clePage(routeActuelle(), x.id) : '');
  if (x.cible) { E.vues = [...new Set([...E.vues, `${routeActuelle()}:${x.id}`])]; sauver(); }
  const cible = x.cible ? trouver(x.cible) ?? rangeSousReglages(x.cible) : null;
  if (cible) {
    if (cible.closest('.bande-reglages')) deplierReglages();
    const r = cible.getBoundingClientRect();
    if (cible.closest('.hud-bas')) cible.scrollIntoView({ block: 'nearest', inline: 'center' });      // la barre du bas glisse, sur téléphone
    else if (r.top < 70 || r.bottom > innerHeight - 90) cible.scrollIntoView({ block: 'center' });
  }
  const guide = E.mode === 'guide' && !libre;
  const etape = ETAPES[E.etape];
  const pied = guide
    ? [h('button', { type: 'button', class: 'demo-btn', onclick: precedent, disabled: (E.etape === 0 && E.point < 0) || occupe }, '← Précédent'), h('span', { class: 'demo-espace' }),
      h('button', { type: 'button', class: 'demo-btn principal', onclick: suivant }, dernierPoint() ? (E.etape === ETAPES.length - 1 ? 'Terminer →' : 'Étape suivante →') : 'Suivant →')]
    : [h('span', { class: 'demo-espace' }), h('button', { type: 'button', class: 'demo-btn principal', onclick: fermer }, 'Fermer')];
  bulle.replaceChildren(
    h('div', { class: 'demo-bulle-haut' },
      h('span', { class: 'demo-kicker' }, guide ? `Étape ${E.etape + 1} sur ${ETAPES.length}${E.point >= 0 ? ` · ${rangBulle()} / ${nbBulles()}` : ''}` : 'Explication'),
      h('button', { type: 'button', class: 'demo-ecouter', title: 'Lire à voix haute', 'aria-label': 'Lire à voix haute', onclick: () => lire(`${x.titre}. ${x.texte}`) }, '🔊')),
    h('h3', {}, x.titre), h('p', {}, x.texte),
    h('div', { class: 'demo-bulle-pied' }, pied));
  cacherSouris();
  bulle.hidden = false; bulle.classList.toggle('centre', !cible);
  placer(); setTimeout(placer, 450);
  if (E.lectureAuto) lire(`${x.titre}. ${x.texte}`); else taire();
  bulle.querySelector('.principal')?.focus({ preventScroll: true });
}
function placerBulle() {
  const cible = ouverte?.cible ? trouver(ouverte.cible) : null;
  if (!cible) {
    halo.classList.remove('visible');
    bulle.style.left = `${Math.max(10, (innerWidth - bulle.offsetWidth) / 2)}px`;
    bulle.style.top = `${Math.max(70, (innerHeight - bulle.offsetHeight) / 2 - 30)}px`;
    return;
  }
  const r = cible.getBoundingClientRect();
  const rv = { l: Math.max(0, r.left), t: Math.max(0, r.top), r: Math.min(innerWidth, r.right), b: Math.min(innerHeight, r.bottom) };
  Object.assign(halo.style, { left: `${rv.l - 5}px`, top: `${rv.t - 5}px`, width: `${rv.r - rv.l + 10}px`, height: `${rv.b - rv.t + 10}px` });
  halo.classList.add('visible');
  const b = bulle.getBoundingClientRect(), bas = innerHeight - 64;
  // Sous l'élément, sinon au-dessus, sinon à droite, sinon à gauche ; en dernier recours, dans le coin en bas à droite.
  const milieuX = Math.max(10, Math.min(innerWidth - b.width - 10, (rv.l + rv.r) / 2 - b.width / 2));
  const milieuY = Math.max(8, Math.min(bas - b.height, (rv.t + rv.b) / 2 - b.height / 2));
  let left, top;
  if (ouverte.place === 'coin') { left = innerWidth - b.width - 16; top = bas - b.height; }
  else if (rv.b + b.height + 16 < bas) { left = milieuX; top = rv.b + 14; }
  else if (rv.t - b.height - 16 > 8) { left = milieuX; top = rv.t - b.height - 14; }
  else if (rv.r + b.width + 24 < innerWidth) { left = rv.r + 16; top = milieuY; }
  else if (rv.l - b.width - 24 > 0) { left = rv.l - b.width - 16; top = milieuY; }
  else { left = innerWidth - b.width - 16; top = bas - b.height; }
  bulle.style.left = `${left}px`;
  bulle.style.top = `${top}px`;
}
function fermer() { ouverte = null; bulle.hidden = true; halo.classList.remove('visible'); taire(); placer(); }
addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && ouverte) fermer();
  if (E.mode !== 'guide' || bulle.hidden || occupe || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
  if (ev.key === 'ArrowRight') suivant();
  if (ev.key === 'ArrowLeft') precedent();
});

// ---- La visite guidée ----
// Une étape = une liste d'éléments : 'id' (une explication de la page), { bulle } (une explication propre à la visite),
// ou une ACTION jouée toute seule : { souris: cible, dire } (la souris animée va cliquer), { tempete: oui/non },
// { fermer: true } (referme les panneaux), { pause }.
const pointsDe = n => ETAPES[n].points ?? [];
const estBulle = it => typeof it === 'string' || !!it?.bulle;
const bullesDe = n => pointsDe(n).filter(estBulle);
const nbBulles = () => bullesDe(E.etape).length;
const rangBulle = () => pointsDe(E.etape).slice(0, E.point + 1).filter(estBulle).length;
const dernierPoint = () => !pointsDe(E.etape).slice(E.point + 1).some(estBulle);
let enRoute = false, occupe = false, jeton = 0;

// La souris animée.
const souris = h('div', { class: 'demo-souris', 'aria-hidden': 'true', hidden: true },
  h('span', { class: 'demo-souris-fleche' }), h('span', { class: 'demo-souris-dire' }));
souris.querySelector('.demo-souris-fleche').innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 2 L4 20 L9 15.5 L12.5 23 L15.5 21.6 L12 14.3 L19 14 Z" fill="#fff" stroke="#1f2a1f" stroke-width="1.6" stroke-linejoin="round"/></svg>';
document.body.append(souris);
let sx = null, sy = null;
function cacherSouris() { souris.hidden = true; }
// Les réglages sont repliés sous l'engrenage : la démonstration le déplie d'abord.
function rangeSousReglages(sel) { const e = document.querySelector(sel); return e?.closest('.bande-reglages') ? e : null; }
function deplierReglages() { if (!document.body.classList.contains('reglages-ouverts')) document.querySelector('.bouton-affichage.reglages')?.click(); }
async function cliquer(cible, dire, j) {
  let el = typeof cible === 'string' ? trouver(cible) ?? rangeSousReglages(cible) : cible;
  if (!el) return false;
  if (el.closest('.bande-reglages') && !document.body.classList.contains('reglages-ouverts')) {
    await cliquer('.bouton-affichage.reglages', 'Mes réglages', j);
    await attendre(500);
    if (j !== jeton) return false;
  }
  const r0 = el.getBoundingClientRect();
  if (el.closest('.hud-bas')) el.scrollIntoView({ block: 'nearest', inline: 'center' });
  else if (r0.top < 60 || r0.bottom > innerHeight - 40) { el.scrollIntoView({ block: 'center' }); await attendre(350); }
  const r = el.getBoundingClientRect();
  const x = r.left + Math.min(r.width / 2, 60), y = r.top + r.height / 2;
  if (sx == null) { sx = innerWidth / 2; sy = innerHeight - 120; }
  souris.querySelector('.demo-souris-dire').textContent = dire ?? '';
  souris.classList.toggle('a-gauche', x > innerWidth - 300);
  souris.style.transition = 'none'; souris.style.transform = `translate(${sx}px, ${sy}px)`;
  souris.hidden = false; void souris.offsetWidth;
  const duree = Math.min(1100, 450 + Math.hypot(x - sx, y - sy) * 0.6);
  souris.style.transition = `transform ${duree}ms cubic-bezier(.4,.1,.3,1)`;
  souris.style.transform = `translate(${x}px, ${y}px)`;
  sx = x; sy = y;
  await attendre(duree + 250);
  if (j !== jeton) return false;
  souris.classList.add('clic');
  await attendre(180);
  if (typeof cible === 'string') el = trouver(cible) ?? el;
  const ouvrirFenetre = window.open; window.open = () => null;      // pas de nouvel onglet pendant la démonstration
  try {
    if (el instanceof HTMLElement) el.click();
    else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
  } finally { window.open = ouvrirFenetre; }
  setTimeout(() => souris.classList.remove('clic'), 350);
  return true;
}
// La tempête : seulement quand la visite la demande (étape 3). Partout ailleurs, le beau temps.
const DEMANDE = () => [{ id: 'demo-demande', document: 'Calendrier des stages (PFMP)', date: new Date().toISOString(), message: 'À lire avant vendredi.' }];
async function tempete(oui) {
  const avant = localStorage.getItem('site.demandes') ?? '[]';
  if (!oui && avant === '[]') return;
  localStorage.setItem('site.demandes', JSON.stringify(oui ? DEMANDE() : []));
  dispatchEvent(new HashChangeEvent('hashchange'));
  await rendu();
}
function fermerPanneaux() {
  document.querySelectorAll('.panneau-affichage, .panneau-lecture').forEach(p => { p.hidden = true; });
  document.querySelector('.panneau .fermer-panneau')?.click();
}
async function action(it, j) {
  const avant = location.hash;
  if (it.souris) {
    const ok = await cliquer(it.souris, it.dire, j);
    if (!ok && it.sinon) location.hash = it.sinon;
  }
  if ('tempete' in it) await tempete(it.tempete);
  if (it.taper) await taper(it.taper, it.texte, it.dire, it.cache, j);
  if (it.memory) await jouerMemory(it.memory, it.dire, j);
  if (it.fermer) { fermerPanneaux(); if (it.dire) { souris.querySelector('.demo-souris-dire').textContent = it.dire; } }
  if (location.hash !== avant) await rendu(); else await attendre(it.pause ?? 650);
}
// Écrire dans un champ, lettre par lettre (le mot de passe s'affiche en points, comme pour l'élève).
async function taper(cible, texte, dire, cache, j) {
  if (!await cliquer(cible, dire, j)) return;
  const champ = trouver(cible); if (!champ) return;
  champ.focus(); champ.value = '';
  for (const lettre of texte) { if (j !== jeton) return; champ.value += lettre; champ.dispatchEvent(new Event('input', { bubbles: true })); await attendre(110); }
}
// Le Memory des végétaux : le guide connaît les paires (le même calcul que le jeu : la liste du chapitre et les photos).
let photosMemory = null;
async function nomsDesPhotos() {
  if (photosMemory) return photosMemory;
  const P = await import('../jeux/paquet.js'), F = await import('../jeux/photos-vegetaux.js');
  const p = await P.paquetDeChapitres('RV', [MEMORY_CHAPITRE]);
  const paires = F.pairesAvecPhoto(p.paires, await F.chargerCarnet(await P.coursDuModule('RV')));
  photosMemory = new Map(paires.map(([nom, , image]) => [image, nom]));
  return photosMemory;
}
async function jouerMemory(quoi, dire, j) {
  const noms = await nomsDesPhotos();
  const libres = [...document.querySelectorAll('.mem-carte:not(.trouvee)')];
  const gauche = libres.find(c => c.classList.contains('identification'));
  if (!gauche) return;
  const titre = gauche.querySelector('.mem-face b')?.textContent?.trim();
  const photos = libres.filter(c => c.classList.contains('photo'));
  const bonne = photos.find(c => noms.get(c.querySelector('img')?.getAttribute('src')) === titre);
  const droite = quoi === 'juste' ? bonne : photos.find(c => c !== bonne) ?? bonne;
  if (!droite) return;
  await cliquer(gauche, dire ?? 'Une carte à gauche', j); await attendre(600);
  await cliquer(droite, 'Une carte à droite', j); await attendre(1400);
}
const routeDe = hash => hash.replace(/^#\/?/, '').split('/')[0];

async function allerEtape(n) {
  const j = ++jeton;
  fermer(); fermerSpecial(); fermerPanneaux(); cacherSouris();
  E.mode = 'guide'; E.etape = n; E.point = -1; sauver(); dessinerBarre();
  const etape = ETAPES[n];
  occupe = enRoute = true; calque.hidden = true;
  await tempete(false);
  if (etape.retour === false) {
    // L'étape continue sur la page de la précédente (le bâtiment, le cours) : on y va directement si besoin.
    if (!location.hash.startsWith(etape.page)) { location.hash = etape.page; await rendu(); }
    else if (etape.recharger) { dispatchEvent(new HashChangeEvent('hashchange')); await rendu(); }
  } else if (routeDe(location.hash) !== '') {
    // Entre deux grandes parties : retour au village, par le chemin que prend l'élève.
    const ok = await cliquer('.nav-lien|Mon village', 'Retour au village', j) || await cliquer('a.retour', 'Retour au village', j);
    if (j !== jeton) return;
    if (!ok || routeDe(location.hash) !== '') location.hash = '#/';
    await rendu(); cacherSouris();
  }
  occupe = enRoute = false; calque.hidden = false;
  if (j !== jeton) return;
  if (etape.special) ouvrirSpecial(etape.special);
  poserPastilles();
  ouvrir({ id: `intro-${n}`, cle: cleEtape(n), titre: `${n + 1}. ${etape.titre}`, texte: etape.intro });
}
// Attendre que le site ait fini d'afficher la page.
async function rendu() {
  await attendre(150);
  for (let k = 0; k < 40 && document.getElementById('page')?.hasAttribute('aria-busy'); k++) await attendre(100);
  await attendre(450);
}
// Avancer jusqu'à la prochaine bulle, en jouant les actions qui la précèdent.
async function avancer() {
  const j = jeton, liste = pointsDe(E.etape);
  fermer(); occupe = enRoute = true; calque.hidden = true;
  while (++E.point < liste.length) {
    const it = liste[E.point];
    if (!estBulle(it)) { await action(it, j); if (j !== jeton) return; continue; }
    const x = typeof it === 'string' ? explicationsIci().find(y => y.id === it) : { id: `b${E.etape}-${E.point}`, cle: cleBulle(E.etape, E.point), ...it.bulle };
    if (!x || (x.cible && !trouver(x.cible))) continue;      // l'élément n'est pas sur la page : on passe
    occupe = enRoute = false; calque.hidden = false; sauver(); poserPastilles(); ouvrir(x); return;
  }
  occupe = enRoute = false; calque.hidden = false;
  if (E.etape < ETAPES.length - 1) allerEtape(E.etape + 1); else visiteLibre(true);
}
function suivant() { if (E.mode === 'guide' && !occupe) avancer(); }
function precedent() {
  if (E.mode !== 'guide' || occupe) return;
  const liste = pointsDe(E.etape);
  // Revenir à la bulle d'avant, si aucune action ne les sépare ; sinon l'étape recommence.
  for (let k = E.point - 1; k >= -1; k--) {
    if (k === -1) { allerEtape(E.etape); return; }
    if (!estBulle(liste[k])) break;
    const it = liste[k];
    const x = typeof it === 'string' ? explicationsIci().find(y => y.id === it) : { id: `b${E.etape}-${k}`, cle: cleBulle(E.etape, k), ...it.bulle };
    if (x && (!x.cible || trouver(x.cible))) { E.point = k; sauver(); ouvrir(x); return; }
  }
  if (E.point < 0 && E.etape > 0) allerEtape(E.etape - 1); else allerEtape(E.etape);
}
async function visiteLibre(finDeVisite = false) {
  jeton++; occupe = false; calque.hidden = false; cacherSouris();
  fermer(); fermerSpecial(); E.mode = 'libre'; sauver(); dessinerBarre();
  enRoute = true; await tempete(false); enRoute = false; poserPastilles();
  if (finDeVisite === true) ouvrir({ id: 'libre', titre: 'À vous de visiter !', texte: 'La visite guidée est terminée. Naviguez librement dans le site de Mésange curieuse : sur chaque page, les pastilles bleues numérotées expliquent ce que vous voyez. Le bouton « Étapes » permet de reprendre la visite guidée à n’importe quelle étape.' }, { libre: true });
}

// ---- La barre de la démonstration (en bas à gauche) ----
let menuOuvert = false;
function dessinerBarre() {
  const guide = E.mode === 'guide';
  barre.hidden = E.mode === 'accueil';
  barre.replaceChildren(...[
    h('span', { class: 'demo-marque', 'aria-hidden': 'true' }, '🧭'),
    h('span', { class: 'demo-etat' }, guide ? `Visite guidée\nÉtape ${E.etape + 1} sur ${ETAPES.length}` : 'Visite libre : cliquez sur les pastilles bleues'),
    h('button', { type: 'button', class: 'demo-btn', 'aria-expanded': String(menuOuvert), onclick: () => { menuOuvert = !menuOuvert; dessinerBarre(); } }, '☰ Étapes'),
    guide ? h('button', { type: 'button', class: 'demo-btn', onclick: () => visiteLibre() }, 'Visite libre') : null,
    h('button', { type: 'button', class: `demo-btn${E.lectureAuto ? ' actif' : ''}`, 'aria-pressed': String(E.lectureAuto), title: 'Lire chaque bulle à voix haute',
      onclick: () => { E.lectureAuto = !E.lectureAuto; sauver(); dessinerBarre(); if (!E.lectureAuto) taire(); } }, E.lectureAuto ? '🔊 Lecture auto' : '🔈 Lecture auto'),
    h('button', { type: 'button', class: 'demo-btn', title: 'Recommencer la démonstration depuis le début', 'aria-label': 'Recommencer la démonstration', onclick: () => window.DEMO?.recommencer() }, '↺'),
    menuOuvert ? h('ol', { class: 'demo-menu' }, ETAPES.map((e, k) => h('li', {}, h('button', { type: 'button', onclick: () => { menuOuvert = false; allerEtape(k); } }, h('b', {}, k + 1), ` ${e.titre}`)))) : null].filter(Boolean));
}

// ---- Les deux aperçus propres à la démonstration (espace professeur fictif, référentiel) ----
const CLASSE = [
  ['Mésange curieuse', '18 / 20', 92, 'Standard', '✓', 'rendue'], ['Hérisson rusé', '6 / 20', 48, 'Imagé', '✓', 'en attente'],
  ['Tulipe joyeuse', '11 / 20', 71, 'Complété', '✓', 'rendue'], ['Chêne solide', '9 / 20', 64, 'Simplifié', '—', 'rendue'],
  ['Merle rapide', '16 / 20', 88, 'Standard', '—', 'en attente'], ['Lavande calme', '7 / 20', 55, 'Simplifié', '✓', 'rendue'],
];
let special = null;
function ouvrirSpecial(type) {
  fermerSpecial();
  const corps = type === 'prof'
    ? h('div', { class: 'demo-prof' }, h('h2', {}, '👩‍🏫 Espace professeur · suivre la classe'),
      h('p', { class: 'doux' }, 'Aperçu avec une classe fictive (pseudos fictifs). Le vrai espace professeur est protégé par un identifiant et un mot de passe.'),
      h('table', {}, h('thead', {}, h('tr', {}, ['Élève (pseudo)', 'Parties lues', 'Réussite', 'Lecture', 'Écoute', 'Convention'].map(t => h('th', {}, t)))),
        h('tbody', {}, CLASSE.map(([n, p, r, l, e, c]) => h('tr', {}, h('td', {}, n), h('td', {}, p),
          h('td', {}, h('span', { class: `demo-score ${r >= 80 ? 'ok' : r >= 50 ? 'moyen' : 'bas'}` }, `${r} %`)), h('td', {}, l), h('td', {}, e), h('td', {}, c === 'rendue' ? '✅ rendue' : '⏳ en attente'))))),
      h('div', { class: 'questions' }, h('h3', {}, 'Questions souvent ratées'),
        h('ul', {}, h('li', {}, 'Quand taille-t-on une haie de feuillus ? · 4 élèves sur 6'), h('li', {}, 'Quel EPI protège les yeux ? · 3 élèves sur 6'))))
    : h('div', { class: 'demo-referentiel' }, h('h2', {}, '✅ Ce que la démarche mobilise'),
      h('p', { class: 'doux' }, 'Référentiel de l’enseignant spécialisé (CAPPEI, BO n° 7 du 16 février 2017) : les compétences, et où le site les illustre.'),
      REFERENTIEL.map(d => h('div', { class: 'domaine' }, h('h3', {}, d.domaine), h('ul', {}, d.items.map(([c, t, ou]) => h('li', {}, h('b', {}, c), ` ${t} — `, h('i', {}, ou)))))));
  special = h('div', { class: 'demo-special', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'demo-special-carte' }, corps));
  document.body.append(special);
}
function fermerSpecial() { special?.remove(); special = null; }

// ---- L'accueil de la démonstration ----
function accueil() {
  const fond = h('div', { class: 'demo-accueil', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'demo-accueil-titre' },
    h('div', { class: 'demo-accueil-carte' },
      h('img', { src: 'logo.svg', alt: '', width: 84, height: 84 }),
      h('h1', { id: 'demo-accueil-titre' }, ACCUEIL.titre), h('p', { class: 'doux' }, ACCUEIL.sousTitre),
      ACCUEIL.textes.map(t => h('p', {}, t)),
      h('div', { class: 'demo-mots' }, ACCUEIL.mots.map(m => h('span', {}, m))),
      h('div', { class: 'demo-accueil-boutons' },
        h('button', { type: 'button', class: 'demo-btn principal grand', onclick: () => { taire(); fond.remove(); allerEtape(0); } }, `▶ Commencer la visite guidée (${ETAPES.length} étapes)`),
        h('button', { type: 'button', class: 'demo-btn grand', onclick: () => { taire(); fond.remove(); visiteLibre(); } }, 'Visiter librement'),
        h('button', { type: 'button', class: 'demo-btn grand', onclick: () => lire([ACCUEIL.titre, ...ACCUEIL.textes].join(' ')) }, '🔊 Écouter'))));
  document.body.append(fond);
  fond.querySelector('.principal').focus();
}

// ---- Démarrage, et à chaque changement de page ----
addEventListener('hashchange', async () => { if (enRoute || occupe) return; fermer(); fermerSpecial(); await rendu(); poserPastilles(); });
await rendu();
dessinerBarre();
const PARAMS = new URLSearchParams(location.search);
// « ▶ Voir en vrai » (écran des textes) : la visite s'ouvre directement à la bulle K de l'étape N, en jouant ce qui précède.
async function allerA(n, k) {
  await allerEtape(n);
  while (E.mode === 'guide' && E.etape === n && E.point < k) {
    const avant = E.point;
    await avancer();
    while (occupe) await attendre(100);
    if (E.point === avant) break;
  }
}
// L'outil des captures (outils/captures-demo.cjs) pilote la visite bulle par bulle.
if (PARAMS.has('capture')) {
  window.DEMO_GUIDE = {
    accueil: () => accueil(),
    demarrer: () => { document.querySelector('.demo-accueil')?.remove(); allerEtape(0); },
    suivant: () => avancer(),
    etat: () => ({ mode: E.mode, etape: E.etape, point: E.point, occupe, ouverte: !bulle.hidden, cle: bulle.dataset.cle ?? '', centre: bulle.classList.contains('centre'),
      bulle: bulle.hidden ? null : (({ left, top, width, height }) => ({ left, top, width, height }))(bulle.getBoundingClientRect()),
      kicker: bulle.querySelector('.demo-kicker')?.textContent ?? '' }),
    cacherBulle: oui => { bulle.style.visibility = oui ? 'hidden' : ''; barre.style.visibility = oui ? 'hidden' : ''; },
  };
}
const aller = PARAMS.get('aller')?.match(/^(\d+)\.(-?\d+)$/);
if (aller && ETAPES[aller[1]]) { E.mode = 'guide'; sauver(); allerA(Number(aller[1]), Number(aller[2])); }
else if (PARAMS.has('capture')) { /* l'outil démarre lui-même */ }
else if (E.mode === 'accueil') accueil();
else if (E.mode === 'guide') allerEtape(E.etape);
else poserPastilles();
