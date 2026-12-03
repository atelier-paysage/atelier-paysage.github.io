// Visite guidée, comme le tutoriel d'un jeu (idée d'Anthony, 23/11/2026) : une bulle à la fois, qui montre l'endroit
// dont elle parle (le reste de l'écran est assombri), avec « Précédent », « Suivant », « Passer », et la lecture à voix
// haute (bouton 🔊, ou lecture automatique de chaque bulle, retenue d'une fois sur l'autre).
// Lancée tout seule la première fois qu'un élève arrive dans un espace, et à nouveau avec le bouton « Aide ».
// etapes : [{ titre, texte, cible }] — cible = sélecteur CSS (facultatif : sans cible, la bulle est au centre).
import { h } from './dom.js';
import { lireTexte, arreterLecture, voixDisponible } from './cours/voix.js';
import { profRegarde } from './donnees.js';

const cleVue = (espace, code) => `site.visite.${espace}.${code ?? 'invite'}`;
const lire = (cle, d) => { try { return localStorage.getItem(cle) ?? d; } catch { return d; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, v); } catch { /* rien */ } };

export const dejaVue = (espace, code) => lire(cleVue(espace, code), '') === '1';

let ouverte = null;
export function fermerVisite() { ouverte?.(); }

export function lancerVisite(espace, code, etapes, { toutLire = null } = {}) {
  fermerVisite();
  const visibles = etapes.filter(e => !e.cible || document.querySelector(e.cible));
  if (!visibles.length) return;
  let n = 0;
  let auto = lire('site.visite.lectureAuto', '0') === '1';
  const voile = h('div', { class: 'visite-voile', 'aria-hidden': 'true' });
  const halo = h('div', { class: 'visite-halo', 'aria-hidden': 'true' });
  const bulle = h('div', { class: 'visite-bulle', role: 'dialog', 'aria-modal': 'true', 'aria-live': 'polite' });
  document.body.append(voile, halo, bulle);

  const fin = () => {
    arreterLecture();
    voile.remove(); halo.remove(); bulle.remove();
    removeEventListener('resize', placer); removeEventListener('keydown', clavier); removeEventListener('scroll', placer, true);
    ecrire(cleVue(espace, code), '1');
    ouverte = null;
  };
  ouverte = fin;

  function placer() {
    const e = visibles[n];
    const el = e.cible ? document.querySelector(e.cible) : null;
    const r = el?.getBoundingClientRect();
    if (r && r.width) {
      const m = 8;
      // Le halo ne garde que la partie visible de l'élément (un grand encadré peut dépasser de l'écran).
      const haut = Math.max(4, r.top - m), bas = Math.min(innerHeight - 4, r.bottom + m);
      Object.assign(halo.style, { display: 'block', left: `${r.left - m}px`, top: `${haut}px`, width: `${r.width + 2 * m}px`, height: `${Math.max(20, bas - haut)}px` });
      voile.classList.add('troue');
      // La bulle se met là où il y a de la place : en dessous, au-dessus, sinon en bas de l'écran.
      // Elle reste TOUJOURS entièrement visible (on peut toujours faire Suivant ou Passer).
      const lb = Math.min(360, innerWidth - 24), hb = bulle.offsetHeight || 180;
      let top = r.bottom + 16;
      if (top + hb > innerHeight - 10) top = r.top - hb - 16;
      if (top < 10) top = innerHeight - hb - 12;
      top = Math.min(Math.max(10, top), Math.max(10, innerHeight - hb - 10));
      const left = Math.min(innerWidth - lb - 12, Math.max(12, r.left + r.width / 2 - lb / 2));
      Object.assign(bulle.style, { left: `${left}px`, top: `${top}px`, width: `${lb}px`, transform: 'none' });
    } else {
      halo.style.display = 'none'; voile.classList.remove('troue');
      Object.assign(bulle.style, { left: '50%', top: '50%', width: `${Math.min(400, innerWidth - 24)}px`, transform: 'translate(-50%, -50%)' });
    }
  }

  function montrer() {
    const e = visibles[n];
    const dernier = n === visibles.length - 1;
    const ecouter = voixDisponible() ? h('button', { type: 'button', class: 'visite-ecouter', onclick: () => lireTexte(`${e.titre}. ${e.texte}`) }, '🔊 Écouter') : null;
    const caseAuto = voixDisponible() ? h('label', { class: 'visite-auto' }, h('input', { type: 'checkbox', checked: auto, onchange: ev => {
      auto = ev.currentTarget.checked; ecrire('site.visite.lectureAuto', auto ? '1' : '0');
      if (auto) lireTexte(`${e.titre}. ${e.texte}`); else arreterLecture();
    } }), ' Lire chaque bulle à voix haute') : null;
    bulle.replaceChildren(...[
      h('div', { class: 'visite-haut' }, h('span', { class: 'visite-compteur' }, `${n + 1} / ${visibles.length}`), h('button', { type: 'button', class: 'visite-passer', onclick: fin }, 'Passer ✕')),
      h('h2', { class: 'visite-titre' }, e.icone ? h('span', { 'aria-hidden': 'true' }, `${e.icone} `) : null, e.titre),
      h('p', { class: 'visite-texte' }, e.texte),
      h('div', { class: 'visite-points', 'aria-hidden': 'true' }, visibles.map((_, i) => h('span', { class: i === n ? 'actif' : '' }))),
      h('div', { class: 'visite-boutons' },
        ecouter,
        h('span', { class: 'visite-espace' }),
        n > 0 ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { n--; montrer(); } }, '← Précédent') : null,
        h('button', { type: 'button', class: 'bouton principal', onclick: () => { if (dernier) fin(); else { n++; montrer(); } } }, dernier ? 'C\'est parti ! ✓' : 'Suivant →')),
      caseAuto,
      dernier && toutLire ? h('button', { type: 'button', class: 'visite-tout-lire', onclick: () => { fin(); toutLire(); } }, '📖 Relire toutes les règles d\'un coup') : null].filter(Boolean));
    // On amène l'élément à l'écran (un grand élément : son début en haut de l'écran).
    const el = e.cible ? document.querySelector(e.cible) : null;
    if (el) el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.55 ? 'start' : 'center', behavior: 'auto' });
    placer(); requestAnimationFrame(placer); setTimeout(placer, 120);
    bulle.querySelector('.bouton.principal')?.focus({ preventScroll: true });
    if (auto) lireTexte(`${e.titre}. ${e.texte}`); else arreterLecture();
  }
  function clavier(ev) {
    if (ev.key === 'Escape') fin();
    else if (ev.key === 'ArrowRight' && n < visibles.length - 1) { n++; montrer(); }
    else if (ev.key === 'ArrowLeft' && n > 0) { n--; montrer(); }
  }
  addEventListener('resize', placer); addEventListener('keydown', clavier); addEventListener('scroll', placer, true);
  montrer();
}

// La première fois dans cet espace : la visite part toute seule (un instant après l'affichage).
export function visiteSiPremiereFois(espace, code, etapes) {
  if (dejaVue(espace, code) || profRegarde()) return;   // le professeur regarde : pas de visite automatique (03/12/2026)
  setTimeout(() => { if (!document.querySelector('.visite-bulle')) lancerVisite(espace, code, etapes); }, 900);
}
