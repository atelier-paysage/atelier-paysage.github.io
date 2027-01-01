// Le DÉCOR de l'Horti’Jardi Poursuit (idée 337, choix d'Anthony le 01/01/2027) : le plateau des QUATRE SAISONS (un coin
// du plateau par saison, avec les végétaux du village) et la guirlande de LANTERNES de l'en-tête (un morceau gagné = une
// lanterne allumée). Un signe par chapitre, en plus de la couleur : on reconnaît la case sans se fier à la couleur seule.
// Deux ambiances au bouton 🎨 : « jour » (une guinguette l'été : ciel clair, store rayé, lampions) et « nuit » (tout en bleu nuit) : css/hjp.css.
import { dessinArbre, alea, n } from '../jeu/arbres-plats.js';

export const TEINTES = ['#4f8f3f', '#c8457a', '#2f7fb0', '#c97a14', '#7a55b0', '#52646e'];   // cases, rosace, bandeaux
const LUEURS = ['#6fc35a', '#f0699a', '#4fb4ea', '#f5ab3c', '#a98bf0', '#c3d3de'];           // les mêmes, allumées
const SIGNES = [   // feuille, fleur, goutte, soleil, pousse, champignon (cadre 24 × 24)
  '<path d="M12 2C4 8 4 16 12 21C20 16 20 8 12 2z"/>',
  '<circle cx="12" cy="6" r="4"/><circle cx="18" cy="10.5" r="4"/><circle cx="15.7" cy="17.5" r="4"/><circle cx="8.3" cy="17.5" r="4"/><circle cx="6" cy="10.5" r="4"/>',
  '<path d="M12 2C16 8 19 11.5 19 15a7 7 0 0 1-14 0C5 11.5 8 8 12 2z"/>',
  '<circle cx="12" cy="12" r="5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1" stroke-width="2.4" stroke-linecap="round"/>',
  '<path d="M10.8 22V12h2.4v10z"/><path d="M12 13C6 13 3.5 9.5 3.5 4.5C8.5 4.5 12 7.5 12 13z"/><path d="M12 11C12 6 15 3 20.5 3C20.5 8 17.5 11 12 11z"/>',
  '<path d="M2.5 12.5a9.5 9 0 0 1 19 0z"/><path d="M9.6 14h4.800l1 7.500h-6.800z"/>'];
const svg24 = (c, couleur) => `<svg viewBox="0 0 24 24" fill="${couleur}" stroke="${couleur}" stroke-width="1" aria-hidden="true">${c}</svg>`;
export const signe = (k, couleur = TEINTES[k % 6]) => svg24(SIGNES[k % SIGNES.length], couleur);

// Ce qu'on voit sur une case : le signe du chapitre, l'étoile du raccourci, ou le dé de la relance.
export const dessinCase = c => c.genre === 'relance'
  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-9 12 12)"><rect x="2" y="2" width="20" height="20" rx="4.6" fill="#fff" stroke="#5b4a3a" stroke-width="1.2"/><g fill="#5b4a3a"><circle cx="7" cy="7" r="1.8"/><circle cx="17" cy="7" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/></g></g></svg>'
  : c.genre === 'raccourci' ? svg24('<path d="M12 0Q13.9 10.1 24 12Q13.9 13.9 12 24Q10.1 13.9 0 12Q10.1 10.1 12 0z" stroke="none"/>', '#e8a21f') : signe(c.chap);

export const DRAPEAU = '<svg class="hjp-drapeau" viewBox="0 0 40 50" aria-hidden="true"><path d="M6 48V3" stroke="#5b4a3a" stroke-width="4" stroke-linecap="round"/><path d="M8 4L38 13L8 24z" fill="#c8432f"/></svg>';

// Le fond du plateau (11 × 7 cases de 100) : printemps, été, automne, hiver, et l'anneau du Départ aux quatre couleurs.
export function quatreSaisons() {
  const h = alea(5), P = (e, x, y, t) => `<g transform="translate(${x} ${y}) scale(${t})">${dessinArbre(e)}</g>`;
  const coins = [
    [100, 100, '#dff0f7', '#bfdd9c', '#a9d27a', P('cerisier', 185, 272, 1.7) + P('pommier', 300, 262, 1.3) + P('tulipe', 240, 284, 1.25) + P('tulipe', 356, 282, 1.1) + P('iris', 134, 286, 1.1)],
    [600, 100, '#fdeebf', '#9fc479', '#7fb04c', '<circle cx="950" cy="145" r="24" fill="#f7c63c"/>' + P('chene', 900, 274, 1.6) + P('lavande', 825, 284, 1.3) + P('rosier', 766, 284, 1.3) + P('echinacee', 966, 286, 1.2) + P('hortensia', 712, 262, .9)],
    [100, 400, '#fbe0c4', '#d7aa77', '#c98d4a', P('erable', 180, 574, 1.5) + P('ginkgo', 264, 566, 1.25) + P('liquidambar', 338, 578, 1.1)
      + Array.from({ length: 16 }, () => `<ellipse cx="${n(110 + h() * 370)}" cy="${n(556 + h() * 32)}" rx="5" ry="3" fill="${['#d96a36', '#e8b04a', '#b8434f'][Math.floor(h() * 3)]}"/>`).join('')],
    [600, 400, '#d5e3f0', '#ffffff', '#e9f1f8', P('sapin', 905, 578, 1.65) + P('sapin', 965, 572, 1.15) + P('camelia', 782, 584, 1.3) + P('sapin', 846, 570, .95)
      + Array.from({ length: 46 }, () => `<circle cx="${n(606 + h() * 388)}" cy="${n(410 + h() * 170)}" r="${n(1.6 + h() * 2.4)}" fill="#fff"/>`).join('')]];
  return `<svg class="hjp-saisons" viewBox="0 0 1100 700" aria-hidden="true">${coins.map(([x, y, ciel, loin, sol, dedans], i) => `<clipPath id="hjp-coin${i}"><rect x="${x + 6}" y="${y + 6}" width="388" height="188" rx="16"/></clipPath><g clip-path="url(#hjp-coin${i})"><rect x="${x}" y="${y}" width="400" height="200" fill="${ciel}"/><path d="M${x} ${y + 148}Q${x + 110} ${y + 118} ${x + 220} ${y + 146}T${x + 400} ${y + 134}V${y + 200}H${x}z" fill="${loin}"/><path d="M${x} ${y + 170}Q${x + 140} ${y + 146} ${x + 400} ${y + 172}V${y + 200}H${x}z" fill="${sol}"/>${dedans}</g>`).join('')}
<circle cx="550" cy="354" r="141" fill="#cbbf9f"/><circle cx="550" cy="350" r="140" fill="#fff"/>${['#f0aec8', '#f7c63c', '#8fb8d8', '#d9793c'].map((c, i) => `<path d="M550 350V220A130 130 0 0 1 680 350z" fill="${c}" transform="rotate(${i * 90 - 90} 550 350)"/>`).join('')}<circle cx="550" cy="350" r="99" fill="#fff"/></svg>`;
}

