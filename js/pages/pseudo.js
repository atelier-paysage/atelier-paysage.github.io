// « Choisis ton pseudo » (demande d'Anthony du 09/12/2026) : juste après la connexion, l'élève sélectionne un pseudo
// dans des propositions (végétal ou petite bête du jardin + un mot gentil). Ses camarades le verront dans les jeux et
// le classement, jamais son prénom. Il peut en changer ensuite (page « Ton code »). Les pseudos déjà pris sont exclus.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { propositions, pseudoDuCode, pseudos, chargerPseudos, choisirPseudo } from '../pseudo.js';

export async function afficher(main) {
  const code = D.codeConnecte();
  vider(main, h('p', { class: 'doux' }, 'Un instant…'));
  await chargerPseudos();
  const actuel = pseudoDuCode(code);
  const pris = Object.entries(pseudos()).filter(([c]) => c !== code).map(([, p]) => p);
  let idees = propositions(12, pris);
  let choisi = null;
  const message = h('p', { role: 'alert', class: 'erreur' });
  const grille = h('div', { class: 'grille-pseudos', role: 'radiogroup', 'aria-label': 'Les pseudos proposés' });
  const valider = h('button', { type: 'button', class: 'bouton principal large', disabled: true, onclick: async () => {
    if (!choisi) return;
    valider.disabled = true;
    await chargerPseudos();   // un camarade l'a peut-être pris entre-temps
    if (Object.entries(pseudos()).some(([c, p]) => c !== code && p === choisi)) {
      message.textContent = 'Oups, un camarade vient de prendre ce pseudo. Choisis-en un autre.';
      idees = propositions(12, Object.entries(pseudos()).filter(([c]) => c !== code).map(([, p]) => p)); choisi = null; dessiner(); return;
    }
    await choisirPseudo(code, choisi);
    location.hash = actuel ? '#/mot-de-passe' : '#/';
  } }, 'C’est mon pseudo !');

  function dessiner() {
    vider(grille, idees.map(p => h('button', { type: 'button', role: 'radio', class: 'choix-pseudo', 'aria-checked': String(p === choisi),
      onclick: () => { choisi = p; message.textContent = ''; valider.disabled = false; dessiner(); } }, p)));
    valider.disabled = !choisi;
  }
  dessiner();

  vider(main,
    h('section', { class: 'page-pseudo carte' },
      h('h1', {}, actuel ? '🏷️ Change de pseudo' : '🏷️ Choisis ton pseudo'),
      h('p', {}, 'Dans les jeux et le classement, tes camarades verront ton pseudo, ', h('strong', {}, 'jamais ton prénom'), '.'),
      actuel ? h('p', { class: 'doux' }, `Ton pseudo actuel : ${actuel}.`) : null,
      h('p', { class: 'doux petit' }, 'Touche celui qui te plaît. Aucun ne te plaît ? Demande d’autres idées.'),
      grille,
      h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { idees = propositions(12, pris); choisi = null; message.textContent = ''; dessiner(); } }, '🔄 D’autres idées'),
      message,
      valider,
      actuel ? h('a', { class: 'lien', href: '#/mot-de-passe' }, '← Garder mon pseudo') : null));
}
