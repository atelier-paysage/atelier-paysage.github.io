// Le professeur REGARDE (demande d'Anthony, 03/12/2026) : la barre du haut pendant la consultation, le bouton
// « Intervenir » (avec confirmation), et le petit message quand un clic n'enregistre rien.
// Deux cas : le mode professeur « tout débloqué » (compte TESTPROF), et l'espace d'un élève choisi dans l'espace
// professeur (prof-regard.js). Les règles (rien n'est enregistré sans intervention) sont dans donnees.js.
import { h } from './dom.js';
import * as D from './donnees.js';

const rafraichir = () => dispatchEvent(new HashChangeEvent('hashchange'));

function basculer() {
  if (D.enIntervention()) { D.changerIntervention(false); rafraichir(); return; }
  const r = D.regard();
  const question = r
    ? `Intervenir dans l'espace de ${r.code} ?\n\nCe que vous ferez sera enregistré À SON NOM (signé « professeur »), rangé dans son espace en ligne et envoyé à l'Atelier. Cela ne s'efface pas.`
    : 'Intervenir dans le mode professeur ?\n\nVos essais seront enregistrés sur cet appareil seulement, comme avant (ni dans l\'Atelier, ni dans les résultats de la classe).';
  if (confirm(question)) { D.changerIntervention(true); rafraichir(); }
}

// Les éléments de la barre du haut pendant un regard (à la place du code élève et de « Quitter »).
export function barreRegard(code) {
  const r = D.regard();
  const inter = D.enIntervention();
  return [
    r ? h('span', { class: 'code-eleve prof', title: r.source === 'en-ligne' ? 'Son travail, lu dans son espace en ligne' : 'Son travail fait sur cet appareil seulement (espace en ligne pas joignable)' },
      `👁 Espace de ${code}${r.source === 'en-ligne' ? '' : ' (cet appareil)'}`)
      : h('a', { class: 'code-eleve prof', href: '#/prof', title: 'Mode professeur : tout est débloqué · retour à l\'espace professeur' }, '👁 Professeur · tout débloqué'),
    h('button', { type: 'button', class: ['bouton-regard', inter && 'intervention'], 'aria-pressed': String(inter), onclick: basculer,
      title: inter ? 'Revenir en consultation : plus rien ne sera enregistré' : 'Consultation : rien n\'est enregistré. Cliquer pour intervenir (avec confirmation).' },
    inter ? '✏️ Intervention · arrêter' : '🔒 Consultation · intervenir'),
    h('a', { class: 'nav-lien', href: '#/prof', onclick: () => { if (r) D.fermerRegard(); else D.deconnecter(); } }, r ? 'Revenir à l\'espace professeur' : 'Quitter le mode professeur'),
  ];
}

// Un clic qui aurait enregistré quelque chose pendant la consultation : un petit message, pas plus d'une fois toutes les 4 s.
let dernier = 0;
export function installerRegard() {
  addEventListener('site:bloque', () => {
    if (Date.now() - dernier < 4000) return;
    dernier = Date.now();
    const m = h('div', { class: 'message-regard', role: 'status' }, '🔒 Consultation : rien n\'est enregistré. Pour agir, cliquez sur « Intervenir » en haut.');
    document.body.append(m);
    setTimeout(() => m.remove(), 4000);
  });
  addEventListener('site:intervention-envoyee', e => {
    const { espace, atelier } = e.detail ?? {};
    const texte = atelier === 'envoyee' ? '✅ Intervention enregistrée et envoyée à l\'Atelier.'
      : atelier === 'refusee' ? '⚠️ L\'Atelier a refusé cette intervention.' : `⏳ Intervention gardée sur cet appareil${espace ? ' (rangée dans son espace)' : ''} : elle partira plus tard.`;
    const m = h('div', { class: 'message-regard', role: 'status' }, texte);
    document.body.append(m);
    setTimeout(() => m.remove(), 4000);
  });
}
