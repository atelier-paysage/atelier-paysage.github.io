// Deux retouches des cours venus de Word, faites à l'affichage (demande d'Anthony, 27/11/2026, cours outillage) :
//  1. Les questions écrites dans le cours (« Quelle est la maintenance … ? ») avaient leur réponse juste en dessous,
//     visible tout de suite. La réponse est maintenant CACHÉE derrière « 👁 Voir la réponse » : l'élève réfléchit,
//     puis la découvre. Au niveau « Complété » (tout est écrit), elle reste visible.
//  2. Les fiches à remplir sur papier (tableau avec des « ______ », comme l'inventaire de l'outillage) ne servent à
//     rien à l'écran : elles sont retirées du site (elles restent dans le cours Word et dans l'Atelier).

const estQuestion = el => el?.tagName === 'P' && /\?\s*$/.test(el.textContent.trim()) && !!el.querySelector('b, strong');
// Ce qui peut être une réponse : un paragraphe ou une liste qui n'est pas lui-même une question, ni un titre en gras seul.
const peutEtreReponse = el => el && ['P', 'UL', 'OL'].includes(el.tagName) && !estQuestion(el) && el.textContent.trim() !== ''
  && !el.querySelector('img, table') && !(el.tagName === 'P' && el.querySelector('b, strong')?.textContent.trim() === el.textContent.trim());

export function cacherReponses(zone, niveau) {
  if (niveau === 'complete') return;
  for (const q of [...zone.querySelectorAll('.b-texte p, .it-texte p')]) {
    if (!estQuestion(q) || q.closest('.reponse-cachee')) continue;
    const reponses = [];
    let el = q.nextElementSibling;
    while (peutEtreReponse(el) && reponses.length < 4) { reponses.push(el); el = el.nextElementSibling; }
    if (!reponses.length) continue;
    const boite = document.createElement('details');
    boite.className = 'reponse-cachee';
    boite.innerHTML = '<summary>👁 Voir la réponse</summary>';
    q.after(boite);
    boite.append(...reponses);
  }
}

export function retirerFichesPapier(zone) {
  for (const bloc of [...zone.querySelectorAll('.b-texte')]) {
    if (bloc.querySelector('table') && /_{5,}/.test(bloc.textContent)) bloc.remove();
  }
}
