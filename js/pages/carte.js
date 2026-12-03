// #/carte/CODE.jeton : la carte « connexion automatique » (QR code des élèves en difficulté, 27/11/2026).
// Si le professeur a désactivé la carte (nouveau QR dans l'Atelier), l'élève est envoyé vers la connexion normale.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

export async function afficher(main, [valeur = '']) {
  const [code = '', jeton = ''] = String(valeur).split('.');
  const r = await D.connecterParCarte(code.toUpperCase(), jeton);
  if (r.code) { location.replace('#/'); return; }
  vider(main, h('section', { class: 'connexion' },
    h('img', { src: 'logo.svg', alt: '', class: 'logo-grand' }),
    h('h1', {}, 'Cette carte ne marche plus'),
    h('p', { class: 'doux' }, 'Ton professeur l’a peut-être remplacée. Demande-lui ta nouvelle carte, ou entre ton code et ton mot de passe.'),
    h('a', { class: 'bouton principal large', href: '#/connexion' }, 'Entrer avec mon code')));
}
