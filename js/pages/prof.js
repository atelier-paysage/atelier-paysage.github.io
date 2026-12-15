// Espace professeur, rangé en TUILES (idée 183, demande d'Anthony du 09/12/2026 : « la page est indigeste ») :
//  1. Voir le site : le site tout débloqué (mode professeur) et l'espace d'un élève, côte à côte ;
//  2. Les modules (bâtiments du village) en tuiles → #/prof/module/<id> : les cours du module en tuiles ;
//  3. Réviser et progresser (pages des élèves), 4. La boîte à outils (pages des élèves) ;
//  5. Suivre la classe : la progression de la classe (#/prof/progression, idée 185), vérifier un cours, etc.
// Les résultats sont le vrai travail des élèves, lu en ligne (resultats-classe.js, idée 180).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { sectionEspaceEleve } from './prof-regard.js';
import { OUTILS } from './outils.js';
import { PAGES_EN_ATTENTE, surCetOrdinateur } from '../en-attente.js';
import { nomChapitre } from './prof-progression.js';
import { preparerTravailClasse } from './resultats-classe.js';
import { sectionPresenter } from './demo-presenter.js';

// Une tuile. eleve: true → la page s'ouvre dans le mode professeur (tout débloqué, en consultation).
const tuile = ({ href, icone, titre, detail = '', eleve = false, pastille = null }) => h('a', { class: 'tuile-prof', href, onclick: eleve ? () => D.ouvrirModeProf() : null },
  h('span', { class: 'icone', 'aria-hidden': 'true' }, icone), h('strong', {}, titre), detail ? h('span', { class: 'doux petit' }, detail) : null,
  pastille ? h('span', { class: 'pastille-outil' }, pastille) : null);
const section = (titre, aide, contenu) => h('section', { class: 'section-prof' }, h('h2', {}, titre), aide ? h('p', { class: 'doux petit' }, aide) : null, contenu);
const ICONES = { entreprise: '🏢', atelier: '🔧', chantier: '🚧', hangar: '🏚️', serre: '🌿', petanque: '🎯', secretariat: '📁' };

export async function afficher(main, [sousPage, id] = []) {
  if (sousPage === 'progression') return (await import('./prof-progression.js')).afficher(main);
  if (sousPage === 'module') return afficherModule(main, id);
  if (sousPage === 'questions') return (await import('./prof-questions.js')).afficher(main);
  if (sousPage === 'jeux') return (await import('./prof-jeux.js')).afficher(main);   // idée 191 (séance « terrain de pétanque »)
  const classe = await D.classe();
  preparerTravailClasse(classe).catch(() => null);   // le vrai travail se lit pendant qu'on regarde l'accueil
  const village = await D.village().catch(() => ({ batiments: [] }));
  const cours = await D.tousLesCours().catch(() => []);
  const outils = OUTILS.filter(([page]) => !PAGES_EN_ATTENTE.has(page) || surCetOrdinateur());

  vider(main, h('div', { class: 'accueil-prof' },
    h('h1', {}, 'Espace professeur'),
    h('p', { class: 'doux' }, classe.nom),

    section('👁 Voir le site', null, h('div', { class: 'deux-tuiles' },
      h('section', { class: 'carte mode-prof' },
        h('h2', {}, '🔓 Le site tout débloqué'),
        h('p', {}, 'Tous les cours en entier, le mode évaluation, tout le village et tous les jeux, pour vérifier ce que voient les élèves.'),
        h('p', { class: 'doux petit' }, 'Vos essais restent sur cet appareil : ils ne vont ni dans l\'Atelier ni dans les résultats de la classe.'),
        h('a', { class: 'bouton principal', href: '#/', onclick: () => D.ouvrirModeProf() }, 'Ouvrir le mode professeur')),
      sectionEspaceEleve(classe, null))),

    sectionPresenter(classe),   // idée 218 : la démonstration du site (ouvrir, partager le lien, modifier les textes)

    section('🏡 Les modules', 'Choisissez un module : ses cours apparaissent en tuiles. Ouvrez un cours pour le vérifier et le modifier.',
      h('div', { class: 'tuiles-prof' }, (village.batiments ?? []).map(b => {
        const n = cours.filter(c => c.mp === b.id).length;
        if (b.lien) return tuile({ href: b.lien, icone: ICONES[b.style] ?? '🏠', titre: `${b.code ?? b.id} · ${b.lieu ?? ''}`, detail: b.titre ?? '', eleve: true });
        if (b.documents) return tuile({ href: `#/batiment/${b.id}`, icone: ICONES[b.style] ?? '🏠', titre: `${b.code ?? b.id} · ${b.lieu ?? ''}`, detail: b.titre ?? '', eleve: true });
        return tuile({ href: `#/prof/module/${encodeURIComponent(b.id)}`, icone: ICONES[b.style] ?? '🏠', titre: `${b.code ?? b.id} · ${b.lieu ?? ''}`, detail: b.titre ?? '',
          pastille: n ? `${n} cours` : 'Pas encore de cours' });
      }))),

    section('🧠 Réviser et progresser', 'Les pages des élèves, ouvertes dans le mode professeur.', h('div', { class: 'tuiles-prof' },
      tuile({ href: '#/progression', icone: '📈', titre: 'Ma progression', detail: 'Ce que voit l\'élève de son avancée', eleve: true }),
      tuile({ href: '#/reviser', icone: '🧠', titre: 'Réviser', detail: 'Les compétences à revoir', eleve: true }),
      tuile({ href: '#/leitner', icone: '🗃️', titre: 'Ma boîte à réviser', detail: 'Les cartes à revoir chaque jour', eleve: true }),
      tuile({ href: '#/badges', icone: '🏅', titre: 'Ma vitrine de badges', eleve: true }))),

    section('🧰 La boîte à outils', null, h('div', { class: 'tuiles-prof' },
      outils.map(([page, icone, nom, detail]) => tuile({ href: `#/${page}`, icone, titre: nom, detail, eleve: true,
        pastille: PAGES_EN_ATTENTE.has(page) ? 'Pas en ligne' : null })))),

    section('📊 Suivre la classe', null, h('div', { class: 'tuiles-prof' },
      tuile({ href: '#/prof/progression', icone: '📊', titre: 'La progression de la classe', detail: 'Le tableau des résultats, avec des filtres par élève et par chapitre' }),
      tuile({ href: '#/prof/jeux', icone: '🎯', titre: 'Les jeux de la classe', detail: 'Qui a joué, à quoi, et les questions souvent ratées' }),
      tuile({ href: '#/proposer', icone: '📖', titre: 'Vérifier un cours', detail: 'Le cours comme l\'élève le voit, et ses exercices' }),
      tuileQuestions(),
      tuile({ href: '#/creer', icone: '✍️', titre: 'Créer un exercice' }),
      tuile({ href: '#/stop-verifie', icone: '🛑', titre: 'Questions « Stop, vérifie ! »', detail: 'À garder ou à retirer' }),
      tuile({ href: '#/demandes', icone: '⛈️', titre: 'Documents demandés', detail: 'La tempête sur le village' })))));
}

