// MODE DÉMO (idée 218) — « Les textes de la démonstration » (espace professeur, #/demo-textes), demande d'Anthony du
// 15/12/2026 : à gauche les étapes et leurs bulles ; en haut, la bulle à modifier (titre, texte, aperçu) ; dessous, la
// page complète à cet endroit de la visite (capture faite par outils/captures-demo.cjs), avec la bulle MODIFIÉE posée
// à sa vraie place.
// « Enregistrer » : le texte est gardé sur cet ordinateur (la démonstration ouverte ici le montre tout de suite) et part
// vers l'Atelier comme une action signée { type: 'demo-texte', code: 'PROF', cle, titre, texte, origine, retour, date,
// signe } (même clé que les cours modifiés, cours-prof.js). L'Atelier l'écrit dans contenu/demo-textes.json et demande
// à Anthony s'il le met en ligne. Depuis l'idée 221 (15/12/2026) : l'Atelier le lit dans la minute et le met en ligne tout
// seul (ce fichier seulement) : le clic sur « Enregistrer » est l'accord d'Anthony. Le texte d'origine reste dans parcours.js.
import { h, vider } from '../dom.js';
import { ETAPES, EXPLICATIONS } from '../demo/parcours.js';
import { texteDOrigine, clePage } from '../demo/textes.js';
import { envoyerUneAction } from '../en-ligne.js';
import { cleProf } from '../exercices-prof.js';

const LOCAL = 'site.demoTextes';             // { cle: { titre, texte, origine, date, retour? } } faits sur cet ordinateur
const ATTENTE = 'site.demoTextesAttente';     // actions signées pas encore parties (pas de réseau)
const lire = (cle, d) => { try { return JSON.parse(localStorage.getItem(cle)) ?? d; } catch { return d; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* rien */ } };
const dateFr = iso => (iso ? new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) : '');

// ---- La signature (même calcul dans l'Atelier : app/main/demo-du-site.js) ----
export const texteSigneDemo = a => `demo-texte|${a.cle}|${a.date}|${a.retour ? 1 : 0}|${a.origine ?? ''}|${a.titre}|${a.texte}`;
async function signer(cle, a) {
  const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(cle), c => c.charCodeAt(0)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texteSigneDemo(a)));
  return btoa(String.fromCharCode(...new Uint8Array(s)));
}

async function publiees() {
  try { const r = await fetch('contenu/demo-textes.json', { cache: 'no-cache' }); return r.ok ? (await r.json()).textes ?? {} : {}; } catch { return {}; }
}
// Les modifications faites ici et déjà revenues en ligne (ou dépassées) sont oubliées : le fichier publié fait foi.
function nettoyer(pub) {
  const loc = lire(LOCAL, {});
  for (const [cle, m] of Object.entries(loc)) {
    const p = pub[cle];
    if ((p && p.date >= m.date) || (m.retour && !p && m.envoye)) delete loc[cle];
  }
  ecrire(LOCAL, loc);
  return loc;
}
async function renvoyerAttente() {
  const liste = lire(ATTENTE, []);
  if (!liste.length) return;
  const reste = [];
  for (const a of liste) if (await envoyerUneAction(a) === 'pas-envoyee') reste.push(a);
  ecrire(ATTENTE, reste);
}

// Pour la carte « Présenter le site » : combien de textes modifiés, combien pas encore revenus de l'Atelier.
export async function etatDesTextes() {
  const pub = await publiees(), loc = nettoyer(pub);
  const cles = new Set([...Object.keys(pub), ...Object.keys(loc).filter(k => !loc[k].retour)]);
  for (const [k, m] of Object.entries(loc)) if (m.retour) cles.delete(k);
  return { modifies: cles.size, enRoute: Object.keys(loc).length };
}

