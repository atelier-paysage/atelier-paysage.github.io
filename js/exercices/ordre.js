// Remettre dans l'ordre : l'élève déplace les étapes avec les flèches (facile au doigt sur un téléphone).
// Un point par étape à la bonne place.
import { h, vider } from '../dom.js';
import { melanger } from './outils.js';

export function creer(zone, donnees) {
  const attendu = donnees.elements;
  let ordre = melanger(attendu.map((x, i) => i), true);
  let verrouille = false;
  const liste = h('ol', { class: 'ex-ordre' });

  const deplacer = (pos, sens) => {
    const cible = pos + sens;
    if (verrouille || cible < 0 || cible >= ordre.length) return;
    [ordre[pos], ordre[cible]] = [ordre[cible], ordre[pos]];
    rendre(cible, sens);
  };
  const rendre = (focus = null, sens = 0) => {
    vider(liste, ordre.map((i, pos) => h('li', { class: 'etape', 'data-i': i },
      h('span', { class: 'numero' }, pos + 1),
      h('span', { class: 'texte' }, attendu[i]),
      h('span', { class: 'fleches' },
        h('button', { type: 'button', class: 'fleche', 'aria-label': 'Monter', disabled: verrouille || pos === 0, onclick: () => deplacer(pos, -1) }, '▲'),
        h('button', { type: 'button', class: 'fleche', 'aria-label': 'Descendre', disabled: verrouille || pos === ordre.length - 1, onclick: () => deplacer(pos, 1) }, '▼')))));
    if (focus != null) {
      const ligne = liste.children[focus];
      ligne.classList.add('bouge');
      (ligne.querySelector(sens < 0 ? '[aria-label=Monter]' : '[aria-label=Descendre]:not([disabled])') ?? ligne.querySelector('button:not([disabled])'))?.focus();
    }
  };
  rendre();
  vider(zone, liste);

  return {
    verifier(afficher = true) {
      verrouille = true; rendre();
      const details = ordre.map((i, pos) => ({ question: `Place ${pos + 1}`, attendu: attendu[pos], donne: attendu[i], juste: i === pos }));
      if (afficher) [...liste.children].forEach((li, pos) => li.classList.add(details[pos].juste ? 'juste' : 'faux'));
      return { score: details.filter(x => x.juste).length, max: attendu.length, details };
    },
  };
}
