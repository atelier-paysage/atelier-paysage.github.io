// « Personnaliser mes personnages » : l'élève habille ses trois animaux du duel (demande d'Anthony du 01/01/2027).
// On y vient depuis « Que veux-tu faire ? » du duel, sous « Créer » et « Rejoindre une partie » (boutonGardeRobe).
// Rien n'est choisi d'avance. Un article pas encore acheté s'essaie d'abord ; l'achat demande toujours « Oui » ou « Non ».
// Articles et prix : duel-catalogue.js ; achats : duel-tenues.js ; dessins : duel-habits.js ; styles : css/duel.css.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { solde, afficherFeuilles } from '../jeu/regles.js';
import { ANIMAUX_DUEL, HABITS, LIEUX, RAYONS, TEINTES } from './duel-catalogue.js';
import { etatTenues } from './duel-tenues.js';
import { portrait } from './duel-habits.js';
import { bruitDuel } from './duel-sons.js';

const dessin = (animal, tenue) => h('span', { class: 'robe-dessin', html: portrait(animal, tenue) });

export function boutonGardeRobe(main, retour) {
  const { tenues } = etatTenues(D.codeConnecte());
  return h('button', { type: 'button', class: 'robe-entree', onclick: () => ouvrirGardeRobe(main, retour) },
    h('span', { class: 'robe-trio', 'aria-hidden': 'true' }, Object.keys(ANIMAUX_DUEL).map(a => dessin(a, tenues[a]))),
    h('span', {}, h('strong', {}, 'Personnaliser mes personnages'), h('span', { class: 'petit' }, 'Couleurs, chapeaux, lunettes, vêtements…')));
}