// « Questions des jeux » (idée 214) : la pastille dit tout de suite s'il manque des cartes (comptées après l'affichage).
function tuileQuestions() {
  const pastille = h('span', { class: 'pastille-outil', role: 'status' }, '⏳ comptage…');
  import('./prof-questions.js').then(async m => {
    const n = m.chapitresIncomplets(await m.etatQuestions());
    pastille.textContent = n ? `⚠️ ${n} chapitre${n > 1 ? 's' : ''} à compléter` : '✅ assez pour tous les jeux';
    pastille.classList.toggle('alerte', !!n);
  }).catch(() => { pastille.remove(); });
  const t = tuile({ href: '#/prof/questions', icone: '🎲', titre: 'Questions des jeux', detail: 'Les vérifier, et voir s\'il y en a assez pour chaque jeu' });
  t.append(pastille);
  return t;
}

// Les cours d'un module, en tuiles.
async function afficherModule(main, id) {
  const village = await D.village().catch(() => ({ batiments: [] }));
  const b = (village.batiments ?? []).find(x => x.id === id);
  if (!b) { location.hash = '#/prof'; return; }
  const cours = (await D.tousLesCours()).filter(c => c.mp === b.id);
  vider(main, h('div', { class: 'accueil-prof' },
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, `${ICONES[b.style] ?? '🏠'} ${b.code ?? b.id} · ${b.lieu ?? ''}`),
    h('p', { class: 'doux' }, b.titre ?? ''),
    cours.length ? h('div', { class: 'tuiles-prof' }, cours.map(c => h('div', { class: 'tuile-prof tuile-cours' },
      h('span', { class: 'icone', 'aria-hidden': 'true' }, '📘'),
      h('strong', {}, nomChapitre(c)),
      c.duree ? h('span', { class: 'doux petit' }, c.duree) : null,
      h('div', { class: 'actions-tuile' },
        h('a', { class: 'bouton principal petit', href: `#/proposer/${encodeURIComponent(c.id)}` }, '✏️ Vérifier et modifier'),
        h('a', { class: 'bouton secondaire petit', href: `#/cours/${encodeURIComponent(c.id)}`, onclick: () => D.ouvrirModeProf() }, '👁 Comme un élève')))))
      : h('p', { class: 'doux' }, 'Pas encore de cours en ligne dans ce module.'),
    h('p', {}, h('a', { href: `#/batiment/${encodeURIComponent(b.id)}`, onclick: () => D.ouvrirModeProf() }, '🏠 Voir le bâtiment comme un élève'))));
}
