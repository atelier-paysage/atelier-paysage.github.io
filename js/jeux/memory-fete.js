// La « fête » du Memory, reprise de l'Atelier (app/espaces/bibliotheque/memory-fete.js, idée 159) pour que le site
// ait la même ambiance (demande d'Anthony du 09/12/2026) :
//  - confettis() : une pluie de confettis quand une paire juste est trouvée ;
//  - tableauScores() : le classement de tous les joueurs ; celui qui marque voit ses points monter (ou descendre) et sa
//    ligne changer de place au fur et à mesure ;
//  - top3() : les 3 premiers, toujours affichés dans le bandeau (à plusieurs).
// En mode calme (🧘), ni confettis ni animation des points.
import { h } from '../dom.js';
import { modeCalme } from '../affichage.js';

const COULEURS = ['#ff4d6d', '#ffb703', '#06d6a0', '#118ab2', '#8338ec', '#fb5607', '#ffd60a', '#3a86ff'];
const MEDAILLES = ['🥇', '🥈', '🥉'];

export function confettis(conteneur, nombre = 120) {
  if (modeCalme() || !conteneur?.isConnected || !Element.prototype.animate) return;
  const zone = h('div', { class: 'mem-confettis', 'aria-hidden': 'true' });
  conteneur.append(zone);
  const L = conteneur.clientWidth, H = conteneur.clientHeight;
  for (let i = 0; i < nombre; i++) {
    const gauche = i % 2 === 0;   // deux canons, en bas à gauche et en bas à droite, qui tirent vers le milieu
    const x0 = gauche ? L * 0.08 : L * 0.92, y0 = H * 0.95;
    const dx = (gauche ? 1 : -1) * (L * (0.15 + Math.random() * 0.45));
    const haut = H * (0.45 + Math.random() * 0.45);
    const piece = h('i', { style: `left:${x0}px;top:${y0}px;background:${COULEURS[i % COULEURS.length]};width:${6 + Math.random() * 8}px;height:${8 + Math.random() * 10}px;border-radius:${Math.random() < 0.3 ? '50%' : '2px'}` });
    zone.append(piece);
    const tour = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720);
    piece.animate([
      { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.6}px, ${-haut}px) rotate(${tour * 0.4}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${dx}px, ${-haut * 0.55 + H * 0.35}px) rotate(${tour}deg)`, opacity: 0 },
    ], { duration: 1800 + Math.random() * 1200, delay: Math.random() * 250, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => zone.remove(), 3600);
}

// Les lignes du classement à partir des joueurs de la partie ({ nom, score }).
export const lignesScores = joueurs => joueurs.map((j, i) => ({ cle: `j:${i}`, nom: j.nom, score: j.score }));
const trier = lignes => [...lignes].sort((a, b) => b.score - a.score || a.nom.localeCompare(b.nom, 'fr'));

// avant / apres : lignesScores() avant et après la réponse ; cle : la ligne qui a marqué (null = tableau fixe).
// moi : le nom du joueur de cet ordinateur (sa ligne en gras).
export function tableauScores(avant, apres, cle = null, moi = null) {
  const n = apres.length;
  const hauteur = Math.max(30, Math.min(48, Math.floor(260 / Math.max(1, n))));
  const valeurs = new Map(avant.map(l => [l.cle, l.score]));
  const fin = new Map(apres.map(l => [l.cle, l]));
  const boite = h('div', { class: 'mem-tableau', style: `height:${n * hauteur}px;--h:${hauteur}px` });
  const elts = new Map();
  for (const l of apres) {
    const rang = h('span', { class: 'rang' }), score = h('span', { class: 'pts' });
    const ligne = h('div', { class: ['mem-ligne', l.cle === cle && 'marque', l.nom === moi && 'moi'] }, rang, h('span', { class: 'nom' }, l.nom), score);
    elts.set(l.cle, { ligne, rang, score });
    boite.append(ligne);
  }
  const placer = () => {
    trier(apres.map(l => ({ ...l, score: valeurs.get(l.cle) ?? 0 }))).forEach((l, i) => {
      const e = elts.get(l.cle);
      e.ligne.style.transform = `translateY(${i * hauteur}px)`;
      e.ligne.classList.toggle('podium', i < 3 && l.score > 0);
      e.rang.textContent = i < 3 && l.score > 0 ? MEDAILLES[i] : `${i + 1}`;
      e.score.textContent = `${l.score} pt`;
    });
  };
  placer();
  const depart = valeurs.get(cle), arrivee = fin.get(cle)?.score;
  if (cle == null || depart == null || depart === arrivee) return boite;
  elts.get(cle).ligne.classList.add(arrivee > depart ? 'monte' : 'descend');
  if (modeCalme()) { valeurs.set(cle, arrivee); placer(); return boite; }
  // Le décompte : un point à la fois, la ligne change de place au fur et à mesure.
  const pas = arrivee > depart ? 1 : -1;
  let v = depart;
  setTimeout(function suivant() {
    if (!boite.isConnected) return;
    v += pas; valeurs.set(cle, v); placer();
    const e = elts.get(cle).score; e.classList.remove('saut'); void e.offsetWidth; e.classList.add('saut');
    if (v !== arrivee) setTimeout(suivant, 380);
  }, 600);
  return boite;
}

// Les 3 premiers, toujours visibles dans le bandeau.
export function top3(joueurs) {
  const t = trier(joueurs.map(x => ({ nom: x.nom, score: x.score }))).slice(0, 3);
  return h('span', { class: 'mem-top3', title: 'Les 3 premiers' },
    h('span', { class: 'titre' }, '🏆 Top 3'),
    t.map((x, i) => h('span', { class: 'place' }, x.score > 0 ? `${MEDAILLES[i]} ` : `${i + 1}. `, h('b', {}, x.nom), ` ${x.score}`)));
}
