// MODE DÉMO (idée 218) — « Présenter le site » dans l'espace professeur (demande d'Anthony du 15/12/2026) :
// une carte pour ouvrir la démonstration, partager son lien (lien, message tout prêt, QR code) et modifier ses textes.
// Le lien n'ouvre QUE la démonstration (demo.html : élève fictive, rien n'est enregistré, rien ne part sur Internet).
import { h } from '../dom.js';
import qrcode from '../vendor/qrcode-generator-1.4.4/qrcode.js';
import { etatDesTextes } from './demo-textes.js';

export const lienDemo = () => new URL('demo.html', location.href.split('#')[0]).href;

function copier(texte, bouton) {
  const fait = () => { const avant = bouton.textContent; bouton.textContent = '✓ Copié'; setTimeout(() => { bouton.textContent = avant; }, 1800); };
  navigator.clipboard?.writeText(texte).then(fait, () => { prompt('Copiez ce texte :', texte); });
}

function qr(lien) {
  const q = qrcode(0, 'M'); q.addData(lien); q.make();
  return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
}

export function ouvrirPartage(classe = '') {
  const lien = lienDemo();
  const message = `Bonjour,\n\nVoici une visite guidée du site que j’utilise avec mes élèves${classe ? ` de ${classe}` : ''} : ${lien}\n\nElle dure une quinzaine de minutes. Les données sont fictives (une élève inventée) et rien n’est enregistré.\n\nBonne visite,`;
  const zone = h('textarea', { class: 'dp-message', rows: 8, 'aria-label': 'Le message à envoyer' }, message);
  const fermer = () => { fond.remove(); document.body.classList.remove('dp-impression'); removeEventListener('keydown', echap); };
  const echap = ev => { if (ev.key === 'Escape') fermer(); };
  const bCopierLien = h('button', { type: 'button', class: 'bouton principal', onclick: ev => copier(lien, ev.currentTarget) }, '📋 Copier');
  const fond = h('div', { class: 'dp-fond', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dp-titre', onclick: ev => { if (ev.target === fond) fermer(); } },
    h('div', { class: 'dp-carte' },
      h('h2', { id: 'dp-titre' }, '🔗 Partager la démonstration'),
      h('div', { class: 'dp-grille' },
        h('div', {},
          h('label', { class: 'dp-etiquette', for: 'dp-lien' }, 'Le lien à envoyer'),
          h('div', { class: 'dp-lien' }, h('input', { id: 'dp-lien', value: lien, readonly: true, onfocus: ev => ev.target.select() }), bCopierLien),
          h('label', { class: 'dp-etiquette' }, 'Un message tout prêt (modifiable, à coller dans un mail)'),
          zone,
          h('div', { class: 'dp-boutons' },
            h('button', { type: 'button', class: 'bouton', onclick: ev => copier(zone.value, ev.currentTarget) }, '📋 Copier le message'),
            h('a', { class: 'bouton', href: `mailto:?subject=${encodeURIComponent('Visite guidée du site des élèves')}&body=${encodeURIComponent(zone.value)}`,
              onclick: ev => { ev.currentTarget.href = `mailto:?subject=${encodeURIComponent('Visite guidée du site des élèves')}&body=${encodeURIComponent(zone.value)}`; } }, '✉️ Ouvrir dans ma messagerie')),
          h('p', { class: 'dp-note' }, '🔒 Ce lien n’ouvre que la démonstration : jamais la classe, ni l’espace professeur. Le site n’envoie rien lui-même : c’est vous qui collez le lien ou le message où vous voulez.')),
        h('div', { class: 'dp-qr' },
          h('div', { class: 'dp-qr-image', html: qr(lien) }),
          h('p', { class: 'doux petit' }, 'À projeter ou à imprimer : on l’ouvre avec l’appareil photo d’un téléphone.'),
          h('button', { type: 'button', class: 'bouton', onclick: () => { document.body.classList.add('dp-impression'); print(); document.body.classList.remove('dp-impression'); } }, '🖨️ Imprimer'))),
      h('div', { class: 'dp-pied' }, h('button', { type: 'button', class: 'bouton', onclick: fermer }, 'Fermer'))));
  document.body.append(fond);
  addEventListener('keydown', echap);
  bCopierLien.focus();
}

function css() {
  if (document.querySelector('link[data-demo-textes]')) return;
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/demo-textes.css', 'data-demo-textes': '' }));
}

// La carte « 🧭 Présenter le site », sous « Voir le site ».
export function sectionPresenter(classe) {
  css();
  const etat = h('p', { class: 'doux petit dp-etat' });
  etatDesTextes().then(n => { etat.textContent = n.modifies ? `✏️ ${n.modifies} texte${n.modifies > 1 ? 's' : ''} modifié${n.modifies > 1 ? 's' : ''}${n.enRoute ? ` · ${n.enRoute} en route vers l’Atelier` : ''}` : 'Les textes d’origine.'; }).catch(() => {});
  return h('section', { class: 'section-prof' }, h('h2', {}, '🧭 Présenter le site'),
    h('div', { class: 'carte dp-presenter' },
      h('div', {},
        h('h3', {}, 'La démonstration du site des élèves'),
        h('p', {}, 'Une visite guidée en 13 étapes, sur le vrai site, avec une élève fictive (Mésange curieuse). Pour présenter votre démarche à des collègues, un inspecteur ou des formateurs CAPPEI.'),
        h('p', { class: 'doux petit' }, 'Données fictives : rien n’est enregistré, rien n’est envoyé. Le lien ne donne accès ni à la classe ni à l’espace professeur.'),
        h('div', { class: 'dp-boutons' },
          h('a', { class: 'bouton principal', href: 'demo.html', target: '_blank', rel: 'noopener' }, '▶ Ouvrir la démonstration'),
          h('button', { type: 'button', class: 'bouton dp-bleu', onclick: () => ouvrirPartage(classe?.nom) }, '🔗 Partager le lien'),
          h('a', { class: 'bouton', href: '#/demo-textes' }, '✏️ Modifier les textes')),
        etat),
      h('img', { class: 'dp-vignette', src: 'contenu/demo/demo-accueil.jpg', alt: '', onerror: ev => { ev.target.remove(); } })));
}
