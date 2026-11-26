// Nommer des images (comme dans les évaluations d'Anthony : « Nommez les outils… », « Nommez le port de ces végétaux ») :
// chaque image a sa case. Mode « saisie » (l'élève écrit le nom) ou « liste » (il le choisit, version adaptée).
// Format : donnees: { mode: "saisie" | "liste", images: [{ image: "contenu/images/…", reponse: "Sécateur" }, …] }
// Une réponse peut avoir plusieurs formes : « Couteau désherbeur ou gouge », « Ortie Urtica dioica » (nom latin),
// « A|B ». Accents et majuscules ne comptent pas ; le début du nom suffit (« ortie », « gouge »).
import { h, vider } from '../dom.js';
import { melanger, normaliser } from './outils.js';

// Les formes acceptées d'une réponse : la réponse entière et chacune de ses parties (« … ou … », « / », « | »).
const formes = reponse => [reponse, ...String(reponse).split(/\s+ou\s+|\s*[/|]\s*/i)].map(normaliser).filter(Boolean);
export function estJusteImage(donne, reponse) {
  const d = normaliser(donne);
  if (d.length < 2) return false;
  return formes(reponse).some(f => f === d || (d.length >= 4 && (f.startsWith(`${d} `) || f.startsWith(d) && f.length - d.length <= 1)));
}

export function creer(zone, donnees) {
  const items = donnees.images ?? [];
  const noms = melanger([...new Set(items.map(x => x.reponse))]);
  const champs = items.map((x, n) => donnees.mode === 'liste'
    ? h('select', { 'aria-label': `Nom de l'image ${n + 1}` }, h('option', { value: '' }, '— choisir —'), noms.map(m => h('option', { value: m }, m)))
    : h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `Nom de l'image ${n + 1}` }));
  const cases = items.map((x, n) => h('figure', { class: 'case-image' },
    h('img', { src: x.image, alt: `Image ${n + 1}`, loading: 'lazy' }),
    h('figcaption', {}, champs[n])));
  vider(zone, h('div', { class: 'ex-images' }, cases));

  return {
    verifier(afficher = true) {
      const details = items.map((x, n) => {
        const donne = champs[n].value.trim();
        const juste = donnees.mode === 'liste' ? donne === x.reponse : estJusteImage(donne, x.reponse);
        champs[n].disabled = true;
        if (afficher) {
          cases[n].classList.add(juste ? 'juste' : 'faux');
          if (!juste) cases[n].querySelector('figcaption').append(h('span', { class: 'correction' }, x.reponse));
        }
        return { question: `Image ${n + 1}`, attendu: x.reponse, donne, juste };
      });
      return { score: details.filter(d => d.juste).length, max: items.length, details };
    },
  };
}