// Le texte actuel d'une bulle, et d'où il vient.
function actuel(cle, pub, loc) {
  const o = texteDOrigine(cle);
  const l = loc[cle], p = pub[cle];
  if (l) return l.retour ? { ...o, etat: 'origine-local', date: l.date } : { titre: l.titre, texte: l.texte, etat: 'local', date: l.date };
  if (p && (p.origine == null || p.origine === o?.titre)) return { titre: p.titre, texte: p.texte, etat: 'publie', date: p.date };
  return { ...o, etat: 'origine' };
}

async function enregistrer(cle, titre, texte, retour = false) {
  const o = texteDOrigine(cle);
  const date = new Date().toISOString();
  const m = { titre: retour ? o.titre : titre, texte: retour ? o.texte : texte, origine: o.titre, date, ...(retour ? { retour: true } : {}) };
  const loc = lire(LOCAL, {}); loc[cle] = m; ecrire(LOCAL, loc);
  const k = cleProf();
  if (!k) return 'sans-cle';
  const a = { id: `prof-${crypto.randomUUID()}`, code: 'PROF', type: 'demo-texte', cle, titre: m.titre, texte: m.texte, origine: m.origine, retour, date };
  a.signe = await signer(k, a);
  const r = await envoyerUneAction(a);
  if (r === 'pas-envoyee') ecrire(ATTENTE, [...lire(ATTENTE, []), a].slice(-200));
  if (r === 'envoyee') { const l2 = lire(LOCAL, {}); if (l2[cle]) { l2[cle].envoye = true; ecrire(LOCAL, l2); } }
  return r;
}

