// Vrai ou faux : une phrase, deux boutons. Après la vérification, l'explication du professeur s'affiche.
import { h, vider } from '../dom.js';

export function creer(zone, donnees) {
  const reponses = donnees.affirmations.map(() => null);
  let verrouille = false;
  const lignes = donnees.affirmations.map((a, n) => {
    const bouton = (valeur, texte) => h('button', { type: 'button', class: 'choix-vf', 'aria-pressed': 'false', onclick: e => {
      if (verrouille) return;
      reponses[n] = valeur;
      e.currentTarget.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    } }, texte);
    return h('div', { class: 'ex-vf' }, h('p', { class: 'phrase' }, a.texte), h('div', { class: 'boutons-vf' }, bouton(true, 'Vrai'), bouton(false, 'Faux')));
  });
  vider(zone, lignes);

  return {
    verifier(afficher = true) {
      verrouille = true;
      const details = donnees.affirmations.map((a, n) => ({ question: a.texte, attendu: a.vrai ? 'Vrai' : 'Faux', donne: reponses[n] == null ? '' : (reponses[n] ? 'Vrai' : 'Faux'), juste: reponses[n] === a.vrai }));
      lignes.forEach((l, n) => {
        l.querySelectorAll('button').forEach(b => { b.disabled = true; });
        if (!afficher) return;
        l.classList.add(details[n].juste ? 'juste' : 'faux');
        const a = donnees.affirmations[n];
        l.append(h('p', { class: 'explication' }, h('strong', {}, a.vrai ? 'Vrai. ' : 'Faux. '), a.explication ?? ''));
      });
      return { score: details.filter(x => x.juste).length, max: lignes.length, details };
    },
  };
}
