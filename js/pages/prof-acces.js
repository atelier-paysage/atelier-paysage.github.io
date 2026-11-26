// Accès à l'espace professeur : un mot de passe, demandé une fois par visite (oublié à la fermeture de l'onglet).
// Le site ne garde pas le mot de passe lui-même, seulement son « empreinte » (un code calculé, qu'on ne peut pas relire).
// MAQUETTE : sur un site sans serveur, ce verrou suffit pour les élèves, pas pour une personne qui s'y connaît.
// Avec Firebase, le mot de passe sera vérifié par Google, et seul le professeur pourra lire les résultats.
import { h, vider } from '../dom.js';

const EMPREINTE = 'a9294af84dd9e2df46219be9e1690e0420f751217afea754b3f507d4a5429951';
const CLE = 'site.prof';

async function empreinte(texte) {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`atelier-paysage:${texte}`));
  return [...new Uint8Array(octets)].map(o => o.toString(16).padStart(2, '0')).join('');
}

// Pour revérifier le mot de passe (ex. avant de montrer les mots de passe des élèves).
export const verifierProf = async saisie => (await empreinte(saisie.replace(/\s+/g, ''))) === EMPREINTE;

export const profOuvert = () => { try { return sessionStorage.getItem(CLE) === '1'; } catch { return false; } };
export const fermerProf = () => { try { sessionStorage.removeItem(CLE); } catch { /* rien */ } };

export async function afficher(main, apres) {
  const champ = h('input', { id: 'mdp-prof', type: 'password', inputmode: 'numeric', autocomplete: 'current-password' });
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const envoyer = async e => {
    e.preventDefault();
    const saisie = champ.value.replace(/\s+/g, '');      // avec ou sans espaces : les deux marchent
    if (await empreinte(saisie) === EMPREINTE) {
      try { sessionStorage.setItem(CLE, '1'); } catch { /* rien */ }
      apres();
    } else { erreur.textContent = 'Mot de passe incorrect.'; champ.select(); }
  };
  vider(main, h('section', { class: 'connexion' },
    h('h1', {}, 'Espace professeur'),
    h('form', { class: 'carte formulaire-code', onsubmit: envoyer },
      h('label', { for: 'mdp-prof' }, 'Mot de passe'),
      champ, erreur,
      h('button', { class: 'bouton principal large', type: 'submit' }, 'Ouvrir')),
    h('a', { href: '#/connexion' }, '← Côté élève')));
  champ.focus();
}
