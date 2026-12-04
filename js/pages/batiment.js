// L'intérieur d'un bâtiment : ses documents (secrétariat, ou documents publiés dans un module) puis ses cours.
// Seuls les documents et cours visibles par l'élève connecté sont montrés (idée 114).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { dessinerBatiment } from '../jeu/batiments.js';
import { bilanCours } from './calculs.js';
import { annoncer } from '../jeu/annonce.js';
import { bordures } from '../jeu/bordures.js';

export async function afficher(main, [id]) {
  const village = await D.village();
  const b = village.batiments.find(x => x.id === id);
  if (!b) { location.hash = '#/'; return; }
  const dessin = dessinerBatiment(b.style, 0, 0);
  const illustration = h('div', { class: 'illustration-batiment', html: `<svg viewBox="-110 -${dessin.hauteur + 30} 220 ${dessin.hauteur + 110}" aria-hidden="true">${dessin.svg}</svg>` });

  let sectionDocs = null, sectionCours = null;
  const documents = (b.documents ?? []).filter(doc => D.visiblePour(doc));
  if (documents.length || (b.documents && !b.documents.length)) {
    // Un document demandé par le professeur est mis en avant ; l'ouvrir le marque « lu » et calme la tempête.
    const code = D.codeConnecte();
    const demandes = D.demandesEnAttente(code);
    const ouvrir = doc => {
      D.consulterDocument(doc.titre);
      if (doc.fichier) window.open(`contenu/documents/${doc.fichier}`, '_blank', 'noopener');
      afficher(main, [id]);
      if (!D.demandesEnAttente(code).length) annoncer('Merci ! La tempête se calme ☀️');
    };
    const docs = [...documents].sort((x, y) => demandes.some(d => d.document === y.titre) - demandes.some(d => d.document === x.titre));
    sectionDocs = h('section', {}, h('h2', {}, 'Les documents'),
      demandes.length ? h('p', { class: 'bandeau-demande', role: 'alert' }, '⛈️ Ton professeur te demande un document. Ouvre-le pour calmer la tempête sur le village.') : null,
      h('div', { class: 'liste-documents' }, docs.map(doc => {
        const demande = demandes.find(d => d.document === doc.titre);
        const vu = D.actionsDe(code).some(a => a.type === 'document-vu' && a.document === doc.titre);
        return h('button', { type: 'button', class: ['ligne-document', 'carte', demande && 'demande'], onclick: () => ouvrir(doc) },
          h('span', { class: 'icone-type', 'aria-hidden': 'true' }, demande ? '⛈️' : '📄'),
          h('span', { class: 'quoi' }, h('strong', {}, doc.titre), h('span', { class: 'doux petit' }, demande?.message || doc.detail || '')),
          h('span', { class: ['score', demande ? 'moyen' : vu ? 'bien' : 'vide'] }, demande ? 'Demandé · Ouvrir' : vu ? '✓ Lu' : doc.fichier ? 'Ouvrir' : 'Voir'));
      })));
  }
  const cours = (await D.tousLesCours()).filter(c => c.mp === b.id);
  if (cours.length || !b.documents) {
    const code = D.codeConnecte();
    const bilans = await Promise.all(cours.map(c => bilanCours(code, c)));
    sectionCours = h('section', {}, h('h2', {}, 'Les cours'),
      cours.length ? h('div', { class: 'grille-cours' }, cours.map((c, i) => {
        const bl = bilans[i];
        // Ce qu'il reste à faire : cours jamais ouvert, ou exercices pas encore faits.
        const nouveauCours = !D.actionsDe(code).some(a => a.cours === c.id);
        const reste = bl.totalEx - bl.faits;
        const pastille = nouveauCours ? 'Nouveau !' : reste > 0 ? `${reste} exercice${reste > 1 ? 's' : ''} à faire` : null;
        return h('a', { class: ['carte-cours', `teinte-${c.couleur ?? 'vert'}`], href: `#/cours/${c.id}` },
          h('div', { class: 'bandeau' }, h('span', { class: 'module' }, `${b.code} · ${c.duree ?? ''}`), pastille ? h('span', { class: ['pastille-cours', nouveauCours && 'nouveau'] }, `❗ ${pastille}`) : null),
          h('div', { class: 'corps' },
            h('h2', {}, c.titre),
            h('p', { class: 'doux petit' }, `${bl.parties} parties · ${bl.totalEx} exercices${c.evaluation ? ' · 1 évaluation' : ''}`),
            h('div', { class: 'barre', role: 'progressbar', 'aria-valuenow': bl.avancement, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Avancement' }, h('span', { style: `width:${bl.avancement}%` })),
            h('p', { class: 'petit' }, bl.avancement ? `${bl.avancement} % fait` : 'Pas encore commencé')));
      })) : h('p', { class: 'carte doux' }, 'Pas encore de cours dans ce bâtiment. Ton professeur les ajoutera bientôt.'));
  }

  vider(main,
    h('div', { class: 'bordures', html: bordures(b.style) }),
    h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
    h('header', { class: ['entete-batiment', `style-${b.style}`] },
      illustration,
      h('div', {}, h('p', { class: 'module' }, `${b.code} · ${b.lieu}`), h('h1', {}, b.titre), h('p', {}, b.accroche ?? ''))),
    sectionDocs, sectionCours,
    !sectionDocs && !sectionCours ? h('p', { class: 'carte doux' }, 'Rien pour toi ici pour le moment.') : null);
}
