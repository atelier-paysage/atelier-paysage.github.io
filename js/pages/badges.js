// « Ma vitrine de badges » : tous les badges de l'élève, du bronze au diamant (voir jeu/badges.js).
// En haut, la VITRINE : les 3 badges que l'élève met en valeur (il les choisit avec l'étoile ; sinon ses 3 meilleurs).
// Ces 3 badges sont aussi montrés dans le village, à côté de ses compteurs.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { badgesDe, medaille, NIVEAUX } from '../jeu/badges.js';

const cleVitrine = code => `site.badges.vitrine.${code}`;
export function vitrineDe(code, badges) {
  let choisis = [];
  try { choisis = JSON.parse(localStorage.getItem(cleVitrine(code))) ?? []; } catch { /* rien */ }
  const gagnes = badges.filter(b => b.niveau >= 0);
  const epingles = choisis.map(c => gagnes.find(b => b.cle === c)).filter(Boolean);
  const meilleurs = [...gagnes].sort((a, b) => b.niveau - a.niveau || b.n - a.n).filter(b => !epingles.includes(b));
  return [...epingles, ...meilleurs].slice(0, 3);
}

export async function afficher(main) {
  const code = D.codeConnecte();
  async function rendre() {
    const badges = await badgesDe(code);
    const gagnes = badges.filter(b => b.niveau >= 0);
    let choisis = [];
    try { choisis = JSON.parse(localStorage.getItem(cleVitrine(code))) ?? []; } catch { /* rien */ }
    const epingler = cle => {
      choisis = choisis.includes(cle) ? choisis.filter(c => c !== cle) : [...choisis, cle].slice(-3);
      try { localStorage.setItem(cleVitrine(code), JSON.stringify(choisis)); } catch { /* rien */ }
      rendre();
    };
    const vitrine = vitrineDe(code, badges);
    const parNiveau = NIVEAUX.map((n, i) => gagnes.filter(b => b.niveau === i).length);
    vider(main,
      h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
      h('h1', {}, '🏅 Ma vitrine de badges'),
      h('p', { class: 'doux' }, 'Chaque badge monte d’un cran quand tu progresses : bronze, argent, or, platine… jusqu’au diamant. Un badge gagné ne se perd jamais.'),
      h('section', { class: 'vitrine-badges', 'aria-label': 'Ma vitrine' },
        vitrine.length ? vitrine.map(b => h('figure', { class: 'badge-vitrine' }, h('div', { html: medaille(b, 110) }),
          h('figcaption', {}, h('strong', {}, b.nom), h('span', {}, NIVEAUX[b.niveau].nom))))
          : h('p', { class: 'doux' }, 'Ta vitrine est vide pour l’instant : lis une partie de cours ou plante un végétal pour gagner ton premier badge !')),
      h('p', { class: 'resume-badges' }, `${gagnes.length} badge${gagnes.length > 1 ? 's' : ''} sur ${badges.length}`,
        NIVEAUX.map((n, i) => parNiveau[i] ? h('span', { class: 'pastille-niveau', style: `--c:${n.couleur}` }, `${parNiveau[i]} ${n.nom.toLowerCase()}`) : null)),
      h('p', { class: 'doux petit' }, '⭐ Touche l’étoile d’un badge pour le mettre dans ta vitrine (3 au plus). Ta vitrine se voit aussi dans le village.'),
      h('div', { class: 'grille-badges' }, badges.map(b => {
        const avance = b.prochain ? Math.min(100, Math.round((b.n / b.prochain) * 100)) : 100;
        const prochainNom = NIVEAUX[b.niveau + 1]?.nom;
        return h('article', { class: ['carte-badge', b.niveau < 0 && 'pas-encore'] },
          h('div', { html: medaille(b, 76) }),
          h('div', { class: 'texte-badge' },
            h('strong', {}, b.nom), h('span', { class: 'niveau-badge', style: b.niveau >= 0 ? `color:${NIVEAUX[b.niveau].couleur}` : '' }, b.niveau >= 0 ? NIVEAUX[b.niveau].nom : 'Pas encore'),
            h('span', { class: 'doux petit' }, `${b.n} ${b.quoi}`),
            b.prochain ? h('div', { class: 'jauge-badge', role: 'progressbar', 'aria-valuenow': avance, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': `Vers ${prochainNom}` }, h('span', { style: `width:${avance}%` })) : h('span', { class: 'petit diamant-ok' }, '💎 Niveau maximum !'),
            b.prochain ? h('span', { class: 'doux petit' }, `Prochain : ${prochainNom} à ${b.prochain}`) : null),
          b.niveau >= 0 ? h('button', { type: 'button', class: ['etoile-badge', choisis.includes(b.cle) && 'actif'], 'aria-pressed': String(choisis.includes(b.cle)), 'aria-label': `Mettre ${b.nom} dans ma vitrine`, onclick: () => epingler(b.cle) }, choisis.includes(b.cle) ? '★' : '☆') : null);
      })));
  }
  await rendre();
}
