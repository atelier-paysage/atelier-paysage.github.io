// Compléter un schéma (légender) : des numéros sont posés sur l'image ; pour chaque numéro, l'élève choisit
// le bon nom dans une liste. Format :
//   donnees: { image: "contenu/images/rameau.svg", alt: "…",
//              points: [{ x: 50, y: 8, reponse: "Bourgeon terminal" }, …],   (x, y en % de l'image)
//              intrus: ["Racine"] }                                            (noms en plus, facultatif)
import { h, vider } from '../dom.js';
import { melanger } from './outils.js';

export function creer(zone, donnees) {
  const noms = melanger([...new Set([...donnees.points.map(p => p.reponse), ...(donnees.intrus ?? [])])]);
  const reperes = donnees.points.map((p, n) => h('span', { class: 'repere', style: `left:${p.x}%;top:${p.y}%`, 'aria-hidden': 'true' }, String(n + 1)));
  const listes = donnees.points.map((p, n) => h('select', { 'aria-label': `Nom du numéro ${n + 1}` },
    h('option', { value: '' }, 'Choisis…'), noms.map(m => h('option', { value: m }, m))));
  const lignes = donnees.points.map((p, n) => h('label', { class: 'ligne-schema' }, h('span', { class: 'repere petit' }, String(n + 1)), listes[n]));
  vider(zone, h('div', { class: 'ex-schema' },
    h('figure', { class: 'schema' }, h('img', { src: donnees.image, alt: donnees.alt ?? 'Schéma à compléter' }), reperes),
    h('div', { class: 'legendes' }, lignes)));

  return {
    verifier(afficher = true) {
      const details = donnees.points.map((p, n) => {
        const donne = listes[n].value, juste = donne === p.reponse;
        listes[n].disabled = true;
        if (afficher) {
          lignes[n].classList.add(juste ? 'juste' : 'faux');
          reperes[n].classList.add(juste ? 'juste' : 'faux');
          if (!juste) lignes[n].append(h('span', { class: 'correction' }, `→ ${p.reponse}`));
        }
        return { question: `Numéro ${n + 1}`, attendu: p.reponse, donne, juste };
      });
      return { score: details.filter(x => x.juste).length, max: details.length, details };
    },
  };
}
