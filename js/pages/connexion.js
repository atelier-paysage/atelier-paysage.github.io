// Page de connexion : l'élève tape son code (6 caractères) et son mot de passe (5 caractères + 4 chiffres, donné par
// son professeur, modifiable dans l'Atelier). Un œil permet de voir ce qu'on tape.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

export async function afficher(main) {
  const champ = h('input', { id: 'code', type: 'text', inputmode: 'text', autocomplete: 'username', autocapitalize: 'characters', spellcheck: 'false', maxlength: 8, placeholder: '······', 'aria-describedby': 'aide-code' });
  const champMdp = h('input', { id: 'mot-de-passe', type: 'password', autocomplete: 'current-password', autocapitalize: 'off', spellcheck: 'false', maxlength: 12, placeholder: '·········', 'aria-describedby': 'aide-mdp' });
  const oeil = h('button', { type: 'button', class: 'oeil-mdp', 'aria-label': 'Voir le mot de passe', 'aria-pressed': 'false', onclick: () => {
    const voir = champMdp.type === 'password';
    champMdp.type = voir ? 'text' : 'password';
    oeil.setAttribute('aria-pressed', String(voir));
    oeil.setAttribute('aria-label', voir ? 'Cacher le mot de passe' : 'Voir le mot de passe');
    oeil.textContent = voir ? '🙈' : '👁';
    champMdp.focus();
  } }, '👁');
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const envoyer = async e => {
    e.preventDefault();
    const r = await D.connecter(champ.value, champMdp.value);
    // Les pseudos de la classe d'abord : sans pseudo, l'élève le choisit tout de suite (app.js → page « pseudo »).
    if (r.code) { await import('../pseudo.js').then(m => m.chargerPseudos()).catch(() => null); location.hash = '#/'; return; }
    if (r.erreur === 'code') { erreur.textContent = 'Ce code n\'existe pas. Vérifie-le sur ta carte, ou demande à ton professeur.'; champ.focus(); champ.select(); }
    else { erreur.textContent = 'Le mot de passe n\'est pas le bon. Attention aux majuscules et aux minuscules ! En cas d\'oubli, demande à ton professeur.'; champMdp.focus(); champMdp.select(); }
  };
  const classe = await D.classe();

  vider(main,
    h('section', { class: 'connexion' },
      h('img', { src: 'logo.svg', alt: '', class: 'logo-grand' }),
      h('h1', {}, 'Bonjour !'),
      h('p', { class: 'doux' }, 'Bienvenue sur le site de l\'atelier paysage.'),
      h('form', { class: 'carte formulaire-code', onsubmit: envoyer },
        h('label', { for: 'code' }, 'Ton code élève'),
        champ,
        h('p', { id: 'aide-code', class: 'doux petit' }, 'Il est écrit sur la carte donnée par ton professeur.'),
        h('label', { for: 'mot-de-passe' }, 'Ton mot de passe'),
        h('div', { class: 'ligne-mdp' }, champMdp, oeil),
        h('p', { id: 'aide-mdp', class: 'doux petit' }, '5 caractères puis 4 chiffres, sur la même carte. Les majuscules comptent.'),
        erreur,
        h('button', { class: 'bouton principal large', type: 'submit' }, 'Entrer')),
      classe.eleves.some(e => e.mot_de_passe_essai) && h('details', { class: 'carte maquette' },
        h('summary', {}, 'Maquette : codes et mots de passe de la classe fictive'),
        h('p', { class: 'doux petit' }, classe.nom),
        h('div', { class: 'codes-essai' }, classe.eleves.filter(e => e.mot_de_passe_essai).map(e => h('button', { type: 'button', class: 'code-essai', title: e.mot_de_passe_essai ? `Mot de passe : ${e.mot_de_passe_essai}` : '',
          onclick: () => { champ.value = e.code; champMdp.value = e.mot_de_passe_essai ?? ''; champMdp.focus(); } }, e.code))))));
  champ.focus();
}
