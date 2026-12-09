// La plante du jour (idée P2, 30/11/2026) : chaque jour une photo de végétal, son nom à retrouver parmi 4, puis son
// nom latin. Même plante pour toute la classe le même jour.
// Idée 176 (09/12/2026) : les 216 végétaux des cours de reconnaissance (contenu/vegetaux.json) au lieu des 14 photos du
// « Qui est-ce ? » ; les mauvaises réponses sont prises dans le même groupe (arbres avec arbres, bulbes avec bulbes…).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

const jourDe = d => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
const separer = nom => { const m = /^(.*?)\s*\((.+)\)\s*$/.exec(nom); return m ? { commun: m[1], latin: m[2] } : { commun: nom, latin: '' }; };
// Petit hasard fixé par une graine : même ordre pour tout le monde.
const hasardDu = graine => () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
// Empreinte d'un texte : sert à mélanger la liste une fois pour toutes (sinon tous les arbres se suivraient).
const empreinte = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483647, 7);

async function lesPlantes() {
  try {
    const v = (await D.lireJSON('vegetaux.json')).vegetaux.filter(p => p.photo && p.nom);
    if (v.length) return v.map(p => ({ ...p, image: p.photo }));
  } catch { /* fichier absent : on reprend les photos du Qui est-ce ? */ }
  const q = await D.lireJSON('qui-est-ce.json');
  return (q.paquets.find(p => p.id === 'vegetaux')?.cartes ?? []).filter(c => c.image).map(c => {
    const { commun, latin } = separer(c.nom);
    return { nom: commun, latin, image: c.image };
  });
}

export async function afficher(main) {
  const plantes = (await lesPlantes()).sort((a, b) => empreinte(a.latin || a.nom) - empreinte(b.latin || b.nom));
  if (!plantes.length) { vider(main, h('p', { class: 'carte' }, 'Pas encore de photos de végétaux.')); return; }
  const jour = jourDe(new Date());
  const hasard = hasardDu(jour);
  const p = plantes[jour % plantes.length];
  const commun = p.nom;
  // Trois mauvaises réponses, d'abord du même groupe, jamais deux fois le même nom.
  const noms = new Set([commun]);
  const piocher = liste => { for (const x of liste.sort(() => hasard() - 0.5)) if (noms.size < 4) noms.add(x.nom); };
  piocher(plantes.filter(x => x !== p && p.groupe && x.groupe === p.groupe));
  piocher(plantes.filter(x => x !== p));
  const choix = [...noms].sort(() => hasard() - 0.5);
  const code = D.codeConnecte();
  const dejaFait = D.actionsDe(code).find(a => a.type === 'plante-du-jour' && a.jour === jour);
  const retour = h('div', { role: 'status', 'aria-live': 'polite' });
  const boutons = choix.map(c => h('button', { type: 'button', class: 'reponse-duel', onclick: () => repondre(c) }, c));
  const reveler = juste => {
    boutons.forEach(b => { b.disabled = true; if (b.textContent === commun) b.classList.add('bonne'); });
    vider(retour, h('div', { class: ['bilan', juste ? 'bien' : 'faible'] }, h('span', { class: 'note' }, juste ? '✅ Bravo !' : `C’était : ${commun}`)),
      p.latin ? h('p', {}, 'Son nom latin : ', h('em', { lang: 'la' }, p.latin)) : null,
      p.autres?.length ? h('p', {}, `On l’appelle aussi : ${p.autres.join(', ')}`) : null,
      p.famille || p.groupe ? h('p', { class: 'doux' }, [p.groupe, p.famille && `famille des ${p.famille}`].filter(Boolean).join(' · ')) : null,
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