// Les lanternes d'un chapitre : « parts » lanternes sur leur bout de fil, « gagnes » allumées ; la dernière s'allume peu à peu si « neuve ».
// Chacune est dessinée deux fois, et css/hjp.css montre la bonne : un LAMPION rond en papier (guinguette) ou une lanterne (nuit).
export function lanternes(k, gagnes, parts, neuve = false) {
  const c = LUEURS[k % 6], t = TEINTES[k % 6], fil = x => 8 + 80 * (x / 200) * (1 - x / 200);
  const lueur = (id, couleur, force) => `<radialGradient id="${id}"><stop stop-color="${couleur}" stop-opacity="${force}"/><stop offset="1" stop-color="${couleur}" stop-opacity="0"/></radialGradient>`;
  return `<svg viewBox="0 0 200 84" aria-hidden="true">${lueur(`hjp-lueur${k}`, c, .85)}${lueur('hjp-soleil', '#ffc93c', .95)}<path class="hjp-corde" d="M0 8Q100 48 200 8" fill="none" stroke-width="2.5"/><g class="hjp-le-jour" fill="#ffd34d" stroke="#c98a1a">${[20, 74, 126, 180].map(x => `<circle cx="${x}" cy="${n(fil(x) + 5)}" r="3.6"/>`).join('')}</g>${Array.from({ length: parts }, (_, i) => {
    const x = 100 + (i - (parts - 1) / 2) * 52, y = x === 100 ? 55 : 48, on = gagnes > i, nouvelle = neuve && i === gagnes - 1;
    const lampion = on => `<path d="M${x} ${n(fil(x))}V${y - 11}" stroke="#8a6240" stroke-width="2"/><ellipse cx="${x}" cy="${y + 6}" rx="18" ry="16" fill="${on ? c : '#fffaf0'}" stroke="${on ? t : '#b9a27e'}" stroke-width="2"/><path d="M${x - 9} ${y - 7}Q${x - 14} ${y + 6} ${x - 9} ${y + 19}M${x} ${y - 9}V${y + 21}M${x + 9} ${y - 7}Q${x + 14} ${y + 6} ${x + 9} ${y + 19}" fill="none" stroke="${on ? t : '#dccdb0'}" stroke-width="1.5"/>${on ? `<ellipse cx="${x}" cy="${y + 6}" rx="8" ry="9" fill="#fff6c9" opacity=".85"/>` : ''}<path d="M${x - 7} ${y - 11}h14v4h-14zM${x - 6} ${y + 20}h12v3.5h-12z" fill="#8a6240"/>`;
    const lanterne = on => `<path d="M${x} ${y - 24}V${y - 12}" stroke="#e6c27c" stroke-width="2"/><rect x="${x - 11}" y="${y - 13}" width="22" height="5" rx="2" fill="#e6c27c"/><path d="M${x - 14} ${y - 8}H${x + 14}L${x + 10} ${y + 20}H${x - 10}z" fill="${on ? c : '#1b2750'}" stroke="${on ? '#fff3cf' : '#9aa8d4'}" stroke-width="2"/>${on ? `<ellipse cx="${x}" cy="${y + 6}" rx="4" ry="8" fill="#fffbe6"/>` : ''}`;
    const halo = (id, on) => (on ? `<circle class="hjp-halo" cx="${x}" cy="${y + 6}" r="${id === 'hjp-soleil' ? 33 : 38}" fill="url(#${id})"/>` : '');
    const allumer = dessin => (nouvelle ? `${dessin(false)}<g class="hjp-allume">${dessin(true)}</g>` : dessin(on));
    return `<g class="hjp-lanterne${on ? ' allumee' : ''}${nouvelle ? ' neuve' : ''}"><g class="hjp-le-jour">${allumer(on => halo('hjp-soleil', on) + lampion(on))}</g><g class="hjp-la-nuit">${allumer(on => halo(`hjp-lueur${k}`, on) + lanterne(on))}</g></g>`;
  }).join('')}</svg>`;
}
// Le signe du chapitre sous ses lanternes : foncé le jour, lumineux la nuit.
export const signeFil = k => `<span class="hjp-le-jour">${signe(k)}</span><span class="hjp-la-nuit">${signe(k, LUEURS[k % 6])}</span>`;