export function ouvrirGardeRobe(main, retour) {
  const code = D.codeConnecte();
  let animal = null, rayon = null, essai = null, demande = false, message = '';
  const aLui = (a, achats) => a.prix === 0 || achats.has(a.cle);

  function porter(a) {   // mettre, ou enlever si l'animal le porte déjà
    const porte = etatTenues(code).tenues[animal][a.lieu] === a.cle;
    if (D.noterAction({ type: 'duel-tenue', animal, lieu: a.lieu, cle: porte ? null : a.cle }).bloquee) return false;
    bruitDuel('habit');
    message = porte ? `${a.nom} : enlevé.` : `${a.nom} : c’est mis !`;
    return true;
  }
  function choisir(a) {
    message = ''; demande = false;
    if (aLui(a, etatTenues(code).achats)) { essai = null; porter(a); }
    else { essai = essai?.cle === a.cle ? null : a; if (essai) bruitDuel('habit'); }
    dessiner(`[data-cle="${a.cle}"]`);
  }
  function acheter() {
    const a = essai;
    if (!a || etatTenues(code).achats.has(a.cle)) return;
    if (solde(code) < a.prix) { message = 'Tu n’as plus assez de feuilles.'; demande = false; dessiner(); return; }
    if (D.noterAction({ type: 'duel-achat', cle: a.cle, cout: a.prix }).bloquee) return;
    essai = null; demande = false;
    porter(a); bruitDuel('achat');
    message = `${a.nom} : c’est à toi !`;
    dessiner(`[data-cle="${a.cle}"]`);
  }
  function toutEnlever() {
    const t = etatTenues(code).tenues[animal];
    for (const lieu of LIEUX) if (t[lieu] && D.noterAction({ type: 'duel-tenue', animal, lieu, cle: null }).bloquee) return;
    essai = null; bruitDuel('habit'); message = 'Ton animal n’a plus d’accessoires. Ils restent à toi.';
    dessiner();
  }

  function caisse() {
    if (!essai) return h('p', { class: 'robe-message', role: 'status' }, message || 'Touche un article pour le mettre ou l’essayer.');
    const manque = essai.prix - solde(code);
    return h('div', { class: 'robe-message', role: 'status' },
      h('p', {}, h('strong', {}, `Tu essaies : ${essai.nom}`)),
      message ? h('p', {}, message) : null,
      manque > 0 ? h('p', {}, `Il coûte 🍃 ${essai.prix}. Il te manque ${manque} feuille${manque > 1 ? 's' : ''}.`)
        : demande ? [h('p', {}, `Dépenser 🍃 ${essai.prix} ?`), h('div', { class: 'robe-oui-non' },
          h('button', { type: 'button', class: 'bouton principal', 'data-cle': 'oui', 'data-sans-clic': '', onclick: acheter }, 'Oui'),
          h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { demande = false; dessiner('[data-cle="acheter"]'); } }, 'Non'))]
          : h('button', { type: 'button', class: 'bouton principal', 'data-cle': 'acheter', onclick: () => { demande = true; dessiner('[data-cle="oui"]'); } }, `Acheter · 🍃 ${essai.prix}`),
      demande ? null : h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => { essai = null; dessiner(); } }, 'Ne plus essayer'));
  }

  function dessiner(focus = null) {
    const { achats, tenues } = etatTenues(code), tenue = animal ? tenues[animal] : null;
    const article = a => {
      const mis = tenue[a.lieu] === a.cle, lui = aLui(a, achats);
      return h('button', { type: 'button', class: ['robe-article', mis && 'mis', essai?.cle === a.cle && 'essai'], 'data-cle': a.cle, 'data-sans-clic': '', 'aria-pressed': mis ? 'true' : 'false', onclick: () => choisir(a) },
        dessin(animal, { couleur: tenue.couleur, [a.lieu]: a.cle }), h('strong', {}, a.nom),
        h('span', { class: 'robe-prix' }, mis ? '✓ Mis' : a.prix === 0 ? 'Gratuit' : lui ? 'À toi' : `🍃 ${a.prix}`));
    };
    vider(main,
      h('button', { type: 'button', class: 'retour lien', onclick: retour }, '← Retour au duel'),
      h('header', { class: 'robe-tete' }, h('h1', {}, 'Personnaliser mes personnages'), h('p', { class: 'robe-solde' }, `🍃 ${afficherFeuilles(solde(code))} feuilles`)),
      h('section', { class: 'carte' }, h('h2', {}, 'Quel animal veux-tu habiller ?'),
        h('div', { class: 'robe-animaux' }, Object.entries(ANIMAUX_DUEL).map(([cle, nom]) => h('button', { type: 'button', 'data-cle': cle, class: ['robe-animal', animal === cle && 'mis'], 'aria-pressed': animal === cle ? 'true' : 'false',
          onclick: () => { animal = cle; essai = null; demande = false; message = ''; dessiner(`[data-cle="${cle}"]`); } }, dessin(cle, tenues[cle]), h('strong', {}, nom))))),
      animal ? h('section', { class: 'carte robe-atelier' },
        h('div', { class: 'robe-miroir' }, h('div', { class: 'robe-scene' }, dessin(animal, essai ? { ...tenue, [essai.lieu]: essai.cle } : tenue)), caisse(),
          !essai && LIEUX.some(l => tenue[l]) ? h('button', { type: 'button', class: 'bouton secondaire petit', 'data-sans-clic': '', onclick: toutEnlever }, 'Enlever tous les accessoires') : null),
        h('div', { class: 'robe-armoire' },
          h('div', { class: 'robe-rayons', role: 'group', 'aria-label': 'Les rayons' }, Object.entries(RAYONS).map(([cle, nom]) => h('button', { type: 'button', 'data-cle': `r-${cle}`, class: ['robe-rayon', rayon === cle && 'mis'], 'aria-pressed': rayon === cle ? 'true' : 'false',
            onclick: () => { rayon = cle; essai = null; demande = false; message = ''; dessiner(`[data-cle="r-${cle}"]`); } }, nom))),
          rayon ? h('div', { class: 'robe-articles' }, (rayon === 'couleur' ? TEINTES[animal] : HABITS.filter(a => a.lieu === rayon)).map(article)) : h('p', { class: 'doux' }, 'Choisis un rayon.'),
          rayon ? h('p', { class: 'doux petit' }, rayon === 'couleur' ? 'Trois couleurs sont gratuites. Une couleur achetée est à toi pour toujours.' : 'Un article acheté est à toi pour toujours, pour tes trois animaux.') : null)) : null);
    if (focus) main.querySelector(focus)?.focus({ preventScroll: true });
  }
  dessiner();
  scrollTo(0, 0);
}
