// L'onglet « Bâtiments » de la pépinière (idée 323) : pour chaque bâtiment, son dessin de base et les cinq autres.
// Un achat demande toujours une confirmation, dans la carte. fait(batiment, texte, achete) : appelé quand le village a changé.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import * as J from '../jeu/regles.js';
import { APPARENCES, etatApparences, imageApparence } from '../jeu/apparences.js';
import { dessinerBatiment } from '../jeu/batiments.js';

// La feuille de style n'est lue qu'à l'ouverture de l'onglet.
function style() {
  if (!document.querySelector('link[href="css/apparences.css"]')) document.head.append(h('link', { rel: 'stylesheet', href: 'css/apparences.css' }));
}

export function ongletBatiments({ code, batiments, solde, fait, refus }) {
  style();
  const { possedees, posees } = etatApparences(code);

  const carte = (nom, image, posee, bas) => h('div', { class: ['espece', 'apparence', posee && 'posee'] },
    h('span', { class: 'apercu-batiment' }, image), h('strong', {}, nom), bas);
  const enPlace = () => h('span', { class: 'prix' }, '✓ En place');
  const poser = (b, cle, nom) => h('button', { type: 'button', class: 'bouton secondaire petit', 'aria-label': `Poser : ${nom}`, onclick: () => {
    if (D.noterAction({ type: 'batiment-choix', batiment: b.style, cle }).bloquee) return;
    fait(b, `${b.lieu} : c'est changé !`, !!cle && D.estCompteTest(code));      // compte de test : l'animation se revoit en reposant un bâtiment
  } }, 'Poser');

  function achat(b, a) {
    const manque = a.prix - solde, zone = h('div', { class: 'achat-batiment' });
    if (manque > 0) return h('span', { class: 'prix manque' }, `🍃 ${a.prix} · encore ${manque}`);
    const prix = () => { const bouton = h('button', { type: 'button', class: 'bouton principal petit', 'aria-label': `Acheter ${a.nom} pour ${a.prix} feuilles`, onclick: demander }, `Acheter · 🍃 ${a.prix}`); vider(zone, bouton); return bouton; };
    const demander = () => {
      const oui = h('button', { type: 'button', class: 'bouton principal petit', onclick: () => {
        if (etatApparences(code).possedees.has(a.cle)) return;
        if (J.solde(code) < a.prix) { refus('Plus assez de feuilles 🍃'); return; }
        if (D.noterAction({ type: 'batiment-achat', cle: a.cle, cout: a.prix }).bloquee) return;
        fait(b, `${a.nom} : c'est à toi !`, true);
      } }, 'Oui');
      vider(zone, h('span', { class: 'petit' }, `Dépenser 🍃 ${a.prix} ?`), h('div', { class: 'oui-non' }, oui,
        h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => prix().focus() }, 'Non')));
      oui.focus();
    };
    prix();
    return zone;
  }

  // stopPropagation : le bouton touché disparaît (« Acheter » devient « Oui / Non »), et la carte croirait à un clic à côté.
  return [h('p', { class: 'doux petit' }, 'Change le dessin des bâtiments de ton village. Une fois acheté, un bâtiment est à toi pour toujours. Ces feuilles ne sont pas rendues.'),
    batiments.filter(b => APPARENCES[b.style]).map(b => {
      const base = h('span', { html: `<svg viewBox="-104 -78 208 182" aria-hidden="true">${dessinerBatiment(b.style, 0, 0).svg}</svg>` });
      return h('section', { class: 'groupe-apparences', 'aria-label': b.lieu, onclick: e => e.stopPropagation() },
        h('h3', {}, `${b.lieu} (${b.code})`),
        h('div', { class: 'especes' },
          carte('De base', base, !posees[b.style], posees[b.style] ? poser(b, null, 'le bâtiment de base') : enPlace()),
          APPARENCES[b.style].map(a => carte(a.nom, h('img', { src: imageApparence(a.cle), alt: '', loading: 'lazy' }), posees[b.style] === a.cle,
            posees[b.style] === a.cle ? enPlace() : possedees.has(a.cle) ? poser(b, a.cle, a.nom) : achat(b, a)))));
    })];
}
