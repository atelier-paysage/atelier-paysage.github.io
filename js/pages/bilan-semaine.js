// Mon bilan de la semaine (idée M7, 30/11/2026, inspirée de mapse.fr) : humeur, motivation, énergie, mes forces de la
// semaine et un objectif pour la suivante. Compétences psychosociales. Le contenu est gardé seulement dans ce navigateur
// (clé site.bilans). Idée 327 : dix choix dessinés par question, plus de forces, et le professeur prévenu quand
// l'humeur ou la motivation est souvent difficile (voir bilan.js). L'élève le lit avant de répondre.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { semaineDe, bilanFait, noterBilanFait, pointsDifficiles, FEUILLES_BILAN } from '../bilan.js';
import { ECHELLES, FORCES, choixDe, versCle } from '../icones-bilan.js';

const CLE = 'site.bilans';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) ?? {}; } catch { return {}; } };
const ecrire = v => { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch { /* rien */ } };
// « 2026-11-30 » → date locale (pas en heure universelle, sinon on recule d'un jour).
const dateLocale = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j); };
const jourMois = s => dateLocale(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

export async function afficher(main) {
  const code = D.codeConnecte();
  const miens = lire()[code] ?? {};
  const semaine = semaineDe(new Date());
  const b = { humeur: null, motivation: null, energie: null, forces: [], objectif: '', ...(miens[semaine] ?? {}) };
  for (const e of ECHELLES) b[e.cle] = versCle(e.cle, b[e.cle]);   // bilans d'avant l'idée 327 : un numéro de 1 à 5
  const message = h('div', { role: 'status', 'aria-live': 'polite' });

  const echelle = ({ cle, titre, aide, choix }) => h('fieldset', { class: 'echelle-bilan' }, h('legend', {}, titre), h('p', { class: 'doux petit' }, aide),
    h('div', { class: 'choix-bilan' }, choix.map(c => h('button', { type: 'button', class: 'tuile-bilan', 'aria-pressed': String(b[cle] === c.cle),
      onclick: ev => { b[cle] = c.cle; ev.currentTarget.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === ev.currentTarget))); } },
    h('span', { class: 'dessin-bilan', html: c.dessin }), h('span', {}, c.nom)))));

  const forces = h('fieldset', { class: 'forces-bilan' }, h('legend', {}, 'Mes forces cette semaine'), h('p', { class: 'doux petit' }, 'Coche tout ce que tu as réussi.'),
    h('div', { class: 'familles-forces' }, FORCES.map(([famille, liste]) => h('div', { class: 'famille-forces' }, h('h3', {}, famille),
      liste.map(f => h('label', { class: 'case-force' }, h('input', { type: 'checkbox', checked: b.forces.includes(f),
        onchange: e => { b.forces = e.target.checked ? [...b.forces, f] : b.forces.filter(x => x !== f); } }), h('span', {}, f)))))));

  const objectif = h('textarea', { rows: 2, maxlength: 200, placeholder: 'Par exemple : finir l’exercice sur la taille', oninput: e => { b.objectif = e.target.value; } }, b.objectif);

  const enregistrer = () => {
    if (!b.humeur || !b.motivation || !b.energie) { vider(message, h('p', { class: 'erreur' }, 'Choisis d’abord ton humeur, ta motivation et ton énergie.')); return; }
    const t = lire(); t[code] = { ...(t[code] ?? {}), [semaine]: { ...b, le: new Date().toISOString() } }; ecrire(t);
    const difficile = pointsDifficiles(b);
    const gagne = noterBilanFait(code, semaine, difficile);
    vider(message, h('p', { class: 'succes' }, gagne ? `✅ C’est noté, bravo ! Tu gagnes ${FEUILLES_BILAN} 🍃.` : '✅ C’est noté.'),
      difficile.length ? h('p', { class: 'mot-bilan' }, 'Une semaine difficile, ça arrive. Si tu en as envie, parles-en à un adulte du lycée.') : null);
  };

  const passes = Object.entries(miens).filter(([s]) => s !== semaine).sort(([a], [z]) => z.localeCompare(a)).slice(0, 6);
  vider(main,
    h('a', { class: 'retour', href: '#/outils' }, '← La boîte à outils'),
    h('h1', {}, '🪞 Mon bilan de la semaine'),
    h('p', { class: 'doux' }, `Semaine du ${jourMois(semaine)}`),
    h('div', { class: 'carte petit info-bilan' },
      h('p', {}, h('strong', {}, 'Qui voit mon bilan ?')),
      h('p', {}, 'Tes réponses et ton objectif restent sur cet appareil. Le site signale seulement si ton humeur ou ta motivation est difficile. Si cela revient souvent, ton professeur est prévenu, pour pouvoir t’aider.')),
    bilanFait(code, semaine) ? h('p', { class: 'succes' }, `🍃 Bilan de cette semaine déjà fait : tes ${FEUILLES_BILAN} feuilles sont gagnées. Tu peux encore le modifier.`)
      : h('p', { class: 'carte petit' }, `🍃 Fais ton bilan et gagne ${FEUILLES_BILAN} feuilles pour ta forêt (une fois par semaine).`),
    h('section', { class: 'carte' }, ECHELLES.map(echelle), forces,
      h('label', { class: 'objectif-bilan' }, h('strong', {}, 'Mon objectif pour la semaine prochaine'), objectif),
      h('button', { type: 'button', class: 'bouton principal', onclick: enregistrer }, 'Enregistrer mon bilan'), message),
    passes.length ? h('section', {}, h('h2', {}, 'Mes semaines d’avant'), passes.map(([s, x]) => h('div', { class: 'carte petit semaine-bilan' },
      h('strong', {}, jourMois(s)),
      ECHELLES.map(e => choixDe(e.cle, x[e.cle])).filter(Boolean).map(c => h('span', { class: 'souvenir-bilan' }, h('span', { class: 'dessin-bilan', html: c.dessin }), h('span', {}, c.nom))),
      x.objectif ? h('p', {}, '🎯 ', x.objectif) : null))) : null);
}
