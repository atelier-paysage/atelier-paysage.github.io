// Idée 228 (15/12/2026) : au secrétariat, « Ma recherche de stage » — le tableau de suivi des recherches d'Anthony
// (cours « Tableau de suivi des recherches élève », dossier Documents_du_prof/PFMP), à remplir par l'élève.
// 3 lignes au départ ; dès que toutes les lignes sont commencées, une ligne vide s'ajoute.
// Enregistrement : un brouillon dans ce navigateur à chaque frappe, et une action « recherche-stage » (tout le tableau)
// quand l'élève quitte une case : elle suit l'élève sur un autre ordinateur (son espace) et arrive dans l'Atelier.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

export const COLONNES = [
  { cle: 'entreprise', titre: 'Entreprise à contacter', type: 'text', groupe: 'avant', exemple: 'Nom de l\'entreprise' },
  { cle: 'telephone', titre: 'Numéros de téléphone', type: 'tel', groupe: 'avant', exemple: '04 74 …' },
  { cle: 'adresse', titre: 'Adresse de l\'entreprise', type: 'zone', groupe: 'avant', exemple: 'Rue, ville' },
  { cle: 'contacte_le', titre: 'Entreprise contactée le :', type: 'date', groupe: 'apres' },
  { cle: 'demarches', titre: 'Démarches suivantes :', type: 'zone', groupe: 'apres', exemple: 'Rappeler, envoyer mon CV…' },
  { cle: 'rdv_le', titre: 'Rendez-vous le :', type: 'date', groupe: 'apres' },
  { cle: 'refus', titre: 'Raison du refus', type: 'zone', groupe: 'refus', exemple: 'S\'il y a un refus' },
];
export const LIGNES_DEPART = 3;
const MAX_LIGNES = 40;
const MAX_TEXTE = 300;

const vide = () => Object.fromEntries(COLONNES.map(c => [c.cle, '']));
export const commencee = l => COLONNES.some(c => String(l?.[c.cle] ?? '').trim());

// Toujours au moins 3 lignes, et une ligne vide à la fin quand toutes les autres sont commencées.
export function completer(lignes) {
  const l = (Array.isArray(lignes) ? lignes : []).slice(0, MAX_LIGNES).map(x => ({ ...vide(), ...Object.fromEntries(COLONNES.map(c => [c.cle, String(x?.[c.cle] ?? '').slice(0, MAX_TEXTE)])) }));
  while (l.length < LIGNES_DEPART) l.push(vide());
  if (l.every(commencee) && l.length < MAX_LIGNES) l.push(vide());
  return l;
}
// Ce qui est enregistré : les lignes commencées seulement.
export const aGarder = lignes => lignes.filter(commencee);

const cleBrouillon = code => `site.rechercheStage.${code}`;
function lireBrouillon(code) { try { return JSON.parse(localStorage.getItem(cleBrouillon(code))); } catch { return null; } }
function ecrireBrouillon(code, v) { try { localStorage.setItem(cleBrouillon(code), JSON.stringify(v)); } catch { /* rien */ } }

// Le dernier tableau enregistré : le plus récent entre le brouillon et l'action (qui vient peut-être d'un autre appareil).
function dernierTableau(code) {
  const action = D.actionsDe(code).filter(a => a.type === 'recherche-stage').at(-1);
  const brouillon = lireBrouillon(code);
  if (brouillon && (!action || brouillon.date > action.date)) return brouillon.lignes;
  return action?.lignes ?? [];
}

export async function afficher(main) {
  const code = D.codeConnecte();
  let lignes = completer(dernierTableau(code));
  let dernierEnvoi = JSON.stringify(aGarder(lignes));
  const etat = h('p', { class: 'etat-recherche petit doux', role: 'status' });

  const enregistrer = () => {
    const garder = aGarder(lignes);
    const texte = JSON.stringify(garder);
    if (texte === dernierEnvoi) { if (etat.textContent === 'Enregistrement…') etat.textContent = '✓ Enregistré.'; return; }
    const a = D.noterAction({ type: 'recherche-stage', lignes: garder });
    if (a?.bloquee) { etat.textContent = 'Le professeur regarde : rien n\'est enregistré.'; return; }
    dernierEnvoi = texte;
    ecrireBrouillon(code, { date: a?.date ?? new Date().toISOString(), lignes: garder });
    etat.textContent = `✓ Enregistré à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`;
  };

  // Après une case quittée, on attend un peu (l'élève remplit souvent plusieurs cases d'affilée) : une seule action.
  let minuteur = null;
  const bientot = () => { clearTimeout(minuteur); minuteur = setTimeout(enregistrer, 8000); etat.textContent = 'Enregistrement…'; };
  const maintenant = () => { clearTimeout(minuteur); enregistrer(); };
  const corps = h('tbody');
  const construireLigne = i => {
    const ligne = lignes[i];
    return h('tr', { class: i % 2 ? 'ligne-paire' : null },
      COLONNES.map(c => {
        const attributs = { 'aria-label': `${c.titre.replace(/ :$/, '')}, ligne ${i + 1}`, maxlength: MAX_TEXTE, placeholder: c.exemple ?? '' };
        const champ = c.type === 'zone'
          ? h('textarea', { ...attributs, rows: 2 }, ligne[c.cle])
          : h('input', { ...attributs, type: c.type, value: ligne[c.cle], ...(c.type === 'tel' ? { inputmode: 'tel', autocomplete: 'off' } : {}) });
        champ.addEventListener('input', () => {
          ligne[c.cle] = champ.value.slice(0, MAX_TEXTE);
          ecrireBrouillon(code, { date: new Date().toISOString(), lignes: aGarder(lignes) });
          // Toutes les lignes commencées : une ligne vide de plus, ajoutée sans redessiner (le curseur reste en place).
          if (lignes.every(commencee) && lignes.length < MAX_LIGNES) { lignes.push(vide()); corps.append(construireLigne(lignes.length - 1)); }
        });
        champ.addEventListener('change', bientot);
        return h('td', { class: `col-${c.groupe}`, 'data-titre': c.titre.replace(/ :$/, '') }, champ);
      }));
  };
  vider(corps, lignes.map((_, i) => construireLigne(i)));

  vider(main,
    h('a', { class: 'retour', href: '#/batiment/admin' }, '← Retour au secrétariat'),
    h('h1', {}, '🔎 Ma recherche de stage'),
    h('div', { class: 'carte consigne-recherche' },
      h('p', {}, 'Pour t\'organiser dans tes recherches de stage, remplis ce tableau à chaque étape et à chaque démarche.'),
      h('p', { class: 'doux petit' }, 'Ton professeur le vérifiera régulièrement. Une nouvelle ligne apparaît dès que les autres sont commencées. Tout est enregistré tout seul.')),
    h('div', { class: 'tableau-recherche-cadre' },
      h('table', { class: 'tableau-recherche' },
        h('thead', {}, h('tr', {}, COLONNES.map(c => h('th', { scope: 'col', class: `col-${c.groupe}` }, c.titre)))),
        corps)),
    etat);
  window.addEventListener('hashchange', maintenant, { once: true });
  window.addEventListener('pagehide', maintenant, { once: true });
}