// ---- La liste des bulles, dans l'ordre de la visite (captures.json), puis les autres pastilles ----
async function chargerCaptures() {
  try { const r = await fetch('contenu/demo/captures.json', { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch { return null; }
}
function groupes(cap) {
  const liste = cap?.captures ?? [];
  const vus = new Set(liste.map(c => c.cle));
  const g = [{ titre: 'Accueil de la visite', num: '0', bulles: liste.filter(c => c.etape < 0) }];
  ETAPES.forEach((e, n) => g.push({ titre: e.titre, num: String(n + 1), etape: n, bulles: liste.filter(c => c.etape === n) }));
  const autres = Object.entries(EXPLICATIONS).flatMap(([route, l]) => l.map(x => ({ cle: clePage(route, x.id), etape: null, point: null }))).filter(x => !vus.has(x.cle));
  if (autres.length) g.push({ titre: 'Autres pastilles (visite libre)', num: '…', bulles: autres });
  if (!liste.length) g.splice(1, ETAPES.length, ...ETAPES.map((e, n) => ({ titre: e.titre, num: String(n + 1), etape: n, bulles: [{ cle: `etape:${n}`, etape: n, point: -1 }] })));
  return g;
}

function css() {
  if (document.querySelector('link[data-demo-textes]')) return;
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/demo-textes.css', 'data-demo-textes': '' }));
}

export async function afficher(main) {
  css();
  vider(main, h('p', { class: 'doux' }, 'Lecture des textes de la démonstration…'));
  renvoyerAttente().catch(() => {});
  const [cap, pub] = await Promise.all([chargerCaptures(), publiees()]);
  let loc = nettoyer(pub);
  const G = groupes(cap);
  const toutes = G.flatMap(g => g.bulles.map(b => Object.assign(b, { groupe: g })));
  let choisie = toutes.find(b => b.cle?.startsWith('etape:0')) ?? toutes[0];
  let ouvert = choisie?.groupe;

  const liste = h('nav', { class: 'dt-liste', 'aria-label': 'Les étapes et leurs bulles' });
  const zoneBulle = h('div', { class: 'dt-formulaire carte' });
  const zoneScene = h('div', { class: 'dt-scene-carte carte' });

  const nomBulle = b => {
    const t = actuel(b.cle, pub, loc)?.titre ?? b.cle;
    return b.point === -1 ? 'Présentation de l’étape' : t;
  };
  function dessinerListe() {
    liste.replaceChildren(...G.map(g => {
      const modifie = g.bulles.some(b => actuel(b.cle, pub, loc)?.etat === 'local' || actuel(b.cle, pub, loc)?.etat === 'publie');
      const tete = h('button', { type: 'button', class: ['dt-etape', g === ouvert && 'ouverte'], 'aria-expanded': String(g === ouvert),
        onclick: () => { ouvert = g === ouvert ? null : g; if (ouvert && !ouvert.bulles.includes(choisie)) choisir(ouvert.bulles[0]); else dessinerListe(); } },
        h('span', { class: 'dt-num' }, g.num), h('span', {}, g.titre), modifie ? h('span', { class: 'dt-modif', title: 'Un texte modifié' }, '✏️') : null);
      if (g !== ouvert) return tete;
      return h('div', {}, tete, h('ol', { class: 'dt-bulles' }, g.bulles.map((b, i) => {
        const e = actuel(b.cle, pub, loc)?.etat;
        return h('li', {}, h('button', { type: 'button', class: ['dt-bulle', b === choisie && 'choisie'], onclick: () => choisir(b) },
          b.point === -1 || b.cle === 'accueil' ? '' : `${i}. `, nomBulle(b), e === 'local' || e === 'publie' ? h('span', { class: 'dt-modif' }, ' ✏️') : null));
      })));
    }));
  }

  function choisir(b) { choisie = b; ouvert = b?.groupe ?? ouvert; dessinerListe(); dessinerBulle(); liste.querySelector('.choisie')?.scrollIntoView({ block: 'nearest' }); }

  function dessinerBulle() {
    const b = choisie;
    if (!b) { vider(zoneBulle, h('p', {}, 'Aucune bulle.')); zoneScene.replaceChildren(); return; }
    const o = texteDOrigine(b.cle), a = actuel(b.cle, pub, loc);
    if (!o) { vider(zoneBulle, h('p', {}, 'Cette bulle n’existe plus dans la visite.')); return; }
    const titre = h('input', { class: 'dt-champ', value: a.titre, 'aria-label': 'Titre de la bulle' });
    const texte = h('textarea', { class: 'dt-champ', rows: b.cle === 'accueil' ? 9 : 5, 'aria-label': 'Texte de la bulle' }, a.texte);
    const compteur = h('div', { class: 'dt-compteur' });
    const message = h('p', { class: 'dt-message', role: 'status' });
    const apercu = h('div', { class: 'dt-apercu' });
    const ordre = toutes.filter(x => x.etape != null);
    const ici = ordre.indexOf(b);
    const ailleurs = toutes.filter(x => x.cle === b.cle && x !== b).map(x => x.groupe.num);
    const etat = { origine: 'Texte d’origine.', 'origine-local': `Remis au texte d’origine le ${dateFr(a.date)} : en route vers l’Atelier, puis en ligne tout seul.`,
      local: `✏️ Modifié par vous le ${dateFr(a.date)} : en route vers l’Atelier, qui le met en ligne tout seul (1 à 3 minutes, si l’Atelier est ouvert).`,
      publie: `✏️ Modifié le ${dateFr(a.date)} · en ligne. Le texte d’origine est gardé.` }[a.etat];

    const mettreAJour = () => {
      const t = titre.value.trim() || o.titre, x = texte.value.trim() || o.texte;
      const n = x.length;
      const scene = dessinerScene(b, t, x);
      const trop = scene?.depasse;
      compteur.textContent = `${n} caractères · ${trop ? '⚠️ un peu long : la bulle dépasse de l’écran' : n > 480 ? '⚠️ long à lire' : '✅ tient dans la bulle'}`;
      compteur.classList.toggle('attention', !!trop || n > 480);
      vider(apercu, h('span', { class: 'dt-k' }, b.cle === 'accueil' ? 'ÉCRAN D’ACCUEIL' : (b.kicker || `Étape ${(b.etape ?? 0) + 1}`)),
        h('h3', {}, b.point === -1 && b.etape != null ? `${b.etape + 1}. ${t}` : t), ...x.split(/\n\s*\n/).map(p => h('p', {}, p)));
    };
    titre.addEventListener('input', mettreAJour); texte.addEventListener('input', mettreAJour);

    const sauver = async retour => {
      if (!retour && titre.value.trim() === a.titre && texte.value.trim() === a.texte) { message.textContent = 'Rien n’a changé.'; return; }
      const r = await enregistrer(b.cle, titre.value.trim() || o.titre, texte.value.trim() || o.texte, retour);
      loc = lire(LOCAL, {});
      message.textContent = { envoyee: 'Enregistré ✓ Le texte part vers l’Atelier, qui le met en ligne tout seul : 1 à 3 minutes si l’Atelier est ouvert, sinon à sa prochaine ouverture.',
        'pas-envoyee': 'Enregistré sur cet ordinateur ✓ Il partira vers l’Atelier dès que possible (pas de connexion pour l’instant).',
        refusee: 'Enregistré sur cet ordinateur, mais l’envoi a été refusé. Reconnectez-vous à l’espace professeur, puis enregistrez de nouveau.',
        'sans-cle': 'Enregistré sur cet ordinateur. Pour l’envoyer à l’Atelier, reconnectez-vous à l’espace professeur, puis enregistrez de nouveau.' }[r] ?? 'Enregistré.';
      dessinerListe(); setTimeout(() => { const m = message.textContent; dessinerBulle(); zoneBulle.querySelector('.dt-message').textContent = m; }, 0);
    };
    const ecouter = () => { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`${titre.value}. ${texte.value}`); u.lang = 'fr-FR'; speechSynthesis.speak(u); };
    const allerVers = d => { const x = ordre[ici + d]; if (x) choisir(x); };

    vider(zoneBulle,
      h('div', { class: 'dt-form-gauche' },
        h('span', { class: 'dt-k' }, `LA BULLE À MODIFIER · ${b.groupe.titre}${b.kicker ? ` · ${b.kicker.replace(/^Étape \d+ sur \d+ · /, '')}` : ''}`),
        h('label', { class: 'dt-etiquette' }, 'Titre de la bulle', titre),
        h('label', { class: 'dt-etiquette' }, b.cle === 'accueil' ? 'Texte de l’accueil (une ligne vide entre deux paragraphes)' : 'Texte de la bulle', texte),
        compteur,
        ailleurs.length ? h('p', { class: 'doux petit' }, `Ce texte apparaît aussi à l’étape ${[...new Set(ailleurs)].join(', ')} : il y sera changé aussi.`) : null),
      h('div', { class: 'dt-form-droite' },
        h('span', { class: 'dt-etiquette' }, 'Aperçu de la bulle'), apercu,
        h('p', { class: ['dt-etat', a.etat === 'origine' && 'doux'] }, etat),
        h('div', { class: 'dt-boutons' },
          h('button', { type: 'button', class: 'bouton', onclick: ecouter }, '🔊 Écouter'),
          h('button', { type: 'button', class: 'bouton', disabled: a.etat === 'origine' || a.etat === 'origine-local', title: 'Remettre le texte écrit au départ', onclick: () => sauver(true) }, '↩ Texte d’origine'),
          h('button', { type: 'button', class: 'bouton principal', onclick: () => sauver(false) }, '💾 Enregistrer')),
        message));
    zoneScene.dataset.prec = ici > 0 ? '1' : ''; zoneScene.dataset.suiv = ici >= 0 && ici < ordre.length - 1 ? '1' : '';
    zoneScene._aller = allerVers;
    mettreAJour();
  }

  // La page complète à cet endroit de la visite, avec la bulle (modifiée) à sa vraie place.
  function dessinerScene(b, titre, texte) {
    const L = cap?.largeur ?? 1280, H = cap?.hauteur ?? 800;
    const tete = h('div', { class: 'dt-scene-tete' }, h('b', {}, '🖥️ La page complète à cet endroit de la visite'),
      h('span', { class: 'dt-boutons' },
        h('button', { type: 'button', class: 'bouton petit', disabled: !zoneScene.dataset.prec, onclick: () => zoneScene._aller?.(-1) }, '⬅ Bulle précédente'),
        h('button', { type: 'button', class: 'bouton petit', disabled: !zoneScene.dataset.suiv, onclick: () => zoneScene._aller?.(1) }, 'Bulle suivante ➡'),
        b.etape != null && b.etape >= 0 ? h('a', { class: 'bouton petit', href: `demo.html?aller=${b.etape}.${b.point}`, target: '_blank', rel: 'noopener', title: 'Ouvrir la démonstration à cette bulle (les actions d’avant sont jouées)' }, '▶ Voir en vrai') : null));
    if (!b.img) {
      vider(zoneScene, tete, h('p', { class: 'doux' }, b.etape == null ? 'Cette pastille s’affiche pendant la visite libre, sur la page où se trouve l’élément.' : 'Pas encore de capture pour cette bulle.'));
      return null;
    }
    const cadre = h('div', { class: 'dt-cadre' });
    const scene = h('div', { class: 'dt-scene', style: `width:${L}px;height:${H}px` }, h('img', { src: `contenu/demo/${b.img}`, alt: 'La page de la démonstration à cet endroit', width: L, height: H }));
    let bulle = null;
    if (b.bulle && b.cle !== 'accueil') {
      bulle = h('div', { class: ['dt-bulle-vraie', b.centre && 'centre'], style: `left:${b.bulle.left}px;top:${b.bulle.top}px;width:${b.bulle.width}px` },
        h('span', { class: 'dt-k' }, b.kicker), h('h3', {}, b.point === -1 ? `${b.etape + 1}. ${titre}` : titre), h('p', {}, texte),
        h('div', { class: 'dt-faux-pied' }, h('span', {}, '← Précédent'), h('span', { class: 'principal' }, 'Suivant →')));
      scene.append(bulle);
    }
    cadre.append(scene);
    vider(zoneScene, tete, cadre, h('p', { class: 'doux petit' }, b.cle === 'accueil' ? 'L’écran d’accueil tel qu’il s’affiche (le texte modifié remplace celui-ci).' : 'La bulle modifiée est posée à sa vraie place. Les autres bulles et la souris n’apparaissent pas sur la capture.'));
    const echelle = () => { const k = cadre.clientWidth / L; scene.style.transform = `scale(${k})`; cadre.style.height = `${H * k}px`; };
    requestAnimationFrame(echelle);
    if (!zoneScene._obs) { zoneScene._obs = new ResizeObserver(() => zoneScene.querySelector('.dt-scene') && (() => { const c = zoneScene.querySelector('.dt-cadre'), s = c.firstChild, k = c.clientWidth / L; s.style.transform = `scale(${k})`; c.style.height = `${H * k}px`; })()); zoneScene._obs.observe(zoneScene); }
    return { depasse: bulle ? (b.bulle.top + bulle.offsetHeight > H - 4) : false };
  }

  vider(main, h('div', { class: 'demo-textes' },
    h('div', { class: 'dt-titre' }, h('a', { class: 'bouton', href: '#/prof' }, '← Espace professeur'), h('h1', {}, '✏️ Les textes de la démonstration'),
      h('p', { class: 'doux petit' }, 'Choisissez une étape à gauche, puis une bulle : vous la modifiez en haut, la page complète de la visite s’affiche dessous.')),
    !cap ? h('p', { class: 'dt-message' }, 'Les captures de la visite ne sont pas encore prêtes : les textes se modifient quand même.') : null,
    h('div', { class: 'dt-grille' }, liste, h('div', { class: 'dt-droite' }, zoneBulle, zoneScene))));
  dessinerListe();
  if (choisie) choisir(choisie);
}
