// Texte à trous : les mots entre étoiles (*plombage*) deviennent des trous.
// Mode « liste » (l'élève choisit le mot) ou « saisie » (il l'écrit ; accents et majuscules ne comptent pas).
import { h, vider } from '../dom.js';
import { melanger, estJuste, premiereForme } from './outils.js';

export const decouper = texte => String(texte).split(/\*([^*]+)\*/); // rangs pairs = texte, rangs impairs = réponses

export function creer(zone, donnees) {
  const morceaux = decouper(donnees.texte);
  const reponses = morceaux.filter((x, i) => i % 2);
  const choix = melanger([...new Set(reponses.map(premiereForme))]);
  const champs = [];
  const paragraphe = h('p', { class: 'ex-trous' }, morceaux.map((m, i) => {
    if (i % 2 === 0) return m;
    const etiquette = `Trou ${champs.length + 1}`;
    const champ = donnees.mode === 'saisie'
      ? h('input', { type: 'text', class: 'trou', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', size: Math.max(6, premiereForme(m).length + 1), 'aria-label': etiquette })
      : h('select', { class: 'trou', 'aria-label': etiquette }, h('option', { value: '' }, '— choisir —'), choix.map(c => h('option', { value: c }, c)));
    champs.push(champ);
    return h('span', { class: 'place-trou' }, champ);
  }));
  vider(zone, paragraphe);

  return {
    verifier(afficher = true) {
      const details = champs.map((c, i) => ({ question: `Trou ${i + 1}`, attendu: premiereForme(reponses[i]), donne: c.value.trim(), juste: estJuste(c.value, reponses[i]) }));
      champs.forEach((c, i) => {
        c.disabled = true;
        if (!afficher) return;
        c.classList.add(details[i].juste ? 'juste' : 'faux');
        if (!details[i].juste) c.after(h('span', { class: 'correction' }, details[i].attendu));
      });
      return { score: details.filter(x => x.juste).length, max: champs.length, details };
    },
  };
}
