// Le panneau « 📖 Aides à la lecture » (à côté de 🧘 🌙 Aa) : de grandes tuiles avec un aperçu, un seul clic par réglage.
//   - Couleurs (un seul choix) : aucune, syllabes en 2 couleurs, en 3 couleurs, un mot sur deux, les sons (ou, on, an, ch…) ;
//   - à ajouter : arcs sous les syllabes, lettres muettes en gris, b d p q en couleur ;
//   - une ligne sur deux surlignée, couleur au choix (5 couleurs très claires).
// Réglages gardés avec les autres réglages d'affichage de l'élève (js/affichage.js).
import { lireAffichage, changerAffichage } from '../affichage.js';
import { syllabes, sons, muettes, morceaux, estMot } from './syllabes.js';

export const COULEURS_LECTURE = [
  ['non', 'Sans couleur'], ['syl2', 'Syllabes en 2&nbsp;couleurs'], ['syl3', 'Syllabes en 3&nbsp;couleurs'], ['mots', 'Un mot sur deux'], ['sons', 'Les sons'],
];
export const SURLIGNAGES = [['non', 'Aucune', 'transparent'], ['vert', 'Vert', '#dff3d2'], ['jaune', 'Jaune', '#fbf3bd'], ['bleu', 'Bleu', '#d9ebfb'], ['rose', 'Rose', '#fadfe9'], ['lavande', 'Lavande', '#e8e0f8']];
const EXEMPLE = 'Le jardinier plante un arbuste.';

// Un petit aperçu en HTML (les mêmes étiquettes que dans les cours), pour dessiner les tuiles.
function apercu(texte) {
  let s = 0, w = 0;
  return morceaux(texte).map(m => {
    if (!estMot(m)) return m;
    const { famille, groupe } = sons(m), mu = muettes(m);
    let pos = 0;
    const sy = syllabes(m).map(syl => {
      const lettres = [...syl].map((c, i) => {
        const k = pos + i, cl = [mu[k] ? 'lc-muette' : '', famille[k] ? `lc-son lc-son-${famille[k]}` : '', 'bdpq'.includes(c) ? `lc-${c}` : ''].filter(Boolean).join(' ');
        return cl ? `<span class="${cl}" data-g="${groupe[k]}">${c}</span>` : c;
      }).join('');
      pos += syl.length;
      const r = `<span class="lc-syl lc-s2-${s % 2} lc-s3-${s % 3}">${lettres}</span>`; s++;
      return r;
    }).join('');
    return `<span class="lc-mot lc-m${w++ % 2}">${sy}</span>`;
  }).join('');
}

export function installerLecture(boite) {
  const bouton = document.createElement('button');
  bouton.type = 'button'; bouton.className = 'bouton-affichage lecture';
  bouton.title = 'Aides à la lecture (couleurs, syllabes, lignes)'; bouton.setAttribute('aria-label', bouton.title);
  bouton.textContent = '📖';
  const panneau = document.createElement('div');
  panneau.className = 'panneau-lecture'; panneau.hidden = true;
  panneau.innerHTML = `<div class="entete-lecture"><strong>📖 Aides à la lecture</strong><button type="button" class="fermer-lecture" aria-label="Fermer">✕</button></div>
    <p class="titre-groupe">🎨 Couleurs</p>
    <div class="tuiles-lecture" role="radiogroup" aria-label="Couleurs du texte">
      ${COULEURS_LECTURE.map(([k, nom]) => `<button type="button" role="radio" class="tuile-lecture apercu-${k}" data-lc="${k}"><span class="apercu">${k === 'non' ? EXEMPLE : apercu(EXEMPLE)}</span><span class="nom-tuile sans-lignes">${nom}</span></button>`).join('')}
    </div>
    <p class="titre-groupe">➕ En plus</p>
    <div class="tuiles-lecture">
      <button type="button" class="tuile-lecture apercu-arcs" data-bascule="arcs" aria-pressed="false"><span class="apercu">${apercu('jardinier')}</span><span class="nom-tuile sans-lignes">Souligner les syllabes</span></button>
      <button type="button" class="tuile-lecture apercu-muettes" data-bascule="muettes" aria-pressed="false"><span class="apercu">${apercu('les arbres')}</span><span class="nom-tuile sans-lignes">Lettres muettes en gris</span></button>
      <button type="button" class="tuile-lecture apercu-bdpq" data-bascule="bdpq" aria-pressed="false"><span class="apercu">${apercu('bdpq')}</span><span class="nom-tuile sans-lignes">b&nbsp;d&nbsp;p&nbsp;q en couleur</span></button>
      <button type="button" class="tuile-lecture" data-bascule="gras" aria-pressed="false"><span class="apercu" style="font-weight:800">Texte</span><span class="nom-tuile sans-lignes">Texte en gras</span></button>
    </div>
    <p class="titre-groupe">🖍 Une ligne sur deux surlignée</p>
    <div class="pastilles-lignes" role="radiogroup" aria-label="Couleur des lignes surlignées">
      ${SURLIGNAGES.map(([k, nom, c]) => `<button type="button" role="radio" class="pastille-ligne" data-lignes="${k}" title="${nom}" aria-label="${nom}" style="--c:${c}">${k === 'non' ? '∅' : ''}</button>`).join('')}
    </div>
    <div class="legende-sons" hidden><p class="titre-groupe">Les couleurs des sons</p>${apercu('ou on an in oi au ai eu ch gn ph qu')}</div>
    <p class="doux petit">Une aide : sur quelques mots rares, le découpage peut se tromper.</p>
    <button type="button" class="lecture-defaut lien">Tout enlever</button>`;

  const maj = () => {
    const p = lireAffichage();
    const aide = p.lc !== 'non' || p.arcs || p.muettes || p.bdpq || p.lignes !== 'non';
    bouton.classList.toggle('actif', aide); bouton.setAttribute('aria-pressed', String(aide));
    panneau.querySelectorAll('[data-lc]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lc === p.lc)));
    panneau.querySelectorAll('[data-bascule]').forEach(b => b.setAttribute('aria-pressed', String(!!p[b.dataset.bascule])));
    panneau.querySelectorAll('[data-lignes]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lignes === p.lignes)));
    panneau.querySelector('.legende-sons').hidden = p.lc !== 'sons';
  };
  bouton.addEventListener('click', e => { e.stopPropagation(); panneau.hidden = !panneau.hidden; document.querySelector('.panneau-affichage')?.setAttribute('hidden', ''); });
  panneau.addEventListener('click', e => {
    e.stopPropagation();
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.lc) changerAffichage({ lc: t.dataset.lc });
    else if (t.dataset.bascule) changerAffichage({ [t.dataset.bascule]: !lireAffichage()[t.dataset.bascule] });
    else if (t.dataset.lignes) changerAffichage({ lignes: t.dataset.lignes });
    else if (t.classList.contains('lecture-defaut')) changerAffichage({ lc: 'non', arcs: false, muettes: false, bdpq: false, lignes: 'non', gras: false });
    else if (t.classList.contains('fermer-lecture')) panneau.hidden = true;
    maj();
  });
  document.addEventListener('click', e => { if (!panneau.hidden && !panneau.contains(e.target) && e.target !== bouton) panneau.hidden = true; });
  addEventListener('site:affichage', maj);
  boite.append(bouton);
  document.body.append(panneau);
  maj();
}
