// Changer son mot de passe (demande d'Anthony, 27/11/2026) : l'ancien, puis deux fois le nouveau.
// Le nouveau marche tout de suite sur cet ordinateur. Il part aussi vers le professeur (Firebase → Atelier), qui le
// note dans la fiche de l'élève et renvoie la classe sur le site : ensuite, il marche partout.
// Le mot de passe imprimé sur la carte (« mot de passe initial ») ne marche plus après le changement.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { pseudoDuCode } from '../pseudo.js';

const FORME = /^[A-Za-z0-9]{5}[0-9]{4}$/;

export async function afficher(main) {
  const code = D.codeConnecte();
  const eleve = await D.infosEleve(code);
  const champ = (id, libelle, aide) => {
    const c = h('input', { id, type: 'password', autocomplete: id === 'ancien' ? 'current-password' : 'new-password', autocapitalize: 'off', spellcheck: 'false', maxlength: 12 });
    return [c, h('label', { for: id }, libelle), c, aide ? h('p', { class: 'doux petit' }, aide) : null];
  };
  const [ancien, ...blocAncien] = champ('ancien', 'Ton mot de passe actuel', 'Celui de ta carte si tu ne l’as jamais changé.');
  const [nouveau, ...blocNouveau] = champ('nouveau', 'Ton nouveau mot de passe', '5 lettres ou chiffres, puis 4 chiffres (ex. Rose71234). Les majuscules comptent.');
  const [encore, ...blocEncore] = champ('encore', 'Écris-le encore une fois');
  const voir = h('label', { class: 'case-voir' }, h('input', { type: 'checkbox', onchange: e => { for (const c of [ancien, nouveau, encore]) c.type = e.target.checked ? 'text' : 'password'; } }), ' Voir ce que j’écris');
  const message = h('p', { role: 'alert' });
  const bouton = h('button', { type: 'submit', class: 'bouton principal large' }, 'Changer mon mot de passe');

  const envoyer = async e => {
    e.preventDefault();
    message.className = 'erreur';
    const n = nouveau.value.trim();
    if (!FORME.test(n)) { message.textContent = 'Le nouveau mot de passe doit avoir 5 lettres ou chiffres, puis 4 chiffres.'; nouveau.focus(); return; }
    if (n !== encore.value.trim()) { message.textContent = 'Les deux nouveaux mots de passe ne sont pas pareils.'; encore.focus(); return; }
    if (n === ancien.value.trim()) { message.textContent = 'Choisis un mot de passe différent de l’ancien.'; nouveau.focus(); return; }
    const verif = await D.verifierMotDePasse(code, ancien.value);
    if (verif.erreur) { message.textContent = 'Ton mot de passe actuel n’est pas le bon.'; ancien.focus(); return; }
    bouton.disabled = true;
    try {
      const commun = await import('../en-commun.js');
      await commun.demanderNouveauMotDePasse(code, ancien.value, n);
      const c = await D.classe();
      D.retenirNouveauMotDePasse(code, await D.empreinteMotDePasse(c.sel ?? '', code, n));
      // Son travail en ligne suit le nouveau mot de passe : on le recopie dans le nouvel espace.
      // Adresse fixe (30/11/2026) : elle ne change pas avec le mot de passe, on la garde telle quelle.
      const ancienneCle = commun.espaceDe(code), nouvelleCle = ancienneCle && await commun.espaceFixe(code) ? ancienneCle : await commun.cleEspace(code, n);
      commun.memoriserEspace(code, nouvelleCle);
      if (ancienneCle && ancienneCle !== nouvelleCle) for (const a of D.actionsDe(code)) await commun.rangerDansEspace(nouvelleCle, a);
      message.className = 'succes';
      message.textContent = '✅ C’est fait ! Ton nouveau mot de passe marche déjà sur cet ordinateur. Sur les autres, il marchera dans quelques minutes (quand ton professeur l’aura reçu). Le mot de passe de ta carte ne marche plus : retiens bien le nouveau !';
      for (const c of [ancien, nouveau, encore]) c.value = '';
    } catch (err) {
      message.textContent = err.message;
    } finally { bouton.disabled = false; }
  };

  vider(main,
    h('a', { class: 'retour', href: '#/progression' }, '← Ma progression'),
    h('section', { class: 'connexion' },
      h('h1', {}, '🔑 Changer mon mot de passe'),
      h('p', { class: 'doux' }, `Ton code : ${code}${pseudoDuCode(code) ? ` · ton pseudo : ${pseudoDuCode(code)}` : ''} `, h('a', { class: 'lien', href: '#/pseudo' }, pseudoDuCode(code) ? 'Changer de pseudo' : 'Choisir un pseudo')),
      h('form', { class: 'carte formulaire-code', onsubmit: envoyer }, ...blocAncien, ...blocNouveau, ...blocEncore, voir, message, bouton),
      h('p', { class: 'doux petit' }, 'Mot de passe oublié ? Demande à ton professeur : il peut t’en donner un nouveau et imprimer une nouvelle carte.')));
  ancien.focus();
}
