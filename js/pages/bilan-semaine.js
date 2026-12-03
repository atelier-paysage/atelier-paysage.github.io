// Mon bilan de la semaine (idée M7, 30/11/2026, inspirée de mapse.fr) : humeur, motivation, énergie, mes forces de la
// semaine et un objectif pour la suivante. Compétences psychosociales. PRIVÉ : gardé seulement dans ce navigateur
// (clé site.bilans), jamais envoyé (ni au professeur ni en ligne) — l'envoi au professeur est une question ouverte.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { semaineDe, bilanFait, noterBilanFait, FEUILLES_BILAN } from '../bilan.js';

const CLE = 'site.bilans';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) ?? {}; } catch { return {}; } };
const ecrire = v => { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch { /* rien */ } };
// « 2026-11-30 » → date locale (pas en heure universelle, sinon on recule d'un jour).
const dateLocale = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j); };
const ECHELLES = [['humeur', 'Mon humeur', ['😞', '😕', '😐', '🙂', '😄']], ['motivation', 'Ma motivation', ['🪫', '😴', '😐', '💪', '🚀']], ['energie', 'Mon énergie', ['🥱', '😮‍💨', '😐', '⚡', '🔥']]];
const FORCES = ['J’ai été à l’heure', 'J’ai aidé quelqu’un', 'Mon matériel était prêt', 'J’ai porté mes EPI', 'J’ai fini mon travail', 'J’ai posé une question', 'J’ai travaillé en équipe', 'J’ai rangé le chantier'];

export async function afficher(main) {
  const code = D.codeConnecte();
  const tous = lire();
  const miens = tous[code] ?? {};
  const semaine = semaineDe(new Date());
  const b = { humeur: null, motivation: null, energie: null, forces: [], objectif: '', ...(miens[semaine] ?? {}) };
  const message = h('p', { role: 'status', 'aria-live': 'polite' });
  const echelle = ([cle, titre, emojis]) => h('fieldset', { class: 'echelle-bilan' }, h('legend', {}, titre),
    emojis.map((e, i) => h('button', { type: 'button', class: 'choix-emoji', 'aria-pressed': String(b[cle] === i + 1), 'aria-label': `${titre} : ${i + 1} sur 5`,
      onclick: ev => { b[cle] = i + 1; ev.currentTarget.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === ev.currentTarget))); } }, e)));
  const forces = h('fieldset', { class: 'forces-bilan' }, h('legend', {}, 'Mes forces cette semaine'),
    FORCES.map(f => h('label', { class: 'case-force' }, h('input', { type: 'checkbox', checked: b.forces.includes(f), onchange: e => { b.forces = e.target.checked ? [...b.forces, f] : b.forces.filter(x => x !== f); } }), ' ', f)));
  const objectif = h('textarea', { rows: 2, maxlength: 200, placeholder: 'Par exemple : finir l’exercice sur la taille', oninput: e => { b.objectif = e.target.value; } }, b.objectif);
  const enregistrer = () => {
    if (!b.humeur || !b.motivation || !b.energie) { message.className = 'erreur'; message.textContent = 'Choisis d’abord ton humeur, ta motivation et ton énergie.'; return; }
    const t = lire(); t[code] = { ...(t[code] ?? {}), [semaine]: { ...b, le: new Date().toISOString() } }; ecrire(t);
    const gagne = noterBilanFait(code, semaine);   // seulement « fait » : le contenu ne quitte pas l'appareil
    message.className = 'succes';
    message.textContent = gagne ? `✅ C’est noté, bravo ! Tu gagnes ${FEUILLES_BILAN} 🍃. Ce que tu as écrit reste sur cet appareil : c’est à toi.`
      : '✅ C’est noté. Ce que tu as écrit reste sur cet appareil : c’est à toi.';
  };
  const passes = Object.entries(miens).filter(([s]) => s !== semaine).sort(([a], [z]) => z.localeCompare(a)).slice(0, 6);
  vider(main,
    h('a', { class: 'retour', href: '#/outils' }, '← La boîte à outils'),
    h('h1', {}, '🪞 Mon bilan de la semaine'),
    h('p', { class: 'doux' }, `Semaine du ${dateLocale(semaine).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}. Ce bilan est privé : il reste sur cet appareil.`),
    bilanFait(code, semaine) ? h('p', { class: 'succes' }, `🍃 Bilan de cette semaine déjà fait : tes ${FEUILLES_BILAN} feuilles sont gagnées. Tu peux encore le modifier.`)
      : h('p', { class: 'carte petit' }, `🍃 Fais ton bilan et gagne ${FEUILLES_BILAN} feuilles pour ta forêt (une fois par semaine).`),
    h('section', { class: 'carte' }, ECHELLES.map(echelle), forces,
      h('label', { class: 'objectif-bilan' }, h('strong', {}, 'Mon objectif pour la semaine prochaine'), objectif),
      h('button', { type: 'button', class: 'bouton principal', onclick: enregistrer }, 'Enregistrer mon bilan'), message),
    passes.length ? h('section', {}, h('h2', {}, 'Mes semaines d’avant'), passes.map(([s, x]) => h('div', { class: 'carte petit' },
      h('strong', {}, dateLocale(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })), ' · ',
      ECHELLES.map(([cle, , em]) => (x[cle] ? em[x[cle] - 1] : '–')).join(' '),
      x.objectif ? h('p', {}, '🎯 ', x.objectif) : null))) : null);
}
