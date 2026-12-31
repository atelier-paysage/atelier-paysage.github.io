// « 🔊 Écouter » : lecture à voix haute d'une partie du cours, avec une voix française de l'ordinateur
// (synthèse vocale du navigateur). Seulement une voix installée sur l'appareil : rien n'est envoyé sur Internet.
// Idée 115 (03/12/2026) : le professeur choisit dans l'Atelier QUI a le bouton (toute la classe, certains élèves,
// personne : « voix: false » sur l'élève dans la classe du site) et les EFFETS (classe.voix.effets) : le paragraphe lu
// est encadré, le mot lu surligné en jaune, et la page suit la lecture.
// Idée 250 (18/12/2026, demande d'Anthony : « la voix de lecture […] pas très agréable », « ajuster la vitesse […] avec
// une jauge », « voix homme ou femme », gardé pour tous les cours) :
//   - la meilleure voix locale est choisie (voix « naturelles » ou « améliorées » d'abord, français de France) ;
//   - lecture PHRASE PAR PHRASE (intonation plus naturelle, et plus de coupure au bout de 15 secondes dans Chrome) ;
//   - les émojis et symboles (🌿, ✔, →…) ne sont plus lus à voix haute (« feuille », « coche »…) ;
//   - à côté de chaque « 🔊 Écouter », « ⚙️ Voix » : Femme / Homme, une jauge de vitesse, « Essayer ». Gardés dans la
//     fiche de réglages de l'élève (reglages-eleve.js) : les mêmes pour tous ses cours, le secrétariat, la visite…
import { h } from '../dom.js';
import * as D from '../donnees.js';
import { lireReglages, changerReglages } from '../reglages-eleve.js';

const disponible = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const VITESSE = { min: 0.6, max: 1.5, pas: 0.05, depart: 0.9 };

// ——— Choisir la voix ———
// Le genre d'une voix n'est pas donné par le navigateur : on le devine par son prénom (voix de Windows, Mac, Android).
const FEMMES = /(^|[^\p{L}])(female|femme|hortense|julie|denise|[eé]lo[iï]se|am[eé]lie|audrey|aur[eé]lie|marie|virginie|c[eé]line|l[eé]a|chantal|sylvie|brigitte|vivienne|ariane|coralie|jacqueline|jos[eé]phine|yvette|charline|charlotte|sophie|caroline|camille|claire|ad[eè]le|aude|nathalie|natalie)([^\p{L}]|$)/iu;
const HOMMES = /(^|[^\p{L}])(male|homme|paul|henri|thomas|claude|daniel|nicolas|j[eé]r[oô]me|r[eé]mi|alain|antoine|fabrice|g[eé]rard|jean|mathieu|guillaume|maxime|yves|louis|alexandre|arnaud|hugo|lucas|olivier|pierre|philippe|fran[cç]ois|beno[iî]t)([^\p{L}]|$)/iu;
export function genreDe(nom) {
  const n = String(nom ?? '');
  if (FEMMES.test(n)) return 'femme';
  if (HOMMES.test(n)) return 'homme';
  return null;
}
// Les voix françaises de l'appareil, de la plus agréable à la moins agréable (testable : on lui donne la liste).
export function classerVoix(liste) {
  const note = v => (/natural|neural|naturelle|premium|enhanced|am[eé]lior/i.test(v.name) ? 10 : 0) + (/^fr[-_]fr/i.test(v.lang) ? 3 : 0) + (v.default ? 1 : 0);
  return [...(liste ?? [])].filter(v => v.lang?.toLowerCase().startsWith('fr') && v.localService)   // jamais une voix en ligne
    .map(v => ({ voix: v, nom: v.name, genre: genreDe(v.name), note: note(v) }))
    .sort((a, b) => b.note - a.note || a.nom.localeCompare(b.nom));
}
// La voix à utiliser d'après les réglages de l'élève : celle qu'il a choisie (par son nom), sinon la meilleure de son
// genre préféré, sinon la meilleure de toutes.
export function choisirVoix(classees, reglage = {}) {
  if (!classees?.length) return null;
  return (reglage?.nom && classees.find(x => x.nom === reglage.nom))
    ?? (reglage?.genre && classees.find(x => x.genre === reglage.genre))
    ?? classees[0];
}
const voixDeLAppareil = () => classerVoix(speechSynthesis.getVoices());
const reglageVoix = () => lireReglages(D.codeConnecte()).voix ?? {};
export const vitesseDe = r => { const v = Number(r?.vitesse); return r?.vitesse != null && Number.isFinite(v) ? Math.min(VITESSE.max, Math.max(VITESSE.min, v)) : VITESSE.depart; };
const voixFrancaise = () => choisirVoix(voixDeLAppareil(), reglageVoix())?.voix ?? null;

