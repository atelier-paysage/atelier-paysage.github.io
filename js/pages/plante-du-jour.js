// La plante du jour (idée P2, 30/11/2026) : chaque jour une photo de végétal, son nom à retrouver parmi 4, puis son
// nom latin. Même plante pour toute la classe le même jour. Photos : celles du jeu « Qui est-ce ? » (paquet végétaux).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

const jourDe = d => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
const separer = nom => { const m = /^(.*?)\s*\((.+)\)\s*$/.exec(nom); return m ? { commun: m[1], latin: m[2] } : { commun: nom, latin: '' }; };
// Petit hasard fixé par le jour : même ordre des choix pour tout le monde.
const hasardDu = graine => () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };

export async function afficher(main) {
  const q = await D.lireJSON('qui-est-ce.json');
  const plantes = (q.paquets.find(p => p.id === 'vegetaux')?.cartes ?? []).filter(c => c.image);
  if (!plantes.length) { vider(main, h('p', { class: 'carte' }, 'Pas encore de photos de végétaux.')); return; }
  const jour = jourDe(new Date());
  const hasard = hasardDu(jour);
  const p = plantes[jour % plantes.length];
  const { commun, latin } = separer(p.nom);
  const autres = plantes.filter(x => x !== p).sort(() => hasard() - 0.5).slice(0, 3).map(x => separer(x.nom).commun);
  const choix = [commun, ...autres].sort(() => hasard() - 0.5);
  const code = D.codeConnecte();
  const dejaFait = D.actionsDe(code).find(a => a.type === 'plante-du-jour' && a.jour === jour);
  const retour = h('div', { role: 'status', 'aria-live': 'polite' });
  const boutons = choix.map(c => h('button', { type: 'button', class: 'reponse-duel', onclick: () => repondre(c) }, c));
  const reveler = juste => {
    boutons.forEach(b => { b.disabled = true; if (b.textContent === commun) b.classList.add('bonne'); });
    vider(retour, h('div', { class: ['bilan', juste ? 'bien' : 'faible'] }, h('span', { class: 'note' }, juste ? '✅ Bravo !' : `C’était : ${commun}`)),
      latin ? h('p', {}, 'Son nom latin : ', h('em', { lang: 'la' }, latin)) : null,
      h('p', { class: 'doux petit' }, 'Reviens demain pour une nouvelle plante !'));
  };
  function repondre(c) {
    const juste = c === commun;
    if (!dejaFait) D.noterAction({ type: 'plante-du-jour', jour, plante: commun, juste });
    if (!juste) boutons.find(b => b.textContent === c)?.classList.add('fausse');
    reveler(juste);
  }
  vider(main,
    h('a', { class: 'retour', href: '#/outils' }, '← La boîte à outils'),
    h('h1', {}, '🌼 La plante du jour'),
    h('section', { class: 'carte plante-du-jour' },
      h('img', { src: p.image, alt: 'La plante à reconnaître', class: 'photo-plante' }),
      h('h2', {}, 'Comment s’appelle cette plante ?'),
      h('div', { class: 'reponses-duel' }, boutons), retour));
  if (dejaFait) reveler(dejaFait.juste);
}
