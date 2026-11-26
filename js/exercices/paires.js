// Relier par paires (comme « Paires » de LearningApps) : on touche un élément à gauche, puis son partenaire à droite.
import { h, vider } from '../dom.js';
import { melanger, COULEURS } from './outils.js';

export function creer(zone, donnees) {
  const paires = donnees.paires;
  const droite = melanger(paires.map((p, i) => i));   // ordre d'affichage à droite (index d'origine)
  const lien = new Map();                              // index gauche → index droite
  let choisi = null;                                   // { cote: 'g' | 'd', i }
  let verrouille = false;
  const boutonsG = [], boutonsD = [];

  const peindre = (b, n, estChoisi) => {
    b.style.setProperty('--lien', n == null ? 'transparent' : COULEURS[n % COULEURS.length]);
    b.classList.toggle('relie', n != null);
    b.classList.toggle('choisi', estChoisi);
    b.querySelector('.badge').textContent = n == null ? '' : n + 1;
  };
  const rendre = () => {
    const numeros = new Map([...lien.keys()].sort((a, b) => a - b).map((g, n) => [g, n]));
    paires.forEach((p, g) => peindre(boutonsG[g], numeros.get(g), choisi?.cote === 'g' && choisi.i === g));
    droite.forEach((d, pos) => {
      const g = [...lien.entries()].find(([, x]) => x === d)?.[0];
      peindre(boutonsD[pos], g == null ? null : numeros.get(g), choisi?.cote === 'd' && choisi.i === d);
    });
  };
  const delier = d => { for (const [k, v] of lien) if (v === d) lien.delete(k); };
  const toucher = (cote, i) => {
    if (verrouille) return;
    if (cote === 'g' && lien.has(i)) { lien.delete(i); choisi = { cote, i }; }
    else if (cote === 'd' && [...lien.values()].includes(i)) { delier(i); choisi = { cote, i }; }
    else if (choisi && choisi.cote !== cote) {
      const g = cote === 'g' ? i : choisi.i, d = cote === 'd' ? i : choisi.i;
      delier(d); lien.set(g, d); choisi = null;
    } else choisi = choisi?.cote === cote && choisi.i === i ? null : { cote, i };
    rendre();
  };
  const bouton = (texte, cote, i) => h('button', { type: 'button', class: 'carte-paire', onclick: () => toucher(cote, i) },
    h('span', { class: 'badge', 'aria-hidden': 'true' }), h('span', { class: 'texte' }, texte));

  paires.forEach((p, g) => boutonsG.push(bouton(p[0], 'g', g)));
  droite.forEach(d => boutonsD.push(bouton(paires[d][1], 'd', d)));
  vider(zone, h('div', { class: 'ex-paires' }, h('div', { class: 'colonne' }, boutonsG), h('div', { class: 'colonne' }, boutonsD)));
  rendre();

  return {
    verifier(afficher = true) {
      verrouille = true;
      const details = paires.map((p, g) => ({ question: p[0], attendu: p[1], donne: lien.has(g) ? paires[lien.get(g)][1] : '', juste: lien.get(g) === g }));
      if (afficher) details.forEach((x, g) => {
        boutonsG[g].classList.add(x.juste ? 'juste' : 'faux');
        const pos = droite.indexOf(lien.get(g));
        if (pos >= 0) boutonsD[pos].classList.add(x.juste ? 'juste' : 'faux');
      });
      return { score: details.filter(x => x.juste).length, max: paires.length, details };
    },
  };
}
