// La barre de son (demande d'Anthony, 01/01/2027) : des brins d'herbe de plus en plus hauts, qui verdissent jusqu'au volume choisi.
// Par-dessus, un vrai curseur du navigateur (invisible) : souris, doigt, clavier et lecteur d'écran marchent comme d'habitude.
const BRINS = 21, LARGEUR = 210, HAUT = 46;
const hauteur = i => 9 + (HAUT - 13) * (i / (BRINS - 1)) ** 1.25 + [0, 2.5, -1.5][i % 3];
function brin(i) {
  const x = 5 + i * (LARGEUR - 10) / (BRINS - 1), h = hauteur(i), penche = [-2.5, 2, 3.5, -1.5][i % 4], f = v => v.toFixed(1);
  const feuille = (dx, part, l) => `M${f(x - l)} ${HAUT}Q${f(x - l + dx * .2)} ${f(HAUT - h * part * .6)} ${f(x + dx)} ${f(HAUT - h * part)}Q${f(x + l + dx * .5)} ${f(HAUT - h * part * .5)} ${f(x + l)} ${HAUT}z`;
  return `<path class="brin" d="${feuille(penche, 1, 3.2)}${feuille(-penche * 1.7, .58, 2.4)}"/>`;
}
const HAUT_PARLEUR = (fort) => `<svg class="haut-parleur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.600L12.500 5.500v13L7.600 14.500H4z" fill="currentColor"/><path d="${fort ? 'M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11' : 'M15.500 10.200a2.600 2.600 0 0 1 0 3.600'}" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>`;

// → { el, valeur(v) } ; quandBouge(v) pendant le geste, quandLache(v) à la fin.
export function barreSon({ depart, quandBouge, quandLache }) {
  const el = document.createElement('div');
  el.className = 'barre-son';
  el.innerHTML = `<div class="barre-titre"><span>Volume</span><output class="barre-pourcent"></output></div>
    <div class="barre-ligne">${HAUT_PARLEUR(false)}<div class="barre-herbe">
      <svg class="herbe" viewBox="0 0 ${LARGEUR} ${HAUT}" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: BRINS }, (_, i) => brin(i)).join('')}</svg>
      <span class="terre"></span>
      <svg class="poignee" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12.500" fill="#fffdf6" stroke="#3f6b35" stroke-width="2.500"/><path d="M8 19.500C7 11.500 12 7.500 20 8c.5 8-3.500 13-11 11.500z" fill="#5d9a45"/><path d="M8 20.500Q12 14.500 17 11" fill="none" stroke="#2e4a1e" stroke-width="1.400" stroke-linecap="round"/></svg>
      <input type="range" class="son-volume" min="0" max="1" step="0.05" aria-label="Volume du son">
    </div>${HAUT_PARLEUR(true)}</div>`;
  const curseur = el.querySelector('input'), brins = [...el.querySelectorAll('.brin')], pourcent = el.querySelector('output');
  const montrer = () => {
    const v = Number(curseur.value), texte = v ? `${Math.round(v * 100)} %` : 'coupé';
    el.style.setProperty('--v', v); pourcent.textContent = texte; curseur.setAttribute('aria-valuetext', texte);
    brins.forEach((b, i) => b.classList.toggle('pousse-son', v > 0 && i / (BRINS - 1) <= v + .001));
  };
  curseur.value = depart; montrer();
  curseur.addEventListener('input', () => { montrer(); quandBouge(Number(curseur.value)); });
  curseur.addEventListener('change', () => quandLache?.(Number(curseur.value)));
  // La molette de la souris sur la barre : monte ou baisse le volume (demande d'Anthony, 26/11).
  curseur.addEventListener('wheel', e => {
    e.preventDefault(); e.stopPropagation();
    curseur.value = Math.min(1, Math.max(0, Number(curseur.value) + (e.deltaY < 0 ? 0.05 : -0.05))).toFixed(2);
    curseur.dispatchEvent(new Event('input'));
  }, { passive: false });
  return el;
}