// ——— Préparer le texte ———
// Émojis, pictogrammes et flèches : remplacés par des espaces (une virgule pour une flèche) DE MÊME LONGUEUR, pour que
// la position de chaque mot reste juste (surlignage du mot lu).
const SYMBOLES = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u2190-\u21FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]/gu;
export function nettoyer(texte) {
  return String(texte ?? '')
    .replace(SYMBOLES, s => (/[\u2190-\u21FF]/.test(s) ? ',' : ' ').padEnd(s.length, ' '))
    .replace(/[·•]/g, ',')
    // Fiches des végétaux (idée 321) : « Platanus × acerifolia » sans dire « fois », « 30 - 35 m » = « 30 à 35 m », la famille
    // en minuscules (sinon certaines voix l'épellent), « Laurier / Laurier cerise » avec une pause.
    .replace(/(\p{Lu}\p{Ll}+ )×(?= \p{Ll})/gu, '$1 ')
    .replace(/(\d) [-–] (?=\d+(?:[.,]\d+)? ?c?m(?!\p{L}))/gu, '$1 à ')
    .replace(/\p{Lu}+ACEAE/gu, m => m.toLowerCase())
    .replace(/(\p{L}) ?\/ ?(?=\p{Lu}\p{Ll}{2})/gu, m => m.replace('/', ','))
    .replace(/_{2,}/g, m => ' '.repeat(m.length));
}
// Couper en phrases (fin de phrase, ou à une virgule si la phrase est très longue) : [{ debut, fin }].
export function phrasesDe(texte, max = 220) {
  const t = String(texte ?? ''), liste = [];
  let debut = 0;
  const ajouter = fin => {
    let d = debut;
    while (fin - d > max) {
      const virgule = t.lastIndexOf(', ', d + max), espace = t.lastIndexOf(' ', d + max);
      const coupe = virgule > d + 40 ? virgule + 2 : espace > d + 40 ? espace + 1 : d + max;
      liste.push({ debut: d, fin: coupe }); d = coupe;
    }
    liste.push({ debut: d, fin });
    debut = fin;
  };
  const re = /[.!?…:;]+["»)\]]?\s+/g;
  let m;
  while ((m = re.exec(t))) ajouter(m.index + m[0].length);
  if (debut < t.length) ajouter(t.length);
  return liste.filter(p => /[\p{L}\p{N}]/u.test(t.slice(p.debut, p.fin)));
}

// Le choix du professeur pour l'élève connecté (lu dans la classe du site à chaque changement de page).
let permis = true, effets = true;
export async function preparerVoix(code = D.codeConnecte()) {
  try {
    const classe = await D.classe();
    const eleve = code ? classe.eleves?.find(e => e.code === code) : null;
    permis = code === D.CODE_PROF || eleve?.voix !== false;
    effets = classe.voix?.effets !== false;
  } catch { permis = true; effets = true; }
}

// Le texte à lire, et où se trouve chaque morceau dans la page (pour surligner le mot lu). On saute les boutons et
// les cases ; une image est lue par sa description ; un point sépare les paragraphes.
// .voix-lire : un bouton qu'on lit quand même (titre d'un document) ; .voix-sauter : à ne pas lire ; .voix-phrase : finit une phrase.
const EXCLUS = '.masque-site, button:not(.voix-lire), .voix-sauter, .exercice-milieu, .verifier-mots, .correction-mot, .reglages-voix, select, script, style, [aria-hidden="true"]:not(img)';
const BLOCS = 'p, li, h1, h2, h3, h4, figcaption, .enc-titre, td, th, .picto-mot, .voix-phrase';
export function segmentsDe(zone) {
  let texte = '';
  const morceaux = [];                                     // { noeud, debut } : un nœud de texte de la page
  const finir = () => { if (texte.trim() && !/[.!?:;…]\s*$/.test(texte)) texte += '. '; else texte += ' '; };
  const marcher = n => {
    if (n.nodeType === 3) { if (n.nodeValue.trim()) { morceaux.push({ noeud: n, debut: texte.length }); texte += n.nodeValue; } else if (texte && !/\s$/.test(texte)) texte += ' '; return; }
    if (n.nodeType !== 1 || n.matches(EXCLUS)) return;
    if (n.matches('input.case-mot')) { texte += ' … '; return; }
    if (n.tagName === 'IMG') { if (n.alt) { texte += ` ${n.alt}`; finir(); } return; }
    for (const c of n.childNodes) marcher(c);
    if (n.matches(BLOCS)) finir();
  };
  for (const z of Array.isArray(zone) ? zone : [zone]) marcher(z);   // une zone, ou plusieurs à la suite (idée 321)
  return { texte, morceaux };
}

// ——— Les effets : encadrer le paragraphe lu, surligner le mot lu, faire suivre la page ———
const surlignageMot = () => typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined';
let blocLu = null;
function effacerEffets() {
  if (surlignageMot()) CSS.highlights.delete('voix-mot');
  blocLu?.classList.remove('voix-en-lecture');
  blocLu = null;
}
function montrerMot(morceaux, index, longueur) {
  let m = null;
  for (const x of morceaux) { if (x.debut > index) break; m = x; }
  if (!m || index >= m.debut + m.noeud.nodeValue.length) return;
  const debut = index - m.debut;
  const long = longueur || (m.noeud.nodeValue.slice(debut).match(/^[\p{L}\p{N}'’-]+/u)?.[0].length ?? 1);
  const bloc = m.noeud.parentElement?.closest(BLOCS) ?? m.noeud.parentElement;
  if (bloc !== blocLu) { blocLu?.classList.remove('voix-en-lecture'); blocLu = bloc; bloc?.classList.add('voix-en-lecture'); }
  try {
    const r = new Range();
    r.setStart(m.noeud, debut);
    r.setEnd(m.noeud, Math.min(debut + long, m.noeud.nodeValue.length));
    if (surlignageMot()) CSS.highlights.set('voix-mot', new Highlight(r));
    const rect = r.getBoundingClientRect();
    if (rect.top < 80 || rect.bottom > innerHeight - 60) scrollBy({ top: rect.top - innerHeight / 3, behavior: 'smooth' });
  } catch { /* le texte a changé pendant la lecture */ }
}

// ——— La lecture, phrase par phrase ———
// lecture : { texte, phrases, morceaux, n (phrase en cours), tour, fin, bouton } ; une seule à la fois sur la page.
// « tour » change à chaque relance : les phrases d'un tour annulé ne font plus rien.
let lecture = null;
function dire(l) {
  const tour = (l.tour = (l.tour ?? 0) + 1);
  speechSynthesis.cancel();
  const voix = voixFrancaise();
  if (!voix) return false;
  const vitesse = vitesseDe(reglageVoix());
  const actif = () => lecture === l && l.tour === tour;
  l.phrases.slice(l.n).forEach((p, i) => {
    const n = l.n + i;
    const u = new SpeechSynthesisUtterance(nettoyer(l.texte.slice(p.debut, p.fin)));
    u.voice = voix; u.lang = voix.lang; u.rate = vitesse; u.pitch = 1;
    u.onstart = () => { if (actif()) l.n = n; };
    if (effets && l.morceaux) u.onboundary = e => { if (actif() && (e.name === 'word' || e.name === undefined)) montrerMot(l.morceaux, p.debut + e.charIndex, e.charLength); };
    if (n === l.phrases.length - 1) u.onend = () => { if (actif()) finirLecture(true); };
    speechSynthesis.speak(u);
  });
  return true;
}
// naturelle : la lecture est allée jusqu'au bout (on prévient alors la page : visite guidée…).
function finirLecture(naturelle = false) {
  const l = lecture;
  lecture = null;
  effacerEffets();
  if (l?.bouton) { l.bouton.textContent = '🔊 Écouter'; l.bouton.setAttribute('aria-pressed', 'false'); }
  if (naturelle) l?.fin?.();
}
function arreter() { if (disponible()) speechSynthesis.cancel(); finirLecture(false); }
// Après un changement de voix ou de vitesse pendant la lecture : on reprend la phrase en cours avec le nouveau réglage.
function relancer() { if (lecture) dire(lecture); }

// ——— Le petit panneau « ⚙️ Voix » (le même partout) ———
export function texteVitesse(v) {
  const x = Math.round(Number(v) * 100) / 100;
  const mot = x < 0.75 ? 'très lente' : x < 0.85 ? 'lente' : x <= 1.0 ? 'normale' : x <= 1.2 ? 'rapide' : 'très rapide';
  return `${mot} (×${x.toFixed(2).replace('.', ',')})`;
}
export function panneauVoix() {
  const zone = h('div', { class: 'reglages-voix', role: 'group', 'aria-label': 'Réglages de la voix' });
  const dessiner = () => {
    const classees = voixDeLAppareil(), r = reglageVoix(), vitesse = vitesseDe(r);
    const actuelle = choisirVoix(classees, r);
    const genreBouton = (genre, texte) => {
      const existe = classees.some(x => x.genre === genre);
      return h('button', { type: 'button', class: ['choix-voix', r.genre === genre && 'actif'], 'aria-pressed': String(r.genre === genre), disabled: !existe,
        title: existe ? '' : `Pas de voix ${genre === 'femme' ? 'de femme' : 'd’homme'} sur cet appareil`,
        onclick: () => { changerReglages('voix', { genre, nom: null }); dessiner(); relancer(); } }, texte);
    };
    const memeGenre = classees.filter(x => !r.genre || x.genre === r.genre);
    const nomCourt = n => n.replace(/^(Microsoft|Google|Apple)\s+/i, '').replace(/\s+[-–(].*$/, '');
    const jauge = h('input', { type: 'range', class: 'jauge-vitesse', min: VITESSE.min, max: VITESSE.max, step: VITESSE.pas, value: vitesse,
      'aria-label': 'Vitesse de lecture', 'aria-valuetext': texteVitesse(vitesse) });
    const etiquette = h('span', { class: 'vitesse-texte' }, texteVitesse(vitesse));
    jauge.addEventListener('input', () => { const v = Number(jauge.value); etiquette.textContent = texteVitesse(v); jauge.setAttribute('aria-valuetext', texteVitesse(v)); });
    jauge.addEventListener('change', () => { changerReglages('voix', { vitesse: Number(jauge.value) }); relancer(); });
    zone.replaceChildren(
      h('div', { class: 'ligne-voix' }, h('span', { class: 'titre-voix' }, 'Voix'),
        genreBouton('femme', '👩 Femme'), genreBouton('homme', '👨 Homme'),
        memeGenre.length > 1 ? h('select', { class: 'nom-voix', 'aria-label': 'Choisir la voix', onchange: e => { changerReglages('voix', { nom: e.target.value }); dessiner(); relancer(); } },
          memeGenre.map(x => h('option', { value: x.nom, selected: x.nom === actuelle?.nom }, nomCourt(x.nom)))) : null),
      h('div', { class: 'ligne-voix' }, h('span', { class: 'titre-voix' }, 'Vitesse'), h('span', { 'aria-hidden': 'true' }, '🐢'), jauge, h('span', { 'aria-hidden': 'true' }, '🐇'), etiquette),
      h('div', { class: 'ligne-voix' },
        h('button', { type: 'button', class: 'essayer-voix', onclick: () => lireTexte('Bonjour ! Je lis ton cours avec cette voix, à cette vitesse.') }, '🔈 Essayer'),
        h('span', { class: 'doux petit' }, classees.length ? 'Gardé pour tous tes cours.' : 'Pas de voix française sur cet appareil.')));
  };
  dessiner();
  // Les voix arrivent parfois après le chargement de la page.
  if (disponible()) speechSynthesis.addEventListener?.('voiceschanged', dessiner, { once: true });
  // Les autres panneaux de la page (un par partie) suivent le choix fait dans l'un d'eux.
  if (typeof window !== 'undefined') {
    const suivre = e => { if (!zone.isConnected && zone.dataset.vu) { window.removeEventListener('site:reglages', suivre); return; } if (zone.isConnected) zone.dataset.vu = '1'; if (['voix', 'tout'].includes(e.detail?.partie)) dessiner(); };
    window.addEventListener('site:reglages', suivre);
  }
  return zone;
}

// Le bouton « 🔊 Écouter » d'une zone de la page, avec son « ⚙️ Voix ».
// reglages: false → sans « ⚙️ Voix » (un bouton par végétal : le réglage est déjà en haut de la partie).
export function boutonEcouter(zone, { reglages = true } = {}) {
  if (!disponible() || !permis) return null;
  const bouton = h('button', { type: 'button', class: 'bouton-ecouter', 'aria-pressed': 'false' }, '🔊 Écouter');
  bouton.addEventListener('click', () => {
    const relance = lecture?.bouton === bouton;
    arreter();
    if (relance) return;
    if (!voixFrancaise()) { bouton.textContent = '🔇 Pas de voix française sur cet ordinateur'; bouton.disabled = true; return; }
    const { texte, morceaux } = segmentsDe(zone);
    const l = { texte, morceaux, phrases: phrasesDe(texte), n: 0, bouton };
    if (!l.phrases.length) return;
    lecture = l;
    bouton.textContent = '⏹ Arrêter'; bouton.setAttribute('aria-pressed', 'true');
    dire(l);
  });
  if (!reglages) return h('span', { class: 'groupe-ecouter' }, bouton);
  const panneau = panneauVoix();
  panneau.hidden = true;
  const regler = h('button', { type: 'button', class: 'bouton-regler-voix', 'aria-expanded': 'false', title: 'Choisir la voix et la vitesse de lecture' }, '⚙️ Voix');
  regler.addEventListener('click', () => { panneau.hidden = !panneau.hidden; regler.setAttribute('aria-expanded', String(!panneau.hidden)); });
  return h('span', { class: 'groupe-ecouter' }, bouton, regler, panneau);
}
export const arreterLecture = () => arreter();
export const voixDisponible = () => disponible() && permis && !!voixFrancaise();
// Lire une phrase (visite guidée, bulles d'aide, consignes). Renvoie false s'il n'y a pas de voix française sur
// l'ordinateur (ou si le professeur n'a pas activé la lecture pour cet élève). Même voix et même vitesse que les cours.
export function lireTexte(texte, { fin } = {}) {
  if (!disponible() || !permis) return false;
  arreter();
  if (!voixFrancaise()) return false;
  const t = String(texte ?? '');
  const l = { texte: t, morceaux: null, phrases: phrasesDe(t), n: 0, fin, bouton: null };
  if (!l.phrases.length) { fin?.(); return true; }
  lecture = l;
  return dire(l);
}
// Les voix arrivent parfois un peu après le chargement de la page.
if (disponible()) speechSynthesis.getVoices();
