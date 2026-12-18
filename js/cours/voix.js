// « 🔊 Écouter » : lecture à voix haute d'une partie du cours, avec la voix française de l'ordinateur
// (synthèse vocale du navigateur). On choisit une voix installée sur l'ordinateur : rien n'est envoyé sur Internet.
// Idée 115 (03/12/2026) : le professeur choisit dans l'Atelier QUI a le bouton (toute la classe, certains élèves,
// personne : « voix: false » sur l'élève dans la classe du site) et les EFFETS (classe.voix.effets) : le paragraphe lu
// est encadré, le mot lu surligné en jaune, et la page suit la lecture.
import { h } from '../dom.js';
import * as D from '../donnees.js';

const disponible = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
function voixFrancaise() {
  const voix = speechSynthesis.getVoices().filter(v => v.lang?.toLowerCase().startsWith('fr'));
  return voix.find(v => v.localService) ?? null;          // seulement une voix locale (aucune voix en ligne)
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
const EXCLUS = '.masque-site, button:not(.voix-lire), .voix-sauter, .exercice-milieu, .verifier-mots, .correction-mot, script, style, [aria-hidden="true"]:not(img)';
const BLOCS = 'p, li, h1, h2, h3, h4, figcaption, .enc-titre, td, th, .picto-mot, .voix-phrase';
export function segmentsDe(zone) {
  let texte = '';
  const morceaux = [];                                     // { noeud, debut } : un nœud de texte de la page
  const finir = () => { if (texte.trim() && !/[.!?:;…]\s*$/.test(texte)) texte += '. '; else texte += ' '; };
  const marcher = n => {
    if (n.nodeType === 3) { if (n.nodeValue.trim()) { morceaux.push({ noeud: n, debut: texte.length }); texte += n.nodeValue; } return; }
    if (n.nodeType !== 1 || n.matches(EXCLUS)) return;
    if (n.matches('input.case-mot')) { texte += ' … '; return; }
    if (n.tagName === 'IMG') { if (n.alt) { texte += ` ${n.alt}`; finir(); } return; }
    for (const c of n.childNodes) marcher(c);
    if (n.matches(BLOCS)) finir();
  };
  marcher(zone);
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

let enCours = null;
export function boutonEcouter(zone) {
  if (!disponible() || !permis) return null;
  const bouton = h('button', { type: 'button', class: 'bouton-ecouter', 'aria-pressed': 'false' }, '🔊 Écouter');
  const arreter = () => { speechSynthesis.cancel(); effacerEffets(); if (enCours) { enCours.textContent = '🔊 Écouter'; enCours.setAttribute('aria-pressed', 'false'); } enCours = null; };
  bouton.addEventListener('click', () => {
    const relance = enCours === bouton;
    arreter();
    if (relance) return;
    const voix = voixFrancaise();
    if (!voix) { bouton.textContent = '🔇 Pas de voix française sur cet ordinateur'; bouton.disabled = true; return; }
    const { texte, morceaux } = segmentsDe(zone);
    const phrase = new SpeechSynthesisUtterance(texte);
    phrase.voice = voix; phrase.lang = voix.lang; phrase.rate = 0.9;
    if (effets) phrase.onboundary = e => { if (e.name === 'word' || e.name === undefined) montrerMot(morceaux, e.charIndex, e.charLength); };
    phrase.onend = () => { if (enCours === bouton) arreter(); };
    enCours = bouton; bouton.textContent = '⏹ Arrêter'; bouton.setAttribute('aria-pressed', 'true');
    speechSynthesis.speak(phrase);
  });
  return bouton;
}
export const arreterLecture = () => { if (disponible()) speechSynthesis.cancel(); effacerEffets(); enCours = null; };
export const voixDisponible = () => disponible() && permis && !!voixFrancaise();
// Lire une phrase (visite guidée, bulles d'aide). Renvoie false s'il n'y a pas de voix française sur l'ordinateur
// (ou si le professeur n'a pas activé la lecture pour cet élève).
export function lireTexte(texte, { fin } = {}) {
  if (!disponible() || !permis) return false;
  speechSynthesis.cancel();
  const voix = voixFrancaise();
  if (!voix) return false;
  const phrase = new SpeechSynthesisUtterance(String(texte ?? ''));
  phrase.voice = voix; phrase.lang = voix.lang; phrase.rate = 0.9;
  if (fin) phrase.onend = fin;
  speechSynthesis.speak(phrase);
  return true;
}
// Les voix arrivent parfois un peu après le chargement de la page.
if (disponible()) speechSynthesis.getVoices();
