// Classer par groupes : l'élève touche une étiquette, puis la boîte où elle va. Toucher la réserve la remet au départ.
import { h, vider } from '../dom.js';
import { melanger } from './outils.js';

export function creer(zone, donnees) {
  const elements = donnees.groupes.flatMap((g, gi) => g.elements.map(texte => ({ texte, attendu: gi })));
  const place = new Map(elements.map((e, i) => [i, null]));   // élément → groupe (null = dans la réserve)
  const ordreReserve = melanger(elements.map((e, i) => i));
  let choisi = null, verrouille = false;

  const reserve = h('div', { class: 'reserve', onclick: () => poser(null) });
  const boites = donnees.groupes.map((g, gi) => h('div', { class: 'boite', role: 'button', tabindex: 0, onclick: () => poser(gi), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poser(gi); } } },
    h('div', { class: 'nom-boite' }, g.nom), h('div', { class: 'contenu' })));

  function poser(gi) {
    if (verrouille || choisi == null) return;
    place.set(choisi, gi); choisi = null; rendre();
  }
  const etiquette = i => h('button', { type: 'button', class: ['etiquette', choisi === i && 'choisi'], 'data-i': i,
    onclick: e => { e.stopPropagation(); if (verrouille) return; choisi = choisi === i ? null : i; rendre(); } }, elements[i].texte);

  function rendre() {
    vider(reserve, ordreReserve.filter(i => place.get(i) == null).map(etiquette));
    if (!reserve.children.length) reserve.append(h('span', { class: 'doux' }, verrouille ? '' : 'Tout est rangé. Tu peux vérifier.'));
    boites.forEach((b, gi) => vider(b.querySelector('.contenu'), ordreReserve.filter(i => place.get(i) === gi).map(etiquette)));
    zone.classList.toggle('en-choix', choisi != null);
  }
  vider(zone, h('div', { class: 'ex-groupes' }, h('div', { class: 'etiquette-reserve doux' }, 'À ranger :'), reserve, h('div', { class: 'boites' }, boites)));
  rendre();

  return {
    verifier(afficher = true) {
      verrouille = true; choisi = null; rendre();
      const details = elements.map((e, i) => ({ question: e.texte, attendu: donnees.groupes[e.attendu].nom, donne: place.get(i) == null ? '' : donnees.groupes[place.get(i)].nom, juste: place.get(i) === e.attendu }));
      if (afficher) zone.querySelectorAll('.etiquette').forEach(b => b.classList.add(details[Number(b.dataset.i)].juste ? 'juste' : 'faux'));
      return { score: details.filter(x => x.juste).length, max: elements.length, details };
    },
  };
}
