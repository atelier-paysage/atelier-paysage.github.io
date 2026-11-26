// « 🔊 Écouter » : lecture à voix haute d'une partie du cours, avec la voix française de l'ordinateur
// (synthèse vocale du navigateur). On choisit une voix installée sur l'ordinateur : rien n'est envoyé sur Internet.
import { h } from '../dom.js';

const disponible = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
function voixFrancaise() {
  const voix = speechSynthesis.getVoices().filter(v => v.lang?.toLowerCase().startsWith('fr'));
  return voix.find(v => v.localService) ?? null;          // seulement une voix locale (aucune voix en ligne)
}

// Le texte à lire : celui de la zone, sans les boutons ni les cases ; les images sont lues par leur description.
function texteDe(zone) {
  const copie = zone.cloneNode(true);
  copie.querySelectorAll('button, .verifier-mots, .correction-mot, [aria-hidden="true"]:not(img)').forEach(x => x.remove());
  copie.querySelectorAll('input.case-mot').forEach(x => x.replaceWith(' … '));
  copie.querySelectorAll('img[alt]').forEach(x => x.replaceWith(` ${x.alt}. `));
  copie.querySelectorAll('p, li, h1, h2, h3, h4, figcaption, .enc-titre, td, th, .picto-mot').forEach(x => x.append('. '));
  return copie.textContent.replace(/\s+/g, ' ').replace(/(\.\s*){2,}/g, '. ').trim();
}

let enCours = null;
export function boutonEcouter(zone) {
  if (!disponible()) return null;
  const bouton = h('button', { type: 'button', class: 'bouton-ecouter', 'aria-pressed': 'false' }, '🔊 Écouter');
  const arreter = () => { speechSynthesis.cancel(); if (enCours) { enCours.textContent = '🔊 Écouter'; enCours.setAttribute('aria-pressed', 'false'); } enCours = null; };
  bouton.addEventListener('click', () => {
    const relance = enCours === bouton;
    arreter();
    if (relance) return;
    const voix = voixFrancaise();
    if (!voix) { bouton.textContent = '🔇 Pas de voix française sur cet ordinateur'; bouton.disabled = true; return; }
    const phrase = new SpeechSynthesisUtterance(texteDe(zone));
    phrase.voice = voix; phrase.lang = voix.lang; phrase.rate = 0.9;
    phrase.onend = () => { if (enCours === bouton) arreter(); };
    enCours = bouton; bouton.textContent = '⏹ Arrêter'; bouton.setAttribute('aria-pressed', 'true');
    speechSynthesis.speak(phrase);
  });
  return bouton;
}
export const arreterLecture = () => { if (disponible()) speechSynthesis.cancel(); enCours = null; };
export const voixDisponible = () => disponible() && !!voixFrancaise();
// Lire une phrase (visite guidée, bulles d'aide). Renvoie false s'il n'y a pas de voix française sur l'ordinateur.
export function lireTexte(texte, { fin } = {}) {
  if (!disponible()) return false;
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
